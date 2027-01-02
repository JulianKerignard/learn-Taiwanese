"use client";

import { useEffect, useRef, useState } from "react";
import { Choice, Choices, type ChoiceState } from "@/components/Choices";
import { useContentLang } from "@/components/ContentLanguage";
import Listen from "@/components/Listen";
import Mixed from "@/components/Mixed";
import Question, { Thumb } from "@/components/Question";
import { Cross, Tick } from "@/components/RedPen";
import SittingHead from "@/components/SittingHead";
import Squares from "@/components/Squares";
import { cn } from "@/lib/cn";
import type { SignAnswer } from "@/lib/mastery";
import { prefetchSpeech, speak } from "@/lib/tts";
import { answerQuiz, isRight, type Quiz, type QuizItem, type QuizOption, type QuizSubject } from "./quiz";
import Stage from "./Stage";

/**
 * A list of questions, each marked as it is answered. The quiz belongs to the
 * parent, which hears of every answer at once: mastery is saved even if the
 * learner leaves halfway, and a quiz resumed is where it was left.
 *
 * Keyboard: 1 to 4 pick an answer (Choices), Enter goes on (Stage).
 */
export default function SignQuiz({
  title,
  quiz,
  last,
  ask,
  onChange,
  onDone,
  onExit,
}: {
  title: string;
  quiz: Quiz;
  /** What follows the last question. */
  last: string;
  /** One more question, on a sign given by mistake for another. None if it has not been met. */
  ask: (id: string) => QuizItem | undefined;
  /** `answered` when it is an answer that changes it. */
  onChange: (quiz: Quiz, answered?: SignAnswer) => void;
  onDone: () => void;
  onExit: () => void;
}) {
  const contentLang = useContentLang();
  const { items, answers, at } = quiz;
  const item = items[at];
  /** The option picked, or the text typed. */
  const answer = at < answers.length ? answers[at] : null;
  const answered = answer !== null;
  const correct = answered && isRight(item, answer);
  const nextButton = useRef<HTMLButtonElement>(null);

  // Heard after the answer, or as the next question appears: both are fetched
  // while the learner is still reading.
  useEffect(() => {
    prefetchSpeech([items[at]?.speech, items[at + 1]?.speech].filter((text): text is string => !!text));
  }, [items, at]);

  useEffect(() => {
    if (answered) nextButton.current?.focus();
  }, [answered]);

  function give(value: string) {
    if (answered) return;
    onChange(...answerQuiz(quiz, value, ask));
    // Hearing the sign after answering ties the sound to the shape.
    if (item.show.kind !== "sound" && item.speech) speak(item.speech).catch(() => {});
  }

  function next() {
    if (at + 1 < items.length) onChange({ ...quiz, at: at + 1 });
    else onDone();
  }

  const mistake = answered && !correct && item.options?.find((option) => option.id === answer)?.fact;

  return (
    <>
      <SittingHead
        title={title}
        exit={onExit}
        written={items.slice(0, at).map(({ sign }) => [...sign][0])}
        total={items.length}
        lang={contentLang}
      />
      {/* Ends above the Thumb. */}
      <Stage at={at} className="max-md:pb-44">
        {/* The verdict, for those who cannot see the colours. */}
        <p role="status" className="sr-only">
          {answered && `${correct ? "Bonne réponse." : "Mauvaise réponse."} ${item.fact} ${mistake || ""}`}
        </p>
        <Question
          key={at}
          title={item.title}
          answer={
            <>
              {item.options ? (
                <Options options={item.options} right={item.right} picked={answer} onPick={give} />
              ) : (
                <Typed answer={answer} correct={correct} onGive={give} onNext={next} />
              )}
              {answered && (
                <Thumb>
                  <p className={cn("flex gap-2.5", correct ? "text-ok" : "text-pen")}>
                    {correct ? <Tick /> : <Cross />}
                    <span className="text-ink">
                      <strong>
                        <Mixed>{item.fact}</Mixed>
                      </strong>
                      {mistake && (
                        <span className="block">
                          <Mixed>{mistake}</Mixed>
                        </span>
                      )}
                    </span>
                  </p>
                  <button ref={nextButton} type="button" data-next="" onClick={next} className="btn-primary mt-3 max-md:w-full md:mt-5">
                    {at + 1 < items.length ? "Question suivante" : last}
                  </button>
                </Thumb>
              )}
            </>
          }
        >
          <Subject show={item.show} speech={item.speech} answered={answered} />
        </Question>
      </Stage>
    </>
  );
}

