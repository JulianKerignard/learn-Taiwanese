"use client";

import { useEffect, useEffectEvent, useMemo, useRef, useState, type ReactNode } from "react";
import Mixed from "@/components/Mixed";
import PageHead from "@/components/PageHead";
import { Tick } from "@/components/RedPen";
import { cn } from "@/lib/cn";
import { usesFurigana } from "@/lib/display";
import { count } from "@/lib/french";
import { LANGUAGES, type LanguageSegment } from "@/lib/language";
import Comprehension from "./Comprehension";
import { Note, SentenceNote, WordNote, type NotePlace } from "./Note";
import Paper from "./Paper";
import ReadingBar from "./ReadingBar";
import Words, { type WordShelf } from "./Words";
import { runsOf, type GradedText, type ReadingWord } from "./text";
import { useReadAloud } from "./useReadAloud";

const lineOf = (sentence: number) => document.querySelector<HTMLElement>(`[data-sentence="${sentence}"]`)!;

function bringIntoView(line: HTMLElement) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  line.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
}

/** A text open in front of the reader, and what comes after it. */
export default function OpenText({
  lang,
  text,
  glyph,
  known,
  add,
  showReadings,
  onReadings,
  isRead,
  onRead,
  next,
  onOpen,
  onClose,
}: Omit<WordShelf, "language"> & {
  lang: LanguageSegment;
  text: GradedText;
  glyph: string;
  /** Furigana or pinyin over the whole text. */
  showReadings: boolean;
  onReadings: () => void;
  isRead: boolean;
  onRead: (read: boolean) => void;
  /** The text to read after this one, if one is left. */
  next?: GradedText;
  onOpen: (id: string) => void;
  onClose: () => void;
}) {
  const language = LANGUAGES[lang];
  const { sentences, vocabulary } = text;
  const lines = useMemo(() => sentences.map((sentence) => runsOf(sentence, vocabulary)), [sentences, vocabulary]);
  const [place, setPlace] = useState<NotePlace | null>(null);
  const voice = useReadAloud(sentences.map(({ native }) => native));
  const column = useRef<HTMLDivElement>(null);
  const shelf: WordShelf = { language, known, add };

  /** The note's own buttons leave with it: the focus goes back to the sentence. */
  function closeNote() {
    if (place) lineOf(place.sentence).focus({ preventScroll: true });
    setPlace(null);
  }

  /** Opens a note on a sentence or a word of it, or closes the one that is there. */
  function select(sentence: number, word?: ReadingWord, from = sentence) {
    if (place?.sentence === sentence && place.word === word) return closeNote();
    setPlace({ sentence, word, top: lineOf(from).getBoundingClientRect().top });
    voice.prepare(sentence);
    lineOf(sentence).focus({ preventScroll: true });
  }

  /** On a phone, the next sentence comes where this one was. */
  function step(by: 1 | -1) {
    if (!place || !sentences[place.sentence + by]) return;
    voice.stop();
    select(place.sentence + by, undefined, place.sentence);
  }

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    // Alt and an arrow leave the page, and the rest of the page has its own keys.
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target !== document.body && !column.current?.contains(event.target as Node)) return;
    if (event.key === "Escape") closeNote();
    else if (event.key === "ArrowRight") step(1);
    else if (event.key === "ArrowLeft") step(-1);
  });
  const noted = place !== null;
  useEffect(() => {
    if (!noted) return;
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [noted]);

  // The page follows the voice, unless the reader has left the text for its words.
  useEffect(() => {
    if (!voice.heard) return;
    const { top, bottom } = lineOf(voice.heard - 1).getBoundingClientRect();
    if (bottom > 0 && top < window.innerHeight) bringIntoView(lineOf(voice.heard));
  }, [voice.heard]);

  function listen() {
    if (voice.heard !== null) return voice.stop();
    const [from, to] = place ? [place.sentence, place.sentence] : [0, sentences.length - 1];
    bringIntoView(lineOf(from));
    voice.play(from, to);
  }

  const note = place && (
    <Note place={place}>
      {place.word ? (
        <WordNote word={place.word} onSentence={() => select(place.sentence)} {...shelf} />
      ) : (
        <SentenceNote
          sentence={sentences[place.sentence]}
          words={[...new Set(lines[place.sentence].flatMap(({ word }) => word ?? []))]}
          {...shelf}
        />
      )}
    </Note>
  );
  const fresh = vocabulary.filter(({ isNew }) => isNew);
  const others = vocabulary.filter(({ isNew }) => !isNew);
  const unknown = fresh.filter(({ term }) => !known.has(term));

  return (
    <>
      <PageHead
        lang={lang}
        // "Week-end" stays whole.
        title={text.titleFr.replaceAll("-", "-\u2060")}
        sign={{ text: glyph, readings: [] }}
        tabs={null}
        above={
          <>
            <button
              type="button"
              onClick={onClose}
              className="tap-target cursor-pointer font-semibold underline decoration-1 underline-offset-4 hover:decoration-2"
            >
              Lecture
            </button>
            , niveau {text.level}
          </>
        }
      >
        Touche un mot pour son sens, le reste de la phrase pour sa traduction.
      </PageHead>

      <div
        // The stamp lands from above the page: at its largest it is wider than a phone.
        className="page overflow-x-clip"
        // Whatever is touched while the voice reads on takes over from it, but
        // its own bar.
        onClickCapture={(event) => {
          if (voice.heard !== null && !(event.target as Element).closest("[data-reading-bar]")) voice.stop();
        }}
      >
        <div ref={column} className="md:w-3/5">
          <Paper
            language={language}
            text={text}
            lines={lines}
            known={known}
            showReadings={showReadings}
            selection={place}
            heard={voice.heard}
            onSelect={({ sentence, word }) => select(sentence, word)}
            note={note}
          />
          <ReadingBar
            sentence={voice.heard ?? place?.sentence ?? null}
            total={sentences.length}
            explaining={noted}
            playing={voice.heard !== null}
            failed={voice.failed}
            readings={usesFurigana(language) ? "Furigana" : "Pinyin"}
            showReadings={showReadings}
            onListen={listen}
            onReadings={onReadings}
            onStep={step}
            onClose={closeNote}
          />
        </div>

        <Part
          title={count(fresh.length, "mot nouveau", "mots nouveaux")}
          aside={
            <>
              <p className="text-sm text-soft">En couleur dans le texte, tant qu’ils ne sont pas dans tes cartes.</p>
              {/* Kept as a button once pressed: it holds the focus. */}
              <button
                type="button"
                aria-disabled={!unknown.length}
                onClick={() => unknown.length && add(unknown)}
                className={cn("mt-4", unknown.length ? "btn-secondary" : "flex min-h-12 items-center gap-2 font-semibold")}
              >
                {!unknown.length && <Tick />}
                {!unknown.length ? "Tous dans tes cartes" : unknown.length > 1 ? `Ajouter ces ${count(unknown.length, "mot")}` : "Ajouter le dernier"}
              </button>
            </>
          }
        >
          <Words words={fresh} {...shelf} />
          {others.length > 0 && (
            <details className="group mt-4">
              <summary className="link tap-target w-fit list-none [&::-webkit-details-marker]:hidden">
                <span className="group-open:hidden">Voir</span>
                <span className="hidden group-open:inline">Masquer</span> les {others.length} autres mots du texte
              </summary>
              <Words words={others} {...shelf} className="mt-4" />
            </details>
          )}
        </Part>

        {text.culturalNote && (
          <Part title="Note culturelle">
            <p className="max-w-[62ch]">
              <Mixed>{text.culturalNote}</Mixed>
            </p>
          </Part>
        )}

        <Comprehension language={language} text={text} isRead={isRead} onRead={onRead} next={next} onOpen={onOpen} onClose={onClose} />
      </div>
    </>
  );
}

/** What follows the text: its title on the left, as on the other pages. */
function Part({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="mt-12 grid gap-x-12 gap-y-4 md:mt-14 md:grid-cols-[17rem_1fr]">
      <div className="md:sticky md:top-6 md:self-start lg:top-20">
        <h2 className="text-xl md:text-2xl">{title}</h2>
        {aside && <div className="mt-2">{aside}</div>}
      </div>
      <div>{children}</div>
    </section>
  );
}
