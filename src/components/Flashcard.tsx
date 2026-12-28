"use client";

import { useRef, useState, type ReactNode } from "react";
import type { Grade } from "ts-fsrs";
import AudioButton, { Speaker } from "./AudioButton";
import { Choice, Choices, type ChoiceState } from "./Choices";
import { useContentLang } from "./ContentLanguage";
import PinyinDisplay from "./PinyinDisplay";
import Question, { Thumb } from "./Question";
import RubyText from "./RubyText";
import Squares, { SQUARES_PER_LINE } from "./Squares";
import { cn } from "@/lib/cn";
import { cardSegments, useDisplayMode, type DisplayMode } from "@/lib/display";
import { Rating, previewScheduling } from "@/lib/fsrs";
import { hasKanji } from "@/lib/japanese";
import { speak } from "@/lib/tts";
import { shuffleArray } from "@/lib/utils";
import type { ReviewMode, Segment, SM2Card, SM2Grade } from "@/types";

interface FlashcardProps {
  card: SM2Card;
  mode: ReviewMode;
  onGrade: (grade: SM2Grade) => void;
  /** The edition glosses its kanji with furigana (usesFurigana). */
  furigana?: boolean;
  distractors?: SM2Card[];
}

/** `value`: the SM-2 grade the stored history is written in. */
const GRADES: { grade: Grade; value: SM2Grade; label: string }[] = [
  { grade: Rating.Again, value: 0, label: "Oublié" },
  { grade: Rating.Hard, value: 2, label: "Difficile" },
  { grade: Rating.Good, value: 3, label: "Correct" },
  { grade: Rating.Easy, value: 5, label: "Facile" },
];

type Option = { text: string; isCorrect: boolean };

/** Ref callback: what an answer brings on screen takes focus, which also scrolls it into view. */
const focusOnMount = (el: HTMLElement | null) => el?.focus();

/**
 * The right answer among three distractors, shuffled. Drawn once per card: the
 * main component remounts the mode on every new card, so no effect has to
 * reset it.
 */
function buildOptions(correct: string, wrong: string[], filler: string): Option[] {
  const wrongAnswers = wrong.slice(0, 3).map((text) => ({ text, isCorrect: false }));
  // Fill if not enough distractors
  while (wrongAnswers.length < 3) {
    wrongAnswers.push({ text: filler, isCorrect: false });
  }
  return shuffleArray([{ text: correct, isCorrect: true }, ...wrongAnswers]);
}

// ── The word ──────────────────────────────────────────────────────────

const showsReading = (mode: DisplayMode) => mode === "reading" || mode === "both";

/**
 * How a card's term is annotated: in its squares (furigana, or a zhuyin syllable
 * per character), and on the line under them for what the squares do not carry.
 */
interface Annotation {
  segments: Segment[] | null;
  syllables?: string[];
  /** Null when the squares say everything. */
  line: DisplayMode | null;
}

function annotate(card: SM2Card, furigana: boolean, mode: DisplayMode): Annotation {
  const segments = furigana ? cardSegments(card) : null;
  const syllables = !furigana && showsReading(mode) ? card.reading?.trim().split(/\s+/) : undefined;
  const aligned = syllables?.length === [...card.front].length ? syllables : undefined;
  const carried = segments !== null || aligned !== undefined || (furigana && !hasKanji(card.front));
  return { segments, syllables: aligned, line: !carried ? mode : mode === "reading" ? null : "romanization" };
}

function Term({
  card,
  annotation,
  showReading,
  blank,
}: {
  card: SM2Card;
  annotation: Annotation;
  showReading: boolean;
  blank?: boolean;
}) {
  const contentLang = useContentLang();
  const { segments, syllables } = annotation;
  // A phrase with furigana is set as a line of text, where they can wrap.
  if (segments && !blank && [...card.front].length > SQUARES_PER_LINE) {
    return (
      <p className="chinese text-3xl leading-[1.9] md:text-4xl md:leading-[1.8]">
        <RubyText native={card.front} romanization={card.reading ?? ""} segments={segments} showReading={showReading} readingSize="md" />
      </p>
    );
  }
  return (
    <Squares
      text={card.front}
      lang={contentLang}
      segments={segments}
      readings={syllables}
      showReading={showReading}
      blank={blank}
      size="9rem"
    />
  );
}

