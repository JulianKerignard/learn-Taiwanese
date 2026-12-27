"use client";

import { useState, useRef, type CSSProperties } from "react";
import { RotateCcw, Volume2, Eye } from "lucide-react";
import AudioButton from "./AudioButton";
import PinyinDisplay from "./PinyinDisplay";
import { speak } from "@/lib/tts";
import { cn } from "@/lib/cn";
import { Rating, previewScheduling } from "@/lib/fsrs";
import { shuffleArray } from "@/lib/utils";
import type { SM2Card, SM2Grade, ReviewMode } from "@/types";
import type { Grade } from "ts-fsrs";
import { useContentLang } from "./ContentLanguage";
import { cardSegments, useDisplayMode, type DisplayMode } from "@/lib/display";
import { hasKanji } from "@/lib/japanese";

interface FlashcardProps {
  card: SM2Card;
  mode: ReviewMode;
  onGrade: (grade: SM2Grade) => void;
  /** Overrides the learner's effective mode (useDisplayMode) when given. */
  displayMode?: DisplayMode;
  /** The edition glosses its kanji with furigana (usesFurigana). */
  furigana?: boolean;
  distractors?: SM2Card[];
}

const gradeButtons: { grade: Grade; label: string; color: string }[] = [
  { grade: Rating.Again, label: "Oublie", color: "bg-red-600 text-white" },
  { grade: Rating.Hard, label: "Difficile", color: "bg-amber-700 text-white" },
  { grade: Rating.Good, label: "Correct", color: "bg-sky-700 text-white" },
  { grade: Rating.Easy, label: "Facile", color: "bg-green-700 text-white" },
];

type Option = { text: string; isCorrect: boolean };

/** Ref callback: what an answer brings on screen takes focus, which also scrolls it into view. */
const focusOnMount = (el: HTMLElement | null) => el?.focus();

/** The verdict of a multiple-choice card, for those who cannot see the colours. */
function Verdict({ options, selected }: { options: Option[]; selected: number | null }) {
  return (
    <div role="status" className="sr-only">
      {selected === null
        ? ""
        : options[selected].isCorrect
          ? "Bonne réponse"
          : `Mauvaise réponse. La bonne réponse était : ${options.find((o) => o.isCorrect)?.text}`}
    </div>
  );
}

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

// ------- Term with furigana -------

/** Lets .term-display fit the term on one line of its @container. */
const termLength = (chars: number) => ({ "--term-length": chars }) as CSSProperties;

const showsReading = (mode: DisplayMode) => mode === "reading" || mode === "both";
const showsRomanization = (mode: DisplayMode) => mode === "romanization" || mode === "both";

/**
 * How a card's term is annotated in a furigana edition. `segments` is null when
 * the term has no kanji or no reading to gloss it with. `carriesReading` is true
 * when the term already shows the kana — as furigana, or because it is written
 * in kana — so the annotation beside it only needs the Latin line.
 */
function termAnnotation(card: SM2Card, furigana: boolean, mode: DisplayMode) {
  const segments = furigana ? cardSegments(card) : null;
  const carriesReading = furigana && (segments !== null || !hasKanji(card.front));
  // null: nothing left to show beside the term.
  const beside: DisplayMode | null = !carriesReading
    ? mode
    : showsRomanization(mode)
      ? "romanization"
      : null;
  return { segments, beside };
}

/**
 * The term as a heading, with its furigana when it has segments. A hidden
 * reading keeps its space (visibility, not display) so revealing it does not
 * shift the card, and stays out of the accessibility tree until then.
 */
function CardTerm({
  card,
  segments,
  revealReading,
  className = "term-display",
}: {
  card: SM2Card;
  segments: ReturnType<typeof cardSegments>;
  revealReading: boolean;
  className?: string;
}) {
  const contentLang = useContentLang();
  if (!segments) {
    return (
      <span className={className} style={termLength([...card.front].length)} lang={contentLang}>
        {card.front}
      </span>
    );
  }
  return (
    <span
      className={cn(className, "pt-5 sm:pt-6")}
      style={termLength([...card.front].length)}
      lang={contentLang}
    >
      {segments.map((segment, i) =>
        segment.reading ? (
          <ruby key={i}>
            {segment.text}
            <rt
              className={cn(
                "chinese text-sm font-normal text-stone-500 sm:text-base",
                !revealReading && "invisible"
              )}
            >
              {segment.reading}
            </rt>
          </ruby>
        ) : (
          <span key={i}>{segment.text}</span>
        )
      )}
    </span>
  );
}

