"use client";

import { useEffect, useRef, useState } from "react";
import AudioButton from "@/components/AudioButton";
import { Choice, Choices } from "@/components/Choices";
import { TO_REDO } from "@/components/MarkedCopy";
import Mixed from "@/components/Mixed";
import Question, { Thumb } from "@/components/Question";
import SittingHead from "@/components/SittingHead";
import Stage from "@/components/signs/Stage";
import { hasKanji } from "@/lib/japanese";
import { stampDay } from "@/lib/storage";
import { prefetchSpeech } from "@/lib/tts";
import { shuffleArray } from "@/lib/utils";
import { bringIntoView } from "./bringIntoView";
import type { GradedText, ReadingSentence } from "./text";

export const QUESTIONS = 4;
const OPTIONS = 4;

/** Slower than a word on its own, as in the text. */
export const RATE = 0.75;

interface Asked {
  sentence: ReadingSentence;
  /** Its meaning, among those of other sentences. */
  options: string[];
}

export interface Answer {
  sentence: ReadingSentence;
  picked: string;
}

export const isRight = ({ sentence, picked }: Answer) => picked === sentence.french;

/** The questions once answered. */
export interface Marked {
  answers: Answer[];
  /** They are the first sitting of the day. */
  stamped: boolean;
}

/** Sentences to match with their meaning, in the order they were read. */
function questionsOn({ sentences }: GradedText, about = shuffleArray(sentences).slice(0, QUESTIONS)): Asked[] {
  const meanings = [...new Set(sentences.map(({ french }) => french))];
  return sentences
    .filter((sentence) => about.includes(sentence))
    .map((sentence) => {
      const others = shuffleArray(meanings.filter((french) => french !== sentence.french));
      return { sentence, options: shuffleArray([sentence.french, ...others.slice(0, OPTIONS - 1)]) };
    });
}

/** What each question leaves in its square: a character of its sentence that no other one has left. */
function tracesOf(questions: Asked[]): string[] {
  const traces: string[] = [];
  for (const { sentence } of questions) {
    const chars = [...sentence.native];
    traces.push(chars.find((char) => hasKanji(char) && !traces.includes(char)) ?? chars[0]);
  }
  return traces;
}

/** A few sentences of a text to understand without help, each marked before the next. */
export default function Questions({
  text,
  contentLang,
  about,
  onRead,
  onDone,
  onExit,
}: {
  text: GradedText;
  contentLang: string;
  /** The sentences to go over again. A few of the text, without them. */
  about?: ReadingSentence[];
  /** Enough of them were understood. */
  onRead: () => void;
  onDone: (marked: Marked) => void;
  onExit: () => void;
}) {
  const [questions] = useState(() => questionsOn(text, about));
  const [marked, setMarked] = useState<Marked>({ answers: [], stamped: false });
  const [at, setAt] = useState(0);
  const right = useRef<HTMLSpanElement>(null);
  const { sentence, options } = questions[at];
  const picked = marked.answers[at]?.picked;
  const answered = picked !== undefined;
  const last = at + 1 === questions.length;

  useEffect(() => {
    prefetchSpeech(questions.slice(at, at + 2).map((question) => question.sentence.native), RATE);
  }, [questions, at]);

  // On a phone the answers may run past the screen, or under what is pinned to its foot.
  useEffect(() => {
    if (answered) bringIntoView(right.current!);
  }, [answered]);

  function pick(option: string) {
    const answers = [...marked.answers, { sentence, picked: option }];
    // With the last answer, not once it is read over: the reader may leave there.
    if (last && answers.filter(isRight).length / answers.length >= TO_REDO) onRead();
    setMarked({ answers, stamped: last && stampDay() });
  }

  return (
    <>
      <SittingHead
        title={text.titleFr}
        exit={onExit}
        written={tracesOf(questions).slice(0, at)}
        total={questions.length}
        lang={contentLang}
      />
      <Stage at={at}>
        <p role="status" className="sr-only">
          {answered && (picked === sentence.french ? "Bonne réponse" : `Mauvaise réponse. La bonne réponse était\u00a0: ${sentence.french}`)}
        </p>
        <Question
          key={at}
          title="Que veut dire cette phrase&nbsp;?"
          answer={
            <>
              <Choices>
                {options.map((option, i) => {
                  const isAnswer = option === sentence.french;
                  return (
                    <Choice
                      key={option}
                      digit={i + 1}
                      disabled={answered}
                      state={!answered ? "idle" : isAnswer ? "right" : option === picked ? "wrong" : "rest"}
                      onClick={() => pick(option)}
                      // The mark goes into a margin kept from the start: the verdict moves no answer.
                      className="[&>[data-choice]]:pr-13 [&>[data-choice]>svg]:-mr-9"
                    >
                      <span ref={isAnswer ? right : undefined} className="block scroll-mt-20 scroll-mb-32">
                        <Mixed>{option}</Mixed>
                      </span>
                    </Choice>
                  );
                })}
              </Choices>
              {answered && (
                <Thumb>
                  <button
                    type="button"
                    data-next=""
                    autoFocus
                    onClick={() => (last ? onDone(marked) : setAt(at + 1))}
                    className="btn-primary max-md:w-full"
                  >
                    {last ? "Voir ma copie" : "Question suivante"}
                  </button>
                </Thumb>
              )}
            </>
          }
        >
          <p className="chinese text-2xl leading-normal md:text-3xl" lang={contentLang}>
            {sentence.native}
          </p>
          <AudioButton text={sentence.native} rate={RATE} className="-ml-1.5" />
        </Question>
      </Stage>
    </>
  );
}
