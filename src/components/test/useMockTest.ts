"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import type { MockTest } from "@/types/test";
import { stampDay } from "@/lib/storage";
import {
  COPY_VIEW,
  getTestCopy,
  getTestDraft,
  saveTestCopy,
  saveTestDraft,
  saveTestResult,
  type TestCopy,
  type TestDraft,
} from "@/lib/test-storage";
import { useClientState } from "@/lib/use-client-state";
import { useHashView } from "@/lib/use-hash-view";
import { markCopy } from "./mark";

/** Called from event handlers and the timer only; module functions keep the render pure. */
const clock = () => Date.now();
const drawSeed = () => Math.floor(Math.random() * 2 ** 32);

/** An attempt at a mock test: the answers, the clock, the draft, the copy handed in. */
export function useMockTest(test: MockTest) {
  /** The corrected copy is in the address: a refresh keeps it, Back leaves it for the cover. */
  const [view, showView] = useHashView();
  const [testing, setTesting] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Map<string, string>>(new Map());
  const [timeRemaining, setTimeRemaining] = useState(test.timeLimitMinutes * 60);
  /** What the options of this attempt are shuffled with. */
  const [seed, setSeed] = useState(0);
  /** The attempt left unfinished on an earlier visit, offered on the cover. */
  const [draft, setDraft] = useClientState<TestDraft | null>(() => getTestDraft(test.id), null, test.id);
  /** The last copy handed in, on this visit or an earlier one. */
  const [copy, setCopy] = useClientState<TestCopy | null>(() => getTestCopy(test.id), null, test.id);
  /** The copy just handed in is the first sitting of the day. */
  const [stamped, setStamped] = useState(false);
  /** The answer sheet, in place of the question: what is left to answer, and the way to hand in. */
  const [sheetOpen, setSheetOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  // Wall clock, not ticks: a background tab only ticks once a minute.
  const startedAt = useRef(0);
  // The countdown submits from an interval set up when the test started, so it
  // reads the answers through a ref, synced after each commit rather than mid-render.
  const answersRef = useRef(answers);
  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  const questions = test.sections.flatMap((section) => section.exercises);
  const phase = testing ? "testing" : view === COPY_VIEW && copy ? "copy" : "cover";

  const handleSubmit = useCallback(() => {
    // The timer lives exactly as long as the attempt: without it, already submitted.
    if (!timerRef.current) return;
    clearInterval(timerRef.current);
    timerRef.current = null;

    const limit = test.timeLimitMinutes * 60;
    const handedIn: TestCopy = {
      answers: [...answersRef.current],
      timeUsedSeconds: Math.min(limit, Math.round((clock() - startedAt.current) / 1000)),
      date: new Date(clock()).toISOString(),
    };
    saveTestResult({
      testId: test.id,
      date: handedIn.date,
      timeUsedSeconds: handedIn.timeUsedSeconds,
      ...markCopy(test, answersRef.current),
    });
    saveTestCopy(test.id, handedIn);
    setCopy(handedIn);
    setDraft(null);
    setStamped(handedIn.answers.length > 0 && stampDay());
    setSheetOpen(false);
    setTesting(false);
    showView(COPY_VIEW);
  }, [test, setCopy, setDraft, showView]);

  function startTest(from: TestDraft | null = null) {
    const limit = test.timeLimitMinutes * 60;
    const available = from?.timeRemaining ?? limit;
    // The test may have been corrected since: an answer it no longer offers is asked again.
    const given = from?.answers.filter(([id, option]) => questions.find((ex) => ex.id === id)?.options?.includes(option));
    setTesting(true);
    setSeed(from?.seed ?? drawSeed());
    setAnswers(new Map(given));
    setCurrentIndex(from ? Math.min(from.index, questions.length - 1) : 0);
    setTimeRemaining(available);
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

  // Kept as the test goes: Back, a refresh or a closed tab only pauses it. From
  // the first answer on: until then, the attempt paused before is still there.
  useEffect(() => {
    if (!testing || answers.size === 0 || timeRemaining === 0) return;
    saveTestDraft(test.id, { answers: [...answers], index: currentIndex, timeRemaining, seed });
  }, [testing, test.id, answers, currentIndex, timeRemaining, seed]);

  // Each phase starts at its top: the button that opens it sits at the bottom
  // of the previous one, and disappears with it. The copy sees to it itself.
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

  function openCopy() {
    setStamped(false);
    showView(COPY_VIEW);
  }

  return {
    phase,
    draft,
    copy,
    stamped,
    questions,
    currentIndex,
    answers,
    seed,
    timeRemaining,
    sheetOpen,
    /** Goes on the content of the cover and of the paper, focused when they open. */
    rootRef,
    startTest,
    answer,
    goTo,
    openSheet,
    handleSubmit,
    openCopy,
    closeCopy: () => showView(null),
  };
}

/** What each phase shows and does. The ref travels alone: a view that got both could read it while rendering. */
export type Attempt = Omit<ReturnType<typeof useMockTest>, "rootRef">;