/** The speaker, and what the squares leave unsaid. */
function Spoken({ card, line }: { card: SM2Card; line: DisplayMode | null }) {
  return (
    <div className="-ml-1.5 flex min-h-11 items-center gap-2">
      <AudioButton text={card.front} />
      {line && <PinyinDisplay romanization={card.romanization} reading={card.reading} mode={line} size="lg" />}
    </div>
  );
}

/** What a card gives when the word itself is the answer. */
function Prompt({ card, displayMode }: { card: SM2Card; displayMode: DisplayMode }) {
  return (
    <div>
      <p className="text-2xl leading-tight font-bold wrap-break-word md:text-3xl">{card.back}</p>
      <PinyinDisplay romanization={card.romanization} reading={card.reading} mode={displayMode} size="lg" className="mt-2 block md:text-lg" />
    </div>
  );
}

// ── The four modes ────────────────────────────────────────────────────

interface ModeProps {
  card: SM2Card;
  displayMode: DisplayMode;
  furigana: boolean;
}

function Options({ options, lang, onAnswer }: { options: Option[]; lang?: string; onAnswer: (correct: boolean) => void }) {
  const [selected, setSelected] = useState<number | null>(null);
  const answered = selected !== null;
  const stateOf = (option: Option, i: number): ChoiceState => {
    if (!answered) return "idle";
    if (option.isCorrect) return "right";
    return i === selected ? "wrong" : "rest";
  };
  return (
    <>
      {/* The verdict, for those who cannot see the colours. */}
      <p role="status" className="sr-only">
        {answered &&
          (options[selected].isCorrect
            ? "Bonne réponse"
            : `Mauvaise réponse. La bonne réponse était : ${options.find((o) => o.isCorrect)?.text}`)}
      </p>
      <Choices>
        {options.map((option, i) => (
          <Choice
            key={i}
            digit={i + 1}
            lang={lang}
            state={stateOf(option, i)}
            disabled={answered}
            onClick={() => {
              setSelected(i);
              onAnswer(option.isCorrect);
            }}
          >
            {option.text}
          </Choice>
        ))}
      </Choices>
    </>
  );
}

function RecognizeMode({ card, displayMode, furigana, distractors, answered, onAnswer, children }: ModeProps & ChoiceModeProps) {
  const annotation = annotate(card, furigana, displayMode);
  const [options] = useState(() => buildOptions(card.back, distractors.map((d) => d.back), "---"));
  return (
    <Question
      title="Que veut dire ce mot ?"
      answer={
        <>
          <Options options={options} onAnswer={onAnswer} />
          {children}
        </>
      }
    >
      {/* Furigana are a reading aid, not the answer: the question is the
          meaning. What the squares do not carry waits for the answer. */}
      <Term card={card} annotation={annotation} showReading={answered || showsReading(displayMode)} />
      <Spoken card={card} line={answered ? annotation.line : null} />
    </Question>
  );
}

interface ChoiceModeProps {
  distractors: SM2Card[];
  answered: boolean;
  onAnswer: (correct: boolean) => void;
  /** The grades, once answered. */
  children: ReactNode;
}

