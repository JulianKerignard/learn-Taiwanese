"use client";

import { useState, type ReactNode } from "react";
import OptionText from "./OptionText";
import Order from "./Order";
import Reply, { STRUCK } from "./Reply";
import Subject, { Title } from "./Subject";
import AudioButton from "@/components/AudioButton";
import { Choice, Choices } from "@/components/Choices";
import { useContentLang } from "@/components/ContentLanguage";
import { HAND } from "@/components/Native";
import Question from "@/components/Question";
import { cn } from "@/lib/cn";
import { isNative, type Answer, type Asked } from "@/lib/exercises";
import { shuffleArray } from "@/lib/utils";

export interface QuestionProps {
  asked: Asked;
  /** Undefined while the question is open. */
  answer?: Answer;
  onAnswer: (given: string) => void;
  /** The way on, once answered. */
  next: ReactNode;
}

/** Mount one per question (a `key`): the order of the answers is drawn once. */
export default function ExerciseQuestion(props: QuestionProps) {
  switch (props.asked.kind) {
    case "choice":
      return <Pick {...props} />;
    case "reorder":
      return <Order {...props} />;
    case "typed":
      return <Write {...props} />;
  }
}

function Pick({ asked, answer, onAnswer, next }: QuestionProps) {
  const contentLang = useContentLang();
  const [options] = useState(() => shuffleArray(asked.options));
  // Heard or read out, the answers of a listening question give it away.
  const bare = asked.spoken !== undefined && !answer;
  return (
    <Question
      title={<Title asked={asked} />}
      answer={
        <Reply asked={asked} answer={answer} next={next}>
          <Choices>
            {options.map((option, i) => {
              const native = isNative(option.text);
              const state = !answer ? "idle" : option.text === asked.answer ? "right" : option.text === answer.given ? "wrong" : "rest";
              return (
                <Choice
                  key={option.text}
                  digit={i + 1}
                  lang={native ? contentLang : undefined}
                  disabled={!!answer}
                  state={state}
                  onClick={() => onAnswer(option.text)}
                  // The teacher's mark goes into a margin kept from the start: the verdict moves no answer.
                  className="[&>[data-choice]]:pr-13 [&>[data-choice]>svg]:-mr-9"
                  aside={native && !bare && <AudioButton text={option.text} className="mr-2.5" />}
                >
                  <span data-right={state === "right" ? "" : undefined} className="block">
                    <OptionText option={option} bare={bare} />
                  </span>
                </Choice>
              );
            })}
          </Choices>
        </Reply>
      }
    >
      <Subject asked={asked} answer={answer} />
    </Question>
  );
}

function Write({ asked, answer, onAnswer, next }: QuestionProps) {
  const contentLang = useContentLang();
  const [text, setText] = useState("");
  return (
    <Question
      title={<Title asked={asked} />}
      answer={
        <Reply asked={asked} answer={answer} next={next} written>
          {!answer && (
            <form
              className="flex flex-col gap-4"
              onSubmit={(event) => {
                event.preventDefault();
                if (text.trim()) onAnswer(text);
              }}
            >
              <input
                type="text"
                value={text}
                onChange={(event) => setText(event.target.value)}
                aria-label="Ta réponse"
                autoComplete="off"
                lang={contentLang}
                className="field chinese min-h-16 text-2xl"
              />
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <button type="submit" disabled={!text.trim()} className="btn-primary max-md:flex-1">
                  Vérifier
                </button>
                <button type="button" onClick={() => onAnswer("")} className="link tap-target">
                  Je ne sais pas
                </button>
              </div>
            </form>
          )}
          {answer?.given && (
            <p lang={contentLang} className={cn(HAND, "text-2xl leading-normal")}>
              {answer.right ? (
                <span data-right="" className="text-ok">
                  {answer.given}
                </span>
              ) : (
                <del className={STRUCK}>{answer.given}</del>
              )}
            </p>
          )}
        </Reply>
      }
    >
      <Subject asked={asked} answer={answer} />
    </Question>
  );
}
