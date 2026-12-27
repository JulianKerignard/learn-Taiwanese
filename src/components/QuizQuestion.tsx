"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { Check, X } from "lucide-react";
import AudioButton from "./AudioButton";
import { cn } from "@/lib/cn";
import { shuffleArray } from "@/lib/utils";
import type { QuizItem } from "@/types";
import { useContentLang } from "./ContentLanguage";

interface QuizQuestionProps {
  question: QuizItem;
  onAnswer: (correct: boolean) => void;
}

export default function QuizQuestion({ question, onAnswer }: QuizQuestionProps) {
  const contentLang = useContentLang();
  // Every type but term-to-french answers with a term of the language learned.
  const optionLang = question.type === "term-to-french" ? undefined : contentLang;
  const [selected, setSelected] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const isCorrect = selected === question.correctAnswer;

  // Left before the verdict (another tab of the lesson), the question comes back
  // unanswered: a verdict still in flight counted it twice and ran past the end.
  const verdict = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(verdict.current), []);

  const shuffledOptions = useMemo(
    () => shuffleArray(question.options),
    [question.options]
  );

  function handleSelect(option: string) {
    if (answered) return;
    setSelected(option);
    setAnswered(true);
    // A right answer moves on by itself; a wrong one waits for the learner to
    // have read the correction.
    if (option === question.correctAnswer) verdict.current = setTimeout(() => onAnswer(true), 1200);
  }

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Screen-reader-only verdict */}
      <div role="status" aria-live="polite" className="sr-only">
        {answered
          ? isCorrect
            ? "Bonne réponse"
            : `Mauvaise réponse. La bonne réponse était : ${question.correctAnswer}`
          : ""}
      </div>

      {/* Question */}
      <div className="flex items-center gap-2">
        {question.type === "audio-to-term" ? (
          <AudioButton text={question.question} size="lg" />
        ) : (
          <h3
            className="chinese text-center text-3xl font-medium"
            lang={question.type === "french-to-term" ? undefined : contentLang}
          >
            {question.question}
          </h3>
        )}
      </div>

      <p className="text-sm text-stone-500">
        {question.type === "term-to-french" && "Quelle est la traduction ?"}
        {question.type === "french-to-term" && "Quel est le caractère ?"}
        {question.type === "audio-to-term" && "Quel caractère entendez-vous ?"}
        {question.type === "reading-to-term" && "Quel caractère correspond ?"}
      </p>

      {/* Options */}
      <div className="grid w-full max-w-md grid-cols-2 gap-3">
        {shuffledOptions.map((option) => {
          const isThis = selected === option;
          const isRight = option === question.correctAnswer;

          return (
            <button
              key={option}
              onClick={() => handleSelect(option)}
              disabled={answered}
              className={cn(
                "min-w-0 wrap-break-word rounded-xl border-2 px-2 py-4 text-center font-medium transition-all hyphens-auto sm:px-4 sm:text-lg",
                !answered && "border-stone-200 hover:border-primary hover:bg-primary/5",
                answered && isRight && "border-success bg-success/10 text-success-ink",
                answered && isThis && !isRight && "border-danger bg-danger/10 text-red-800",
                answered && !isThis && !isRight && "border-stone-100 bg-stone-50 text-stone-400"
              )}
            >
              <span
                className={cn(optionLang && "chinese text-xl sm:text-2xl")}
                lang={optionLang}
              >
                {option}
              </span>
              {answered && isThis && (
                <span className="ml-2">
                  {isRight ? <Check className="inline h-5 w-5" /> : <X className="inline h-5 w-5" />}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {answered && !isCorrect && (
        <button
          type="button"
          autoFocus
          disabled={leaving}
          onClick={() => {
            // Once only: the next question takes a moment to arrive.
            setLeaving(true);
            onAnswer(false);
          }}
          className="btn-primary"
        >
          Suivant
        </button>
      )}
    </div>
  );
}