// ------- Recognize Mode -------
function RecognizeMode({
  card,
  distractors,
  displayMode,
  furigana,
  onAnswer,
}: {
  card: SM2Card;
  distractors: SM2Card[];
  displayMode: DisplayMode;
  furigana: boolean;
  onAnswer: (correct: boolean) => void;
}) {
  const { segments, beside } = termAnnotation(card, furigana, displayMode);
  const [options] = useState(() =>
    buildOptions(card.back, distractors.filter((d) => d.id !== card.id).map((d) => d.back), "---")
  );
  const [answered, setAnswered] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);

  function handleSelect(idx: number) {
    if (answered) return;
    setSelected(idx);
    setAnswered(true);
    onAnswer(options[idx].isCorrect);
  }

  return (
    <div className="@container flex w-full flex-col items-center gap-6">
      <div className="flex flex-col items-center gap-2">
        <span className="text-xs font-medium text-accent-ink uppercase tracking-wide">Reconnaissance</span>
        {/* Furigana are a reading aid, not the answer: the question is the
            meaning. The Latin line waits for the answer. */}
        <CardTerm card={card} segments={segments} revealReading={answered || showsReading(displayMode)} />
        {furigana && answered && beside && (
          <PinyinDisplay romanization={card.romanization} reading={card.reading} mode={beside} size="lg" className="text-center" />
        )}
        <AudioButton text={card.front} size="lg" />
      </div>

      <Verdict options={options} selected={selected} />
      <p className="text-sm text-stone-500">Quelle est la traduction ?</p>

      <div className="grid w-full max-w-md grid-cols-2 gap-3">
        {options.map((opt, idx) => (
          <button
            key={idx}
            onClick={() => handleSelect(idx)}
            className={cn(
              "min-w-0 wrap-break-word rounded-xl border-2 px-3 py-3 text-sm font-medium transition-all hyphens-auto sm:px-4",
              !answered && "border-stone-200 bg-white hover:border-primary hover:bg-primary/5",
              answered && opt.isCorrect && "border-success bg-success/10 text-success-ink",
              answered && selected === idx && !opt.isCorrect && "border-danger bg-danger/10 text-red-800",
              answered && selected !== idx && !opt.isCorrect && "border-stone-100 bg-stone-50 text-stone-400"
            )}
            disabled={answered}
          >
            {opt.text}
          </button>
        ))}
      </div>
    </div>
  );
}

// ------- Recall Mode -------
function RecallMode({
  card,
  displayMode,
  furigana,
  onRevealed,
}: {
  card: SM2Card;
  displayMode: DisplayMode;
  furigana: boolean;
  onRevealed: () => void;
}) {
  const { segments, beside } = termAnnotation(card, furigana, displayMode);
  const [flipped, setFlipped] = useState(false);

  function handleFlip() {
    if (!flipped) {
      setFlipped(true);
      onRevealed();
    }
  }

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <span className="text-xs font-medium text-violet-600 uppercase tracking-wide">Rappel</span>

      {/* Both faces share one grid cell, so a long translation or term makes the
          card taller instead of spilling out of a fixed height. */}
      {/* A div, not a <button>: the revealed face holds an AudioButton, and a
          button inside a button is invalid — the tap on the speaker flipped the
          card too, and React reports it as a hydration error. */}
      <div
        role="button"
        tabIndex={0}
        aria-pressed={flipped}
        onClick={handleFlip}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleFlip();
          }
        }}
        className="group grid min-h-72 w-full max-w-md cursor-pointer perspective-1000"
      >
        <div
          className={cn(
            "@container [grid-area:1/1] rounded-2xl border border-stone-200 bg-white shadow-lg transition-transform duration-500 backface-hidden",
            "flex flex-col items-center justify-center gap-3 p-6 text-center",
            flipped && "rotate-y-180"
          )}
        >
          <p className="text-center text-lg font-medium text-stone-700">{card.back}</p>
          <PinyinDisplay romanization={card.romanization} reading={card.reading} mode={displayMode} size="lg" className="text-center" />
          <p className="mt-2 text-xs text-stone-400">Cliquer pour révéler le caractère</p>
        </div>

        <div
          className={cn(
            "@container [grid-area:1/1] rounded-2xl border border-stone-200 bg-white shadow-lg transition-transform duration-500 backface-hidden",
            "flex flex-col items-center justify-center gap-3 p-6 text-center",
            !flipped ? "rotate-y-180" : ""
          )}
        >
          {/* The answer face: rendered only once flipped, so the term and its
              furigana are not in the page while the prompt is asked. */}
          {flipped && (
            <>
              <CardTerm card={card} segments={segments} revealReading />
              {beside && (
                <PinyinDisplay romanization={card.romanization} reading={card.reading} mode={beside} size="lg" className="text-center" />
              )}
            </>
          )}
          <p className="text-center text-lg font-medium text-stone-700">{card.back}</p>
          <AudioButton text={card.front} size="md" />
        </div>
      </div>
    </div>
  );
}

