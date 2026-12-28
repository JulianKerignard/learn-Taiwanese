"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import type { MockTest, TestSectionResult, TestResult } from "@/types/test";
import { getTestDraft, saveTestDraft, saveTestResult, type TestDraft } from "@/lib/test-storage";
import { shuffleArray } from "@/lib/utils";
import { useClientState } from "@/lib/use-client-state";

/** Called from event handlers and the timer only; a module function keeps the render pure. */
const clock = () => Date.now();

/** The right answers it takes to pass: the percentage is rounded before it is compared. */
export function passingCount({ totalQuestions, passingScore }: Pick<MockTest, "totalQuestions" | "passingScore">): number {
  const target = Math.round(passingScore * 100);
  let count = 0;
  while (Math.round((count / totalQuestions) * 100) < target) count += 1;
  return count;
}

/** An attempt at a mock test: the answers, the clock, the draft, the mark. */
export function useMockTest(test: MockTest) {
  const [phase, setPhase] = useState<"intro" | "testing" | "results">("intro");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Map<string, string>>(new Map());
  const [timeRemaining, setTimeRemaining] = useState(test.timeLimitMinutes * 60);
  const [result, setResult] = useState<TestResult | null>(null);
  /** The attempt left unfinished on an earlier visit, offered on the intro. */
  const [draft, setDraft] = useClientState<TestDraft | null>(() => getTestDraft(test.id), null, test.id);
  /** The answer sheet, in place of the question: what is left to answer, and the way to hand in. */
  const [sheetOpen, setSheetOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  // Wall clock, not ticks: a background tab only ticks once a minute.
  const startedAt = useRef(0);
  /** Options as shown. The tests list the right answer first: in that order, always clicking there scored 100 %. */
  const [shownOptions, setShownOptions] = useState<Map<string, string[]>>(new Map());
  // The countdown submits from an interval set up when the test started, so it
  // reads the answers through a ref, synced after each commit rather than mid-render.
  const answersRef = useRef(answers);
  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  const questions = test.sections.flatMap((section) => section.exercises);

  const handleSubmit = useCallback(() => {
    // The timer lives exactly as long as the attempt: without it, already submitted.
    if (!timerRef.current) return;
    clearInterval(timerRef.current);
    timerRef.current = null;

    const currentAnswers = answersRef.current;
    const totalTime = test.timeLimitMinutes * 60;
    const timeUsed = Math.min(totalTime, Math.round((clock() - startedAt.current) / 1000));

    const sectionResults: TestSectionResult[] = test.sections.map((section) => {
      const correct = section.exercises.filter(
        (ex) => currentAnswers.get(ex.id) === ex.correctAnswer
      ).length;
      return {
        sectionId: section.id,
        sectionTitle: section.title,
        correct,
        total: section.exercises.length,
        percentage: section.exercises.length > 0
          ? Math.round((correct / section.exercises.length) * 100)
          : 0,
      };
    });

    const totalCorrect = sectionResults.reduce((sum, s) => sum + s.correct, 0);
    const percentage = Math.round((totalCorrect / test.totalQuestions) * 100);

    const testResult: TestResult = {
      testId: test.id,
      date: new Date().toISOString(),
      totalCorrect,
      totalQuestions: test.totalQuestions,
      percentage,
      passed: percentage >= Math.round(test.passingScore * 100),
      timeUsedSeconds: timeUsed,
      sectionResults,
    };

    saveTestResult(testResult);
    saveTestDraft(test.id, null);
    setResult(testResult);
    setPhase("results");
  }, [test]);

  function startTest(from: TestDraft | null = null) {
    const limit = test.timeLimitMinutes * 60;
    const available = from?.timeRemaining ?? limit;
    setPhase("testing");
    setAnswers(new Map(from?.answers));
    setCurrentIndex(from ? Math.min(from.index, questions.length - 1) : 0);
    setTimeRemaining(available);
    setShownOptions(new Map(questions.map((ex) => [ex.id, shuffleArray(ex.options ?? [])])));
    // A resumed test started that long ago: the pause does not count.
    startedAt.current = clock() - (limit - available) * 1000;
    timerRef.current = setInterval(() => {
      const left = Math.max(0, limit - Math.floor((clock() - startedAt.current) / 1000));
      setTimeRemaining(left);
      if (left === 0) handleSubmit();
    }, 1000);
  }

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Kept as the test goes: Back, a refresh or a closed tab only pauses it.
  useEffect(() => {
    if (phase !== "testing" || timeRemaining === 0) return;
    saveTestDraft(test.id, { answers: [...answers], index: currentIndex, timeRemaining });
  }, [phase, test.id, answers, currentIndex, timeRemaining]);

  // Each phase starts at its top: the button that opens it sits at the bottom
  // of the previous one, and disappears with it.
  const shownPhase = useRef(phase);
  useEffect(() => {
    if (shownPhase.current === phase) return;
    shownPhase.current = phase;
    window.scrollTo(0, 0);
    rootRef.current?.focus({ preventScroll: true });
  }, [phase]);

  function goTo(index: number) {
    setSheetOpen(false);
    setCurrentIndex(index);
    window.scrollTo(0, 0);
  }

  function openSheet() {
    setSheetOpen(true);
    window.scrollTo(0, 0);
  }

  function answer(option: string) {
    setAnswers(new Map(answers).set(questions[currentIndex].id, option));
  }

  function resetTest() {
    setDraft(null);
    setSheetOpen(false);
    setPhase("intro");
    setCurrentIndex(0);
    setAnswers(new Map());
    setTimeRemaining(test.timeLimitMinutes * 60);
    setResult(null);
  }

  return {
    phase,
    draft,
    questions,
    currentIndex,
    answers,
    shownOptions,
    timeRemaining,
    sheetOpen,
    result,
    /** Goes on the content of each phase, focused when it opens. */
    rootRef,
    startTest,
    answer,
    goTo,
    openSheet,
    handleSubmit,
    resetTest,
  };
}

/** What each phase shows and does. The ref travels alone: a view that got both could read it while rendering. */
export type Attempt = Omit<ReturnType<typeof useMockTest>, "rootRef">;