function ListeningMode({ card, displayMode, distractors, answered, onAnswer, children }: Omit<ModeProps, "furigana"> & ChoiceModeProps) {
  const contentLang = useContentLang();
  const [options] = useState(() => buildOptions(card.front, distractors.map((d) => d.front), "?"));
  const [played, setPlayed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [silent, setSilent] = useState(false);

  async function play() {
    setPlayed(true);
    setPlaying(true);
    setSilent(!(await speak(card.front, 0.85).catch(() => false)));
    setPlaying(false);
  }

  return (
    <Question
      title="Quel mot entends-tu ?"
      answer={
        played && (
          <>
            <Options options={options} lang={contentLang} onAnswer={onAnswer} />
            {children}
          </>
        )
      }
    >
      <div className="flex items-center gap-5">
        <button
          type="button"
          data-reveal=""
          onClick={play}
          aria-label={played ? "Réécouter le mot" : "Écouter le mot"}
          className={cn(
            "grid size-36 shrink-0 cursor-pointer place-items-center rounded-md transition-colors",
            played ? "text-spot ring-[1.5px] ring-spot ring-inset hover:bg-wash" : "bg-spot text-white hover:bg-spot-ink"
          )}
        >
          <Speaker playing={playing} className="size-16" />
        </button>
        {/* Beside the speaker, so that the answer pushes nothing down. */}
        <div className="min-w-0 flex-1">
          {!played && <p className="text-soft">Appuie pour écouter.</p>}
          {answered && (
            <>
              <p className="text-xl leading-tight font-bold wrap-break-word md:text-2xl">{card.back}</p>
              <PinyinDisplay romanization={card.romanization} reading={card.reading} mode={displayMode} size="lg" className="mt-1.5 block" />
            </>
          )}
        </div>
      </div>
      {/* Without sound the card cannot be answered: read what it would have said. */}
      {silent && (
        <p role="alert">
          Son indisponible. Voici ce que tu aurais entendu : <strong>{card.romanization || card.reading}</strong>
        </p>
      )}
    </Question>
  );
}

interface RevealModeProps extends ModeProps {
  revealed: boolean;
  onReveal: () => void;
  children: ReactNode;
}

function RecallMode({ card, displayMode, furigana, revealed, onReveal, children }: RevealModeProps) {
  const annotation = annotate(card, furigana, displayMode);
  return (
    <Question
      title="Comment s’écrit ce mot ?"
      answer={
        <>
          <Term card={card} annotation={annotation} showReading blank={!revealed} />
          {revealed ? (
            <Spoken card={card} line={null} />
          ) : (
            <button type="button" data-reveal="" onClick={onReveal} className="btn-primary self-start max-md:w-full">
              Voir la réponse
            </button>
          )}
          {children}
        </>
      }
    >
      <Prompt card={card} displayMode={displayMode} />
    </Question>
  );
}

function WritingMode({ card, displayMode, revealed, onReveal, children }: Omit<RevealModeProps, "furigana">) {
  const [strokes, setStrokes] = useState(0);
  const [sheet, setSheet] = useState(0);
  return (
    <Question
      title="Écris ce mot"
      answer={
        <>
          <WritingPad key={sheet} text={card.front} corrected={revealed} onStroke={() => setStrokes((n) => n + 1)} />
          {revealed ? (
            <Spoken card={card} line={null} />
          ) : (
            <div className="flex gap-3">
              {/* Always there: a learner on a keyboard, or writing on paper,
                  never touches the squares and had no way past this card. */}
              <button type="button" data-reveal="" onClick={onReveal} className="btn-primary max-md:flex-1">
                {strokes > 0 ? "Vérifier" : "Voir la réponse"}
              </button>
              <button
                type="button"
                disabled={strokes === 0}
                onClick={() => {
                  setStrokes(0);
                  setSheet((n) => n + 1);
                }}
                className="btn-secondary"
              >
                Effacer
              </button>
            </div>
          )}
          {children}
        </>
      }
    >
      <Prompt card={card} displayMode={displayMode} />
    </Question>
  );
}

/**
 * Squares to write in. Corrected, the model appears in red under the strokes,
 * the way a teacher would write it over them.
 */
function WritingPad({ text, corrected, onStroke }: { text: string; corrected: boolean; onStroke: () => void }) {
  const contentLang = useContentLang();
  const from = useRef<{ x: number; y: number } | null>(null);

  function point(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = e.currentTarget;
    const box = canvas.getBoundingClientRect();
    // Sized on the first stroke, in device pixels: sharp lines on every screen.
    if (!canvas.dataset.sized) {
      canvas.width = box.width * devicePixelRatio;
      canvas.height = box.height * devicePixelRatio;
      canvas.dataset.sized = "true";
    }
    return {
      x: ((e.clientX - box.left) / box.width) * canvas.width,
      y: ((e.clientY - box.top) / box.height) * canvas.height,
    };
  }

  function draw(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!from.current) return;
    const to = point(e);
    const ctx = e.currentTarget.getContext("2d");
    if (!ctx) return;
    ctx.lineWidth = 5 * devicePixelRatio;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#15171c";
    ctx.beginPath();
    ctx.moveTo(from.current.x, from.current.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    from.current = to;
  }

  return (
    <div className="relative">
      <Squares text={text} lang={contentLang} blank={!corrected} size="9rem" className="text-pen/55" />
      <canvas
        aria-hidden="true"
        className={cn("absolute inset-0 size-full touch-none", corrected ? "pointer-events-none" : "cursor-crosshair")}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          from.current = point(e);
          draw(e);
          onStroke();
        }}
        onPointerMove={draw}
        onPointerUp={() => (from.current = null)}
        onPointerCancel={() => (from.current = null)}
      />
    </div>
  );
}

