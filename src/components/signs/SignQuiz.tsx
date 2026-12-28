"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Speaker } from "@/components/AudioButton";
import { Choice, Choices, type ChoiceState } from "@/components/Choices";
import { useContentLang } from "@/components/ContentLanguage";
import Mixed from "@/components/Mixed";
import Question, { Thumb } from "@/components/Question";
import { Cross, Tick } from "@/components/RedPen";
import SittingHead from "@/components/SittingHead";
import Squares from "@/components/Squares";
import { cn } from "@/lib/cn";
import { prefetchSpeech, speak } from "@/lib/tts";
import type { Quiz, QuizItem, QuizOption, QuizSubject } from "./quiz";
import Stage from "./Stage";

/**
 * A list of questions, each marked as it is answered. Every answer goes to
 * `onMark` at once, so mastery is saved even if the learner leaves halfway, and
 * the marks stay with the parent: a quiz left and resumed is where it was.
 *
 * Keyboard: 1 to 4 pick an answer (Choices), Enter goes on (Stage).
 */
export default function SignQuiz({
  title,
  above,
  quiz: { items, marks },
  last,
  onMark,
  onDone,
  onExit,
}: {
  title: string;
  /** A line over the question: where the sitting stands. */
  above?: ReactNode;
  quiz: Quiz;
  /** What follows the last question. */
  last: string;
  onMark: (item: QuizItem, correct: boolean) => void;
  onDone: () => void;
  onExit: () => void;
}) {
  const contentLang = useContentLang();
  /** The option picked, or the text typed. */
  const [answer, setAnswer] = useState<string | null>(null);
  const answered = answer !== null;
  const index = marks.length - (answered ? 1 : 0);
  const item = items[index];
  const correct = answered && marks[index];
  const nextButton = useRef<HTMLButtonElement>(null);

  // Heard after the answer, or as the next question appears: both are fetched
  // while the learner is still reading.
  useEffect(() => {
    prefetchSpeech([items[index]?.speech, items[index + 1]?.speech].filter((text): text is string => !!text));
  }, [items, index]);

  useEffect(() => {
    if (answered) nextButton.current?.focus();
  }, [answered]);

  function give(value: string, right: boolean) {
    if (answered) return;
    setAnswer(value);
    onMark(item, right);
    // Hearing the sign after answering ties the sound to the shape.
    if (item.show.kind !== "sound" && item.speech) speak(item.speech).catch(() => {});
  }

  function next() {
    setAnswer(null);
    if (index + 1 >= items.length) onDone();
  }

  if (!item) return null;

  const mistake = answered && !correct && item.options?.find((option) => option.id === answer)?.fact;

  return (
    <>
      <SittingHead
        title={title}
        exit={onExit}
        written={items.slice(0, index).map(({ sign }) => [...sign][0])}
        total={items.length}
        lang={contentLang}
      />
      <Stage at={index}>
        {above}
        {/* The verdict, for those who cannot see the colours. */}
        <p role="status" className="sr-only">
          {answered && `${correct ? "Bonne réponse." : "Mauvaise réponse."} ${item.fact} ${mistake || ""}`}
        </p>
        <Question
          key={index}
          title={item.title}
          answer={
            <>
              {item.options ? (
                <Options options={item.options} right={item.right} picked={answer} onPick={(id) => give(id, id === item.right)} />
              ) : (
                <Typed
                  correct={answered ? marks[index] : null}
                  onGive={(typed) => give(typed, item.accepts?.(typed) ?? false)}
                  onNext={next}
                />
              )}
              {answered && (
                <Thumb>
                  <p className={cn("flex gap-2.5 font-semibold", correct ? "text-ok" : "text-pen")}>
                    {correct ? <Tick /> : <Cross />}
                    <span>
                      <Mixed>{item.fact}</Mixed>
                      {mistake && (
                        <span className="block font-normal text-ink">
                          <Mixed>{mistake}</Mixed>
                        </span>
                      )}
                    </span>
                  </p>
                  <button ref={nextButton} type="button" data-next="" onClick={next} className="btn-primary mt-3 max-md:w-full md:mt-5">
                    {index + 1 >= items.length ? last : "Question suivante"}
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
      return speech && <Sound text={speech} reading={show.reading} />;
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

/** Speaks as it appears. */
function Sound({ text, reading }: { text: string; reading: string }) {
  const [state, setState] = useState<"playing" | "played" | "silent">("playing");

  const play = useCallback(() => {
    speak(text)
      .catch(() => false)
      .then((heard) => setState(heard ? "played" : "silent"));
  }, [text]);

  useEffect(play, [play]);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setState("playing");
          play();
        }}
        aria-label="Réécouter"
        className="grid size-36 cursor-pointer place-items-center rounded-md bg-spot text-white transition-colors hover:bg-spot-ink"
      >
        <Speaker playing={state === "playing"} failed={state === "silent"} className="size-16" />
      </button>
      {/* Without sound the question has no answer: read what it would have said. */}
      {state === "silent" && (
        <p role="alert">
          Son indisponible. Voici ce que tu aurais entendu : <strong>{reading}</strong>
        </p>
      )}
    </>
  );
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

function Typed({ correct, onGive, onNext }: { correct: boolean | null; onGive: (typed: string) => void; onNext: () => void }) {
  const [typed, setTyped] = useState("");
  const answered = correct !== null;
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
        value={typed}
        onChange={(e) => setTyped(e.target.value)}
        readOnly={answered}
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        autoFocus
        className={cn(
          "field min-h-16 text-2xl font-semibold",
          correct === true && "border-ok bg-ok-wash text-ok",
          correct === false && "border-pen bg-pen-wash text-pen"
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
