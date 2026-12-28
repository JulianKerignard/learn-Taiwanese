"use client";

import { useEffect, useEffectEvent, useMemo, useRef, useState, type ComponentProps, type ReactNode, type Ref } from "react";
import Mixed from "@/components/Mixed";
import PageHead from "@/components/PageHead";
import { Stamp, Tick } from "@/components/RedPen";
import { cn } from "@/lib/cn";
import { usesFurigana } from "@/lib/display";
import { count } from "@/lib/french";
import { LANGUAGES, type LanguageConfig, type LanguageSegment } from "@/lib/language";
import { Note, SentenceNote, WordNote, type NotePlace } from "./Note";
import Paper from "./Paper";
import { QUESTIONS } from "./Questions";
import ReadingBar from "./ReadingBar";
import Words, { type WordShelf } from "./Words";
import { bringIntoView } from "./bringIntoView";
import { DIFFICULTY, newWords, runsOf, type GradedText, type ReadingWord } from "./text";
import { useAnnotation } from "./useAnnotation";
import { useReadAloud } from "./useReadAloud";

const lineOf = (sentence: number) => document.querySelector<HTMLElement>(`[data-sentence="${sentence}"]`)!;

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
  onAsk,
  onOpen,
}: Omit<WordShelf, "language"> & {
  lang: LanguageSegment;
  text: GradedText;
  glyph: string;
  /** The readings of the settings, over the whole text. */
  showReadings: boolean;
  onReadings: () => void;
  isRead: boolean;
  onRead: (read: boolean) => void;
  /** The text to read after this one, if one is left. */
  next?: GradedText;
  /** Opens the questions. */
  onAsk: () => void;
  /** Opens another text, or the list. */
  onOpen: (id: string | null) => void;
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
  const left = newWords(text, known);
  const fresh = vocabulary.filter((word) => left.includes(word) || (word.isNew && added.includes(word.term)));
  const others = vocabulary.filter((word) => !fresh.includes(word));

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

        <Part
          title={fresh.length ? count(fresh.length, "mot nouveau", "mots nouveaux") : "Aucun mot nouveau"}
          aside={
            fresh.length > 0 && (
              <>
                <p className="text-sm text-soft">
                  En couleur dans le texte, tant {fresh.length > 1 ? "qu’ils ne sont" : "qu’il n’est"} pas dans tes cartes.
                </p>
                {/* Kept as a button once pressed: it holds the focus. */}
                <button
                  type="button"
                  aria-disabled={!left.length}
                  onClick={() => left.length && shelf.add(left)}
                  className={cn("mt-4", left.length ? "btn-secondary" : "flex min-h-12 items-center gap-2 font-semibold")}
                >
                  {!left.length && <Tick />}
                  {addLabel(left.length, fresh.length)}
                </button>
              </>
            )
          }
        >
          {fresh.length > 0 && <Words words={fresh} {...shelf} className="mb-4" />}
          {others.length > 0 && (
            <details className="group">
              <summary className="link tap-target w-fit list-none [&::-webkit-details-marker]:hidden">
                <span className="group-open:hidden">Voir</span>
                <span className="hidden group-open:inline">Masquer</span>{" "}
                {!fresh.length ? `les ${others.length} mots` : others.length > 1 ? `les ${others.length} autres mots` : "l’autre mot"} du texte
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

        <End language={language} isRead={isRead} onRead={onRead} next={next} onAsk={onAsk} onOpen={onOpen} />
      </div>
    </>
  );
}

/** Whoever has added a word on its own adds the rest of them. */
function addLabel(left: number, listed: number): string {
  if (left === 0) return listed > 1 ? "Tous dans tes cartes" : "Dans tes cartes";
  if (left === listed) return left > 1 ? `Ajouter ces ${count(left, "mot")}` : "Ajouter ce mot";
  return left > 1 ? `Ajouter les ${left} autres` : "Ajouter le dernier";
}

/** The text is over: understood or not, read or not, and what comes next. */
function End({
  language,
  isRead,
  onRead,
  next,
  onAsk,
  onOpen,
}: Pick<ComponentProps<typeof OpenText>, "isRead" | "onRead" | "next" | "onAsk" | "onOpen"> & { language: LanguageConfig }) {
  /** The stamp falls on the page under the reader's eyes. Found there on coming back, it is still. */
  const [stamped, setStamped] = useState(false);
  const part = useRef<HTMLElement>(null);

  /** The button pressed gives way to another: the focus stays with them. */
  function mark(read: boolean) {
    setStamped(read);
    onRead(read);
    part.current?.focus({ preventScroll: true });
  }

  return (
    <Part
      ref={part}
      title={isRead ? "Texte lu" : "As-tu compris\u00a0?"}
      aside={
        isRead ? (
          <Stamp char={language.marks.stamp} lang={language.contentLang} size="4.5rem" fresh={stamped} className="mt-4" />
        ) : (
          <p className="text-sm text-soft">{QUESTIONS} phrases du texte à comprendre sans aide.</p>
        )
      }
    >
      <div className="flex flex-wrap gap-3">
        {isRead && (
          <button type="button" onClick={() => onOpen(next?.id ?? null)} className="btn-primary">
            {next ? <Mixed>{`Lire «\u00a0${next.titleFr} »`}</Mixed> : "Revenir aux textes"}
          </button>
        )}
        <button type="button" onClick={onAsk} className={isRead ? "btn-secondary" : "btn-primary"}>
          Répondre aux questions
        </button>
        {!isRead && (
          <button type="button" onClick={() => mark(true)} className="btn-secondary">
            Marquer comme lu
          </button>
        )}
      </div>
      {isRead && (
        <button type="button" onClick={() => mark(false)} className="link tap-target mt-6 text-sm">
          Marquer comme non lu
        </button>
      )}
    </Part>
  );
}

/** What follows the text: its title on the left, as on the other pages. */
function Part({ ref, title, aside, children }: { ref?: Ref<HTMLElement>; title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section
      ref={ref}
      tabIndex={ref ? -1 : undefined}
      className="mt-12 grid gap-x-12 gap-y-4 focus-visible:outline-none md:mt-14 md:grid-cols-[17rem_1fr]"
    >
      <div className="md:sticky md:top-6 md:self-start lg:top-20">
        <h2 className="text-xl md:text-2xl">{title}</h2>
        {aside && <div className="mt-2">{aside}</div>}
      </div>
      <div>{children}</div>
    </section>
  );
}
