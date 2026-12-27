"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import AudioButton from "./AudioButton";
import { Choice, Choices } from "./Choices";
import { useContentLang } from "./ContentLanguage";
import Question, { Thumb } from "./Question";
import Squares from "./Squares";
import { shuffleArray } from "@/lib/utils";
import type { QuizItem } from "@/types";

const ASKED: Record<QuizItem["type"], string> = {
  "term-to-french": "Que veut dire ce mot ?",
  "french-to-term": "Comment s’écrit ce mot ?",
  "audio-to-term": "Quel mot entends-tu ?",
  "reading-to-term": "Quel mot se lit ainsi ?",
};

export default function QuizQuestion({ question, onAnswer }: { question: QuizItem; onAnswer: (correct: boolean) => void }) {
  const contentLang = useContentLang();
  // Every type but term-to-french answers with a term of the language learned.
  const optionLang = question.type === "term-to-french" ? undefined : contentLang;
  const [selected, setSelected] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const answered = selected !== null;
  const isCorrect = selected === question.correctAnswer;

  // Left before the verdict (another tab of the lesson), the question comes back
  // unanswered: a verdict still in flight counted it twice and ran past the end.
  const verdict = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(verdict.current), []);

  const shuffledOptions = useMemo(() => shuffleArray(question.options), [question.options]);

  function handleSelect(option: string) {
    setSelected(option);
    // A right answer moves on by itself; a wrong one waits for the learner to
    // have read the correction.
    if (option === question.correctAnswer) verdict.current = setTimeout(() => onAnswer(true), 1200);
  }

  return (
    <Question
      title={ASKED[question.type]}
      answer={
        <>
          <p role="status" className="sr-only">
            {answered && (isCorrect ? "Bonne réponse" : `Mauvaise réponse. La bonne réponse était : ${question.correctAnswer}`)}
          </p>
          <Choices>
            {shuffledOptions.map((option, i) => (
              <Choice
                key={option}
                digit={i + 1}
                lang={optionLang}
                disabled={answered}
                state={!answered ? "idle" : option === question.correctAnswer ? "right" : option === selected ? "wrong" : "rest"}
                onClick={() => handleSelect(option)}
              >
                {option}
              </Choice>
            ))}
          </Choices>
          {answered && !isCorrect && (
            <Thumb>
              <button
                type="button"
                autoFocus
                disabled={leaving}
                onClick={() => {
                  // Once only: the next question takes a moment to arrive.
                  setLeaving(true);
                  onAnswer(false);
                }}
                className="btn-primary max-md:w-full"
              >
                Suivant
              </button>
            </Thumb>
          )}
        </>
      }
    >
      {question.type === "audio-to-term" ? (
        <AudioButton text={question.question} size="lg" />
      ) : question.type === "term-to-french" ? (
        <Squares text={question.question} lang={contentLang} size="8rem" />
      ) : (
        <p className="text-2xl leading-tight font-bold wrap-break-word md:text-3xl">{question.question}</p>
      )}
    </Question>
  );
}