// ── What is asked about ───────────────────────────────────────────────

function Subject({ show, speech, answered }: { show: QuizSubject; speech: string | null; answered: boolean }) {
  const contentLang = useContentLang();
  switch (show.kind) {
    case "sound":
      return speech && <Listen text={speech} spelt={show.reading} />;
    case "reading":
      return <p className="text-[4.5rem] leading-none font-extrabold md:text-[7rem]">{show.text}</p>;
    case "squares": {
      const { text, segments, missing, note } = show;
      return (
        <>
          <Squares
            text={missing && !answered ? text.replaceAll(missing, "\u3000") : text}
            segments={segments}
            showReading={answered}
            lang={contentLang}
            // Smaller on a short phone, where the verdict covers the bottom of the screen.
            size={segments || [...text].length > 1 ? "min(9rem, 36vw)" : "min(16rem, 48vw, max(24svh, 34vw))"}
          />
          {note && (
            <p className="md:text-lg">
              <Mixed>{note}</Mixed>
            </p>
          )}
        </>
      );
    }
  }
}

// ── The answer ────────────────────────────────────────────────────────

function Options({
  options,
  right,
  picked,
  onPick,
}: {
  options: QuizOption[];
  right: string;
  picked: string | null;
  onPick: (id: string) => void;
}) {
  const contentLang = useContentLang();
  // Signs and syllables stand two by two; words and meanings take a line each.
  const short = options.every(({ label, native }) => [...label].length <= (native ? 2 : 4));
  const stateOf = (id: string): ChoiceState => {
    if (picked === null) return "idle";
    if (id === right) return "right";
    return id === picked ? "wrong" : "rest";
  };
  return (
    <Choices className={cn(short && "grid-cols-2")}>
      {options.map(({ id, label, native }, i) => (
        <Choice
          key={id}
          digit={i + 1}
          lang={native ? contentLang : undefined}
          state={stateOf(id)}
          disabled={picked !== null}
          onClick={() => onPick(id)}
          className={cn(short && "min-h-18 *:self-stretch md:min-h-28")}
        >
          <span className={cn("block", short && (native ? "text-4xl leading-none md:text-[4rem]" : "text-xl md:text-2xl"), short && native && [...label].length > 1 && "text-3xl md:text-4xl")}>
            {native ? label : <Mixed>{label}</Mixed>}
          </span>
        </Choice>
      ))}
    </Choices>
  );
}

function Typed({
  answer,
  correct,
  onGive,
  onNext,
}: {
  answer: string | null;
  correct: boolean;
  onGive: (typed: string) => void;
  onNext: () => void;
}) {
  const [typed, setTyped] = useState("");
  const answered = answer !== null;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (answered) onNext();
        else if (typed.trim()) onGive(typed);
      }}
    >
      <label htmlFor="typed" className="mb-2 block font-semibold">
        Lecture en rōmaji
      </label>
      <input
        id="typed"
        value={answer ?? typed}
        onChange={(e) => setTyped(e.target.value)}
        readOnly={answered}
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        autoFocus
        className={cn(
          "field min-h-16 text-2xl font-semibold",
          answered && (correct ? "border-ok bg-ok-wash text-ok" : "border-pen bg-pen-wash text-pen line-through decoration-2")
        )}
      />
      {!answered && (
        <button type="submit" disabled={!typed.trim()} className="btn-primary mt-3 max-md:w-full">
          Vérifier
        </button>
      )}
    </form>
  );
}
