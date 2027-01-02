"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Choice, Choices, type ChoiceState } from "@/components/Choices";
import { useContentLang } from "@/components/ContentLanguage";
import Listen from "@/components/Listen";
import Mixed from "@/components/Mixed";
import PinyinDisplay from "@/components/PinyinDisplay";
import Question from "@/components/Question";
import Term, { Spoken, annotate, showsReading } from "./Term";
import VerdictBar from "./VerdictBar";
import WritingPad from "./WritingPad";
import { useDisplayMode } from "@/lib/display";
import { schedule, type Grade, type Schedule } from "@/lib/fsrs";
import { gradesFor, type Verdict } from "@/lib/review";
import { shuffleArray } from "@/lib/utils";
import type { ReviewMode, SM2Card, SM2Grade } from "@/types";

interface AskCardProps {
  card: SM2Card;
  mode: ReviewMode;
  /** Already asked in this sitting. */
  again?: boolean;
  /** Often forgotten, and shown again just before. */
  helped: boolean;
  /** Cards whose word and meaning are wrong for this one. */
  distractors: SM2Card[];
  /** The edition glosses its kanji (usesFurigana). */
  furigana: boolean;
  onGrade: (value: SM2Grade, outcome: Schedule[Grade]) => void;
  /** No sound here: this card and the next ones are asked in writing. */
  onMute: () => void;
}

/**
 * One card, asked in one of four ways. Two are graded here (the meaning, the
 * word heard), two by the learner once the answer is shown (how it is written).
 * Everything it holds belongs to one question: the caller remounts it for each.
 */
export default function AskCard({ card, mode, again, helped, distractors, furigana, onGrade, onMute }: AskCardProps) {
  const contentLang = useContentLang();
  const displayMode = useDisplayMode();
  const [answer, setAnswer] = useState<({ verdict: Verdict; schedule: Schedule } & ReturnType<typeof gradesFor>) | null>(null);
  const answered = answer !== null;
  const annotation = annotate(card, furigana, displayMode);

  const asked = useRef(0);
  useEffect(() => {
    asked.current = Date.now();
  }, []);
  const settle = (verdict: Verdict) => {
    const seconds = (Date.now() - asked.current) / 1000;
    setAnswer({ verdict, schedule: schedule(card), ...gradesFor(verdict, { card, seconds, again, helped }) });
  };
  const verdict = answer && <VerdictBar card={card} onGrade={onGrade} {...answer} />;
  const phrase = card.type === "phrase";

  switch (mode) {
    case "recognize":
      return (
        <Question
          title={phrase ? "Que veut dire cette phrase\u00a0?" : "Que veut dire ce mot\u00a0?"}
          answer={
            <>
              <Options card={card} distractors={distractors} side="back" onAnswer={settle} />
              {verdict}
            </>
          }
        >
          {/* Furigana are a reading aid, not the answer: the question is the
              meaning. What the squares do not carry waits for the answer. */}
          <Term card={card} annotation={annotation} showReading={answered || showsReading(displayMode)} />
          <Spoken card={card} line={answered ? annotation.line : null} />
        </Question>
      );
    case "listening":
      return (
        <Question
          title={phrase ? "Quelle phrase entends-tu\u00a0?" : "Quel mot entends-tu\u00a0?"}
          answer={
            <>
              <Options card={card} distractors={distractors} side="front" lang={contentLang} onAnswer={settle} />
              {verdict}
            </>
          }
        >
          <Listen text={card.front} spelt={card.romanization || card.reading} />
          {answered ? (
            <Meaning card={card} displayMode={displayMode} />
          ) : (
            <button type="button" onClick={onMute} className="link tap-target self-start text-sm">
              Je ne peux pas écouter ici
            </button>
          )}
        </Question>
      );
    case "recall":
      return (
        <Question
          title={phrase ? "Comment se dit cette phrase\u00a0?" : "Comment se dit ce mot\u00a0?"}
          answer={
            <>
              <Term card={card} annotation={annotation} showReading blank={!answered} />
              {answered ? <Spoken card={card} line={annotation.line} /> : <Reveal onClick={() => settle("shown")}>Voir la réponse</Reveal>}
              {verdict}
            </>
          }
        >
          {/* The sound is half of the answer: it comes with it. */}
          <Meaning card={card} />
        </Question>
      );
    case "writing":
      return (
        <Question title="Trace ce mot dans les cases" answer={<Tracing card={card} answered={answered} onReveal={() => settle("shown")}>{verdict}</Tracing>}>
          <Meaning card={card} displayMode={displayMode} />
        </Question>
      );
  }
}

/** What a card gives when the word itself is the answer: its meaning, and its sound in this `displayMode`. */
function Meaning({ card, displayMode }: { card: SM2Card; displayMode?: Parameters<typeof PinyinDisplay>[0]["mode"] }) {
  return (
    <div>
      <p className="text-2xl leading-tight font-bold wrap-break-word md:text-3xl">
        <Mixed>{card.back}</Mixed>
      </p>
      {displayMode && <PinyinDisplay romanization={card.romanization} reading={card.reading} mode={displayMode} size="lg" className="mt-2 block md:text-lg" />}
    </div>
  );
}

function Reveal({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" data-next="" data-reveal="" onClick={onClick} className="btn-primary self-start max-md:w-full">
      {children}
    </button>
  );
}

function Options({
  card,
  distractors,
  side,
  lang,
  onAnswer,
}: {
  card: SM2Card;
  distractors: SM2Card[];
  /** What is chosen: the meaning (back) or the word (front). */
  side: "front" | "back";
  lang?: string;
  onAnswer: (verdict: Verdict) => void;
}) {
  const [options] = useState(() => shuffleArray([card, ...distractors]));
  const [picked, setPicked] = useState<SM2Card | null>(null);
  const stateOf = (option: SM2Card): ChoiceState => {
    if (!picked) return "idle";
    if (option === card) return "right";
    return option === picked ? "wrong" : "rest";
  };
  return (
    <>
      {/* The verdict, for those who cannot see the colours. */}
      <p role="status" className="sr-only">
        {picked && (picked === card ? "Bonne réponse" : `Mauvaise réponse. La bonne réponse était\u00a0: ${card[side]}`)}
      </p>
      <Choices>
        {options.map((option, i) => (
          <Choice
            key={option.id}
            digit={i + 1}
            lang={lang}
            state={stateOf(option)}
            disabled={picked !== null}
            onClick={() => {
              setPicked(option);
              onAnswer(option === card ? "right" : "wrong");
            }}
          >
            {lang ? option[side] : <Mixed>{option[side]}</Mixed>}
          </Choice>
        ))}
      </Choices>
    </>
  );
}

function Tracing({ card, answered, onReveal, children }: { card: SM2Card; answered: boolean; onReveal: () => void; children: ReactNode }) {
  const [strokes, setStrokes] = useState(0);
  const [sheet, setSheet] = useState(0);
  return (
    <>
      <WritingPad key={sheet} text={card.front} corrected={answered} onStroke={() => setStrokes((n) => n + 1)} />
      {answered ? (
        <Spoken card={card} line={null} />
      ) : (
        <div className="flex gap-3">
          {/* Always there: a learner on a keyboard, or writing on paper, never
              touches the squares and would have no way past this card. */}
          <button type="button" data-next="" data-reveal="" onClick={onReveal} className="btn-primary max-md:flex-1">
            {strokes > 0 ? "Comparer au modèle" : "Voir le modèle"}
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
  );
}