// ------- Listening Mode -------
function ListeningMode({
  card,
  distractors,
  onAnswer,
}: {
  card: SM2Card;
  distractors: SM2Card[];
  onAnswer: (correct: boolean) => void;
}) {
  const contentLang = useContentLang();
  const [options] = useState(() =>
    buildOptions(card.front, distractors.filter((d) => d.id !== card.id).map((d) => d.front), "?")
  );
  const [answered, setAnswered] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [audioPlayed, setAudioPlayed] = useState(false);
  const [silent, setSilent] = useState(false);

  async function playAudio() {
    setAudioPlayed(true);
    setSilent(!(await speak(card.front, 0.85).catch(() => false)));
  }

  function handleSelect(idx: number) {
    if (answered) return;
    setSelected(idx);
    setAnswered(true);
    onAnswer(options[idx].isCorrect);
  }

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <span className="text-xs font-medium text-orange-700 uppercase tracking-wide">Écoute</span>

      <Verdict options={options} selected={selected} />
      <button
        onClick={playAudio}
        aria-label={audioPlayed ? "Réécouter le mot" : "Écouter le mot"}
        className={cn(
          "flex h-24 w-24 items-center justify-center rounded-full transition-all",
          audioPlayed ? "bg-primary/10 text-primary" : "bg-primary text-white animate-pulse"
        )}
      >
        <Volume2 size={40} />
      </button>

      {!audioPlayed && (
        <p className="text-sm text-stone-500">Appuie pour écouter</p>
      )}

      {/* Without sound the card cannot be answered: read what it would have said. */}
      {silent && (
        <p role="alert" className="max-w-md rounded-lg bg-warning/10 px-4 py-2 text-center text-sm text-warning-ink">
          Son indisponible. Voici ce que tu aurais entendu : <strong>{card.romanization || card.reading}</strong>
        </p>
      )}

      {audioPlayed && (
        <>
          <p className="text-sm text-stone-500">Quel caractère entends-tu ?</p>
          <div className="grid w-full max-w-md grid-cols-2 gap-3">
            {options.map((opt, idx) => (
              <button
                key={idx}
                onClick={() => handleSelect(idx)}
                lang={contentLang}
                className={cn(
                  "min-w-0 rounded-xl border-2 px-3 py-4 text-xl font-bold transition-all sm:px-4 sm:text-2xl",
                  !answered && "border-stone-200 bg-white hover:border-primary hover:bg-primary/5",
                  answered && opt.isCorrect && "border-success bg-success/10 text-success-ink",
                  answered && selected === idx && !opt.isCorrect && "border-danger bg-danger/10 text-red-800",
                  answered && selected !== idx && !opt.isCorrect && "border-stone-100 bg-stone-50 text-stone-400"
                )}
                disabled={answered}
              >
                {opt.text}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ------- Writing Mode -------
function WritingMode({
  card,
  displayMode,
  furigana,
  onRevealed,
}: {
  card: SM2Card;
  displayMode: DisplayMode;
  furigana: boolean;
  onRevealed: () => void;
}) {
  const { segments } = termAnnotation(card, furigana, displayMode);
  const contentLang = useContentLang();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [drawing, setDrawing] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);

  function getPos(e: React.MouseEvent | React.TouchEvent, canvas: HTMLCanvasElement) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    if ("touches" in e) {
      return {
        x: (e.touches[0].clientX - rect.left) * scaleX,
        y: (e.touches[0].clientY - rect.top) * scaleY,
      };
    }
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  function startDraw(e: React.MouseEvent | React.TouchEvent) {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    setDrawing(true);
    setHasDrawn(true);
    const pos = getPos(e, canvas);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  }

  function draw(e: React.MouseEvent | React.TouchEvent) {
    if (!drawing) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pos = getPos(e, canvas);
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#1c1917";
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  }

  function stopDraw() {
    setDrawing(false);
  }

  function clearCanvas() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    setHasDrawn(false);
  }

  function handleReveal() {
    setRevealed(true);
    onRevealed();
  }

  return (
    <div className="@container flex w-full flex-col items-center gap-4">
      <span className="text-xs font-medium text-emerald-700 uppercase tracking-wide">Écriture</span>

      <div className="flex flex-col items-center gap-1">
        <p className="text-center text-lg font-medium text-stone-700">{card.back}</p>
        <PinyinDisplay romanization={card.romanization} reading={card.reading} mode={displayMode} size="lg" className="text-center" />
      </div>

      <div className="relative">
        <canvas
          ref={canvasRef}
          width={240}
          height={240}
          className="rounded-xl border-2 border-dashed border-stone-300 bg-white touch-none"
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={stopDraw}
          onMouseLeave={stopDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={stopDraw}
        />
        {/* Grid overlay */}
        <div className="pointer-events-none absolute inset-0 rounded-xl">
          <div className="absolute left-1/2 top-0 h-full w-px bg-stone-200/50" />
          <div className="absolute left-0 top-1/2 h-px w-full bg-stone-200/50" />
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={clearCanvas}
          className="flex min-h-10 items-center gap-1 rounded-lg border border-stone-200 px-3 py-1.5 text-sm text-stone-600 hover:bg-stone-50"
        >
          <RotateCcw size={14} />
          Effacer
        </button>
        {/* Always there: a learner on a keyboard, or writing on paper, never
            touches the canvas and had no way past this card. */}
        {!revealed && (
          <button
            onClick={handleReveal}
            className="flex min-h-10 items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-sm text-white hover:bg-primary/90"
          >
            <Eye size={14} />
            {hasDrawn ? "Vérifier" : "Voir la réponse"}
          </button>
        )}
      </div>

      {revealed && (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 p-4">
          <p className="text-xs text-stone-500">Caractère correct :</p>
          {segments ? (
            <CardTerm card={card} segments={segments} revealReading className="term-display text-stone-900" />
          ) : (
            // One ruled square per character: a single box around a whole word
            // stacked its characters vertically, over the label above it.
            <span
              className="term-display flex flex-wrap justify-center text-stone-900"
              style={termLength([...card.front].length * 1.5)}
              lang={contentLang}
            >
              {[...card.front].map((char, i) => (
                <span key={i} className="term-display--boxed">
                  {char}
                </span>
              ))}
            </span>
          )}
          <AudioButton text={card.front} size="md" />
        </div>
      )}
    </div>
  );
}

// ------- Grade Buttons (shared) -------
function GradeButtons({
  card,
  onGrade,
}: {
  card: SM2Card;
  onGrade: (grade: SM2Grade) => void;
}) {
  const preview = previewScheduling(card);

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <p ref={focusOnMount} tabIndex={-1} className="scroll-mb-32 text-center text-sm text-stone-500 mb-1 focus-visible:outline-none">
        Comment c&apos;était ?
      </p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {gradeButtons.map((btn) => {
          const intervalLabel = preview[btn.grade]?.interval ?? "";
          // Map FSRS grade to SM2Grade for backward compat
          const sm2Grade = (
            btn.grade === Rating.Again ? 0 :
            btn.grade === Rating.Hard ? 2 :
            btn.grade === Rating.Good ? 3 : 5
          ) as SM2Grade;

          return (
            <button
              key={btn.grade}
              onClick={() => onGrade(sm2Grade)}
              className={cn(
                "flex flex-col items-center rounded-lg px-3 py-2 text-sm font-medium transition-transform hover:scale-105",
                btn.color
              )}
            >
              <span>{btn.label}</span>
              <span className="text-xs">{intervalLabel}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ------- Main Flashcard Component -------

/**
 * Every piece of per-card state — the shuffled options, the flip, the drawing,
 * the grade buttons — belongs to one card in one mode. Keying on both remounts
 * the whole card instead of resetting each piece from an effect.
 */
export default function Flashcard(props: FlashcardProps) {
  return <FlashcardView key={`${props.card.id}:${props.mode}`} {...props} />;
}

function FlashcardView({
  card,
  mode,
  onGrade,
  displayMode: displayModeOverride,
  furigana = false,
  distractors = [],
}: FlashcardProps) {
  const learnerMode = useDisplayMode();
  const displayMode = displayModeOverride ?? learnerMode;
  const [showGrade, setShowGrade] = useState(false);

  function handleMultipleChoiceAnswer() {
    setShowGrade(true);
  }

  function handleRevealed() {
    setShowGrade(true);
  }

  function handleGrade(grade: SM2Grade) {
    setShowGrade(false);
    onGrade(grade);
  }

  return (
    <div className="flex w-full flex-col items-center gap-6">
      {mode === "recognize" && (
        <RecognizeMode
          card={card}
          distractors={distractors}
          displayMode={displayMode}
          furigana={furigana}
          onAnswer={handleMultipleChoiceAnswer}
        />
      )}
      {mode === "recall" && (
        <RecallMode
          card={card}
          displayMode={displayMode}
          furigana={furigana}
          onRevealed={handleRevealed}
        />
      )}
      {mode === "listening" && (
        <ListeningMode
          card={card}
          distractors={distractors}
          onAnswer={handleMultipleChoiceAnswer}
        />
      )}
      {mode === "writing" && (
        <WritingMode
          card={card}
          displayMode={displayMode}
          furigana={furigana}
          onRevealed={handleRevealed}
        />
      )}

      {showGrade && <GradeButtons card={card} onGrade={handleGrade} />}
    </div>
  );
}
