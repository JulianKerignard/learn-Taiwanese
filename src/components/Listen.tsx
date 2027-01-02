"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Speaker } from "./AudioButton";
import Mixed from "./Mixed";
import { speak } from "@/lib/tts";

/**
 * What a listening question is about: a large speaker, which says the word as it
 * appears and again at each press. Without sound the question has no answer, so
 * it is written: `spelt` is what would have been heard.
 */
export default function Listen({ text, rate, spelt }: { text: string; rate?: number; spelt: string }) {
  const [playing, setPlaying] = useState(true);
  const [silent, setSilent] = useState(false);
  /** The browser lets no sound out before a tap: ask for it, and keep the answer. */
  const [blocked, setBlocked] = useState(false);
  const request = useRef(0);

  const say = useCallback(() => {
    const id = ++request.current;
    speak(text, rate)
      .catch(() => false)
      .then((heard) => {
        if (id !== request.current) return;
        setPlaying(false);
        setSilent(!heard);
        setBlocked(heard === "blocked");
      });
  }, [text, rate]);

  useEffect(say, [say]);

  return (
    <>
      <button
        type="button"
        data-reveal=""
        onClick={() => {
          setPlaying(true);
          say();
        }}
        aria-label="Réécouter"
        className="grid size-28 shrink-0 cursor-pointer place-items-center rounded-md bg-spot text-white transition-colors hover:bg-spot-ink md:size-36"
      >
        <Speaker playing={playing} failed={silent} className="size-14 md:size-16" />
      </button>
      {blocked && <p role="status">Appuie sur le haut-parleur pour écouter.</p>}
      {silent && (
        <p role="alert">
          Son indisponible. Tu aurais entendu{" "}
          <strong>
            <Mixed>{spelt}</Mixed>
          </strong>
        </p>
      )}
    </>
  );
}
