"use client";

import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import PageHead from "@/components/PageHead";
import { usesFurigana } from "@/lib/display";
import { LANGUAGES, type LanguageSegment } from "@/lib/language";
import AfterText, { type EndProps } from "./AfterText";
import { Note, SentenceNote, WordNote, type NotePlace } from "./Note";
import Paper from "./Paper";
import ReadingBar from "./ReadingBar";
import type { WordShelf } from "./Words";
import { bringIntoView } from "./bringIntoView";
import { DIFFICULTY, runsOf, type GradedText, type ReadingWord } from "./text";
import { useAnnotation } from "./useAnnotation";
import { useReadAloud } from "./useReadAloud";

const lineOf = (sentence: number) => document.querySelector<HTMLElement>(`[data-sentence="${sentence}"]`)!;

/** A text open in front of the reader: the paper, the notes on it, and the voice. */
export default function OpenText({
  lang,
  text,
  glyph,
  known,
  add,
  showReadings,
  onReadings,
  onOpen,
  ...end
}: Omit<WordShelf, "language"> & EndProps & {
  lang: LanguageSegment;
  text: GradedText;
  glyph: string;
  /** The readings of the settings, over the whole text. */
  showReadings: boolean;
  onReadings: () => void;
}) {
  const language = LANGUAGES[lang];
  const { sentences, vocabulary } = text;
  const furigana = usesFurigana(language);
  const lines = useMemo(() => sentences.map((sentence) => runsOf(sentence, vocabulary, furigana)), [sentences, vocabulary, furigana]);
  const annotation = useAnnotation(language);
  const [place, setPlace] = useState<NotePlace | null>(null);
  const voice = useReadAloud(sentences.map(({ native }) => native));
  const column = useRef<HTMLDivElement>(null);
  /** Put in the cards from here: they stay where they were listed. */
  const [added, setAdded] = useState<string[]>([]);
  const shelf: WordShelf = {
    language,
    known,
    add(words) {
      setAdded([...added, ...words.map(({ term }) => term)]);
      add(words);
    },
  };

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
              onClick={() => onOpen(null)}
              className="tap-target cursor-pointer font-semibold underline decoration-1 underline-offset-4 hover:decoration-2"
            >
              Lecture
            </button>
            , texte {DIFFICULTY[text.level].toLowerCase()}
          </>
        }
      >
        Touche un mot pour son sens, le reste de la phrase pour sa traduction.
      </PageHead>

      <div
        className="page"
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
            annotation={annotation}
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
            readings={annotation.name}
            showReadings={showReadings}
            onListen={listen}
            onReadings={onReadings}
            onStep={step}
            onClose={closeNote}
          />
        </div>

        <AfterText text={text} added={added} shelf={shelf} onOpen={onOpen} {...end} />
      </div>
    </>
  );
}
