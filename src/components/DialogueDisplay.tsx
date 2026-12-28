"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Speaker } from "./AudioButton";
import Mixed from "./Mixed";
import Native from "./Native";
import { Inline, PROSE } from "./RichText";
import { cn } from "@/lib/cn";
import { isSupported, prefetchSpeech, speak, stopSpeech } from "@/lib/tts";
import { useClientState } from "@/lib/use-client-state";
import type { Dialogue, DialogueLine } from "@/types/course";

/** A scene to read, to hear from one end to the other, and to understand line by line. */
export default function DialogueDisplay({ dialogue }: { dialogue: Dialogue }) {
  const { context, lines } = dialogue;
  const [translated, setTranslated] = useState(true);
  const [supported] = useClientState(isSupported, true);
  const { playing, silent, play, stop } = useScene(lines);

  return (
    <>
      <p className={cn("mt-5 max-w-[62ch]", PROSE)}>
        <Inline>{context}</Inline>
      </p>
      <div data-keep-playing className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
        {supported && (
          <button type="button" onClick={playing === null ? play : stop} className="btn-secondary">
            <Speaker playing={playing !== null} className="size-6" />
            {playing === null ? "Écouter le dialogue" : "Arrêter"}
          </button>
        )}
        <button type="button" onClick={() => setTranslated(!translated)} className="link tap-target">
          {translated ? "Cacher la traduction" : "Montrer la traduction"}
        </button>
      </div>
      {silent && (
        <p role="alert" className="mt-3 text-pen">
          Son indisponible. Vérifie ta connexion, puis réessaie.
        </p>
      )}
      <ol className="ruled mt-6">
        {lines.map((line, i) => (
          <Line key={i} line={line} translated={translated} playing={playing === i} />
        ))}
      </ol>
    </>
  );
}

function Line({ line, translated, playing }: { line: DialogueLine; translated: boolean; playing: boolean }) {
  // Asked for on this line while the others stay hidden.
  const [asked, setAsked] = useState(false);
  return (
    <li
      className={cn(
        "relative isolate grid gap-x-8 gap-y-1 py-4 md:grid-cols-[8.5rem_1fr] lg:grid-cols-[8.5rem_1fr_22rem]",
        // The line being said stands on a tint that reaches past the text.
        playing && "before:absolute before:inset-y-0 before:-inset-x-(--gutter) before:-z-10 before:bg-wash md:before:-inset-x-6"
      )}
    >
      <p className="text-sm font-bold wrap-anywhere md:pt-3 md:text-base">
        <Mixed>{line.speaker}</Mixed>
      </p>
      <Native native={line.native} romanization={line.romanization} />
      <div className="md:col-start-2 lg:col-start-3 lg:pt-3">
        {translated || asked ? (
          <>
            <p>
              <Inline>{line.french}</Inline>
            </p>
            {line.note && (
              <p className={cn("mt-1 text-sm text-soft", PROSE)}>
                <Inline>{line.note}</Inline>
              </p>
            )}
          </>
        ) : (
          <button
            type="button"
            data-keep-playing
            onClick={() => setAsked(true)}
            className="link tap-target text-sm"
            aria-label={`Traduire\u00a0: ${line.native}`}
          >
            Traduire
          </button>
        )}
      </div>
    </li>
  );
}

/** Plays the lines one after the other. Another sound, or leaving the page, stops it. */
function useScene(lines: DialogueLine[]) {
  const [playing, setPlaying] = useState<number | null>(null);
  const [silent, setSilent] = useState(false);
  /** Bumped by every start and stop: a run that no longer holds it has been stopped. */
  const run = useRef(0);

  const stop = useCallback(() => {
    run.current += 1;
    setPlaying(null);
    stopSpeech();
  }, []);
  useEffect(() => stop, [stop]);

  const speaking = playing !== null;
  useEffect(() => {
    if (!speaking) return;
    const onClick = ({ target }: MouseEvent) => {
      const button = (target as Element).closest("button");
      if (button && !button.closest("[data-keep-playing]")) stop();
    };
    // Ahead of the button's own handler: it may be about to say something else.
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, [speaking, stop]);

  async function play() {
    const id = ++run.current;
    setSilent(false);
    for (let i = 0; i < lines.length; i++) {
      setPlaying(i);
      if (lines[i + 1]) prefetchSpeech([lines[i + 1].native]);
      const heard = await speak(lines[i].native).catch(() => false);
      if (run.current !== id) return;
      if (!heard) {
        setSilent(true);
        break;
      }
    }
    setPlaying(null);
  }

  return { playing, silent, play, stop };
}
