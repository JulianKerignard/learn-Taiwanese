"use client";

import { useState } from "react";
import { stampDay } from "@/lib/storage";
import { newQuiz, type Quiz, type QuizItem, type QuizResult } from "./quiz";

/** A sitting of one quiz: its questions, and where it stands. */
export function useQuiz(onAnswer: (id: string, correct: boolean) => void) {
  const [quiz, setQuiz] = useState<Quiz>(() => newQuiz([]));
  const [stamped, setStamped] = useState(false);
  return {
    quiz,
    /** Its last answer stamped the day. */
    stamped,
    start(items: QuizItem[]) {
      setQuiz(newQuiz(items));
      setStamped(false);
    },
    change(next: Quiz, answered?: QuizResult) {
      setQuiz(next);
      if (!answered) return;
      onAnswer(answered.id, answered.correct);
      if (next.answers.length === next.items.length) setStamped(stampDay());
    },
  };
}