// ── The grade ─────────────────────────────────────────────────────────

function Grades({ card, suggested, onGrade }: { card: SM2Card; suggested?: Grade; onGrade: (grade: SM2Grade) => void }) {
  const preview = previewScheduling(card);
  return (
    <Thumb>
      <p ref={focusOnMount} tabIndex={-1} className="mb-2 scroll-mb-32 text-sm focus-visible:outline-none md:text-base">
        <strong>C’était comment ?</strong> Le mot reviendra dans :
      </p>
      <Choices className="grid-cols-4 gap-2">
        {GRADES.map(({ grade, value, label }) => (
          <button
            key={grade}
            type="button"
            data-choice=""
            onClick={() => onGrade(value)}
            className={cn(
              "flex min-h-14 cursor-pointer flex-col items-center justify-center rounded-md border-[1.5px] px-1 text-sm leading-tight font-bold transition-colors",
              grade === suggested ? "border-spot bg-spot text-white hover:bg-spot-ink" : "border-soft/50 hover:border-spot hover:bg-wash"
            )}
          >
            {label}
            <span className="text-xs font-normal">{preview[grade]?.interval}</span>
          </button>
        ))}
      </Choices>
    </Thumb>
  );
}

/**
 * Every piece of per-card state — the shuffled options, the strokes, the answer —
 * belongs to one card in one mode. Keying on both remounts the whole card
 * instead of resetting each piece from an effect.
 */
export default function Flashcard(props: FlashcardProps) {
  return <FlashcardView key={`${props.card.id}:${props.mode}`} {...props} />;
}

function FlashcardView({ card, mode, onGrade, furigana = false, distractors = [] }: FlashcardProps) {
  const displayMode = useDisplayMode();
  /** Null until answered; `true` for a card the learner checks on their own. */
  const [correct, setCorrect] = useState<boolean | null>(null);
  const answered = correct !== null;
  const byChoice = mode === "recognize" || mode === "listening";

  const others = distractors.filter((d) => d.id !== card.id);
  const grades = answered && (
    <Grades card={card} suggested={!byChoice ? undefined : correct ? Rating.Good : Rating.Again} onGrade={onGrade} />
  );
  const shared = { card, displayMode, furigana };

  switch (mode) {
    case "recognize":
      return (
        <RecognizeMode {...shared} distractors={others} answered={answered} onAnswer={setCorrect}>
          {grades}
        </RecognizeMode>
      );
    case "listening":
      return (
        <ListeningMode card={card} displayMode={displayMode} distractors={others} answered={answered} onAnswer={setCorrect}>
          {grades}
        </ListeningMode>
      );
    case "recall":
      return (
        <RecallMode {...shared} revealed={answered} onReveal={() => setCorrect(true)}>
          {grades}
        </RecallMode>
      );
    case "writing":
      return (
        <WritingMode card={card} displayMode={displayMode} revealed={answered} onReveal={() => setCorrect(true)}>
          {grades}
        </WritingMode>
      );
  }
}
