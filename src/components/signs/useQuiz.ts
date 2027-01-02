"use client";

import { useState } from "react";
import type { SignAnswer } from "@/lib/mastery";
import { stampDay } from "@/lib/storage";
import { newQuiz, type Quiz, type QuizItem } from "./quiz";

/** A sitting of one quiz: its questions, and where it stands. */
export function useQuiz(onAnswer: (answer: SignAnswer) => void) {
  const [quiz, setQuiz] = useState<Quiz>(() => newQuiz([]));
  const [stamped, setStamped] = useState(false);
  const [over, setOver] = useState(false);
  return {
    quiz,
    /** Its last answer stamped the day. */
    stamped,
    /** Handed in: the copy is on screen. */
    over,
    start(items: QuizItem[]) {
      setQuiz(newQuiz(items));
      setStamped(false);
      setOver(false);
    },
    change(next: Quiz, answered?: SignAnswer) {
      setQuiz(next);
      if (!answered) return;
      onAnswer(answered);
      if (next.answers.length === next.items.length) setStamped(stampDay());
    },
    handIn: () => setOver(true),
  };
}
