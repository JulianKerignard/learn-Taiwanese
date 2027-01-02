"use client";

import { useEffect, useEffectEvent, useMemo, useRef } from "react";
import { newQuiz, resultsOf, type Quiz } from "@/components/signs/quiz";
import { checkAchievements } from "@/lib/gamification";
import { dayKey, pausedSession, planDailySession, type DailyGoal, type DailyPlan } from "@/lib/kana";
import { isMet, type SignAnswer } from "@/lib/mastery";
import { KEYS, addStudyTime, getGamification, saveGamification, stampDay, storageGet, storageKey, storageSet } from "@/lib/storage";
import { useClientState, useStoredState } from "@/lib/use-client-state";
import { shuffleArray } from "@/lib/utils";
import type { KanaDaily, KanaDay, KanaLesson, KanaProgress, KanaWord } from "@/types/kana";
import {
  buildLessonQuiz,
  drawTargets,
  questionsFor,
  redoQuestions,
  seenIds,
  signsOf,
  wordsWith,
  type DrillMode,
  type KanaCourse,
} from "./kana-ui";

/** Asked once the day's session is done and the learner wants more. */
export const BONUS_QUESTIONS = 30;
const WORDS_TO_READ = 6;
const REVIEW_MODES: DrillMode[] = ["kana-romaji", "romaji-kana", "listen"];
const PRACTICE_MODES: DrillMode[] = [...REVIEW_MODES, "type"];

const EMPTY_DAILY: KanaDaily = { minutes: 15, days: {} };
const EMPTY_DAY: KanaDay = { seconds: 0, answers: 0, learned: 0, done: false };

const readDaily = (): KanaDaily => {
  const stored = storageGet<Partial<KanaDaily>>(KEYS.kanaDaily, EMPTY_DAILY);
  return { minutes: stored.minutes === 30 ? 30 : 15, days: stored.days ?? {} };
};

export type Step =
  | { kind: "review" | "practice"; quiz: Quiz }
  /** Signs missed in a session, asked again after it. */
  | { kind: "redo"; ids: string[]; quiz: Quiz }
  /** `index`: the sign on screen. */
  | { kind: "discover"; lesson: KanaLesson; index: number }
  | { kind: "learn"; lesson: KanaLesson; quiz: Quiz }
  /** `index`: the word on screen. */
  | { kind: "read"; words: KanaWord[]; index: number };

/** Plain data: it is stored as it stands. */
export interface Session {
  /** The local day it was last worked on. */
  day: string;
  /** Frozen when the session starts. */
  plan: DailyPlan;
  /** After the session of the day. */
  bonus: boolean;
  /** Each is filled in as it begins, from the progress as it is then. */
  steps: Step[];
  /** Past the last step, the session is over. */
  at: number;
  /** With the session on screen. */
  seconds: number;
  /** Its end stamped the day. */
  stamped: boolean;
}

export const isOver = (session: Session) => session.at >= session.steps.length;

export const sessionResults = (session: Session) => session.steps.flatMap((step) => ("quiz" in step ? resultsOf(step.quiz) : []));

const BLANK = newQuiz([]);

/** Called from event handlers only; a module function keeps the render pure. */
const clock = () => Date.now();

const readSession = () => pausedSession(storageGet<Session | null>(KEYS.kanaSession, null), clock());

/** Straight to localStorage, like the drafts of the mock tests: written at every answer, it never schedules a sync. */
function storeSession(session: Session) {
  try {
    const key = storageKey(KEYS.kanaSession);
    if (isOver(session)) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(session));
  } catch {
    // localStorage full or unavailable: the session goes on, in memory only.
  }
}

/** The step under way, changed. */
const change = (session: Session, patch: { index: number } | { quiz: Quiz }): Session => ({
  ...session,
  steps: session.steps.map((step, i) => (i === session.at ? ({ ...step, ...patch } as Step) : step)),
});

/**
 * The daily session: 15 or 30 minutes that take the learner through the
 * syllabary one day at a time. Due reviews first, then the next lessons in
 * order, questions on every sign met until the goal is filled, and a few words
 * to read. Left halfway, it is found again as it was until the end of the day.
 */
export function useDailySession({
  course,
  progress,
  onStage,
  onAnswer,
}: {
  course: KanaCourse;
  progress: KanaProgress;
  /** The session is on screen: its clock runs. */
  onStage: boolean;
  onAnswer: (answer: SignAnswer) => void;
}) {
  const { kana, lessons } = course;
  const [daily, setDaily] = useStoredState(readDaily, EMPTY_DAILY);
  // As of hydration: the overview is a snapshot, taken again when a session
  // starts and when it ends.
  const [now, setNow] = useClientState(clock, 0);
  const [session, setSession] = useClientState<Session | null>(readSession, null);
  /** Seconds on screen that keep() has not counted yet. */
  const uncounted = useRef(0);
  const running = onStage && session !== null && !isOver(session);

  function saveDaily(next: KanaDaily) {
    storageSet(KEYS.kanaDaily, next);
    setDaily(next);
  }

  /** Every change of the session goes through here: on screen, on this device, and into the count of the day. */
  function keep(next: Session, count = (day: KanaDay) => day): Session {
    const today = dayKey(clock());
    const seconds = uncounted.current;
    uncounted.current = 0;
    const kept = { ...next, day: today, seconds: next.seconds + seconds };
    setSession(kept);
    storeSession(kept);
    // From the store: another tab may have written since.
    const stored = readDaily();
    const day = stored.days[today] ?? EMPTY_DAY;
    saveDaily({ ...stored, days: { ...stored.days, [today]: count({ ...day, seconds: day.seconds + seconds }) } });
    return kept;
  }

  const tick = useEffectEvent(() => {
    // A page left open over lunch is not practice.
    if (document.visibilityState !== "visible") return;
    uncounted.current += 1;
    // Leaving in the middle of a long step still counts.
    if (uncounted.current >= 30 && session) keep(session);
  });

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [running]);

  const plan = useMemo(
    () => planDailySession(lessons, kana, progress, now, daily.minutes),
    [lessons, kana, progress, now, daily.minutes]
  );

  /** The session of the day, or once it is done, more questions: on every sign met, or only on `ids`. */
  function start(bonus: boolean, ids?: string[]) {
    const at = clock();
    const frozen = planDailySession(lessons, kana, progress, at, daily.minutes);
    const steps: Step[] =
      ids ? [{ kind: "redo", ids, quiz: BLANK }]
      : bonus ? [{ kind: "practice", quiz: BLANK }]
      : [
          { kind: "review", quiz: BLANK },
          ...frozen.newLessons.flatMap((lesson): Step[] => [
            { kind: "discover", lesson, index: 0 },
            { kind: "learn", lesson, quiz: BLANK },
          ]),
          { kind: "practice", quiz: BLANK },
          { kind: "read", words: [], index: 0 },
        ];
    setNow(at);
    uncounted.current = 0;
    enter({ day: dayKey(at), plan: frozen, bonus, steps, at: 0, seconds: 0, stamped: false });
  }

  /** Begins the step at `session.at`, or the next one with something in it. */
  function enter(session: Session) {
    const step = session.steps[session.at];
    if (!step) return finish(session);
    const filled = fill(step, session);
    if (("quiz" in filled && filled.quiz.items.length === 0) || (filled.kind === "read" && filled.words.length === 0)) {
      return enter({ ...session, steps: session.steps.filter((other) => other !== step) });
    }
    keep({ ...session, steps: session.steps.map((other) => (other === step ? filled : other)) });
  }

  function fill(step: Step, { plan, bonus }: Session): Step {
    const seen = seenIds(progress);
    const today = new Set(plan.newLessons.flatMap((lesson) => lesson.kana));
    const known = new Set([...seen, ...(bonus ? [] : today)]);
    const met = { pool: signsOf(kana, known), known };
    switch (step.kind) {
      case "discover":
        return step;
      case "review":
        return { ...step, quiz: newQuiz(questionsFor(plan.review, REVIEW_MODES, course, met, Math.random)) };
      case "learn":
        return { ...step, quiz: newQuiz(buildLessonQuiz(step.lesson, course, progress, Math.random)) };
      case "redo":
        return { ...step, quiz: newQuiz(redoQuestions(step.ids, course, progress, Math.random)) };
      case "practice": {
        const targets = drawTargets(met.pool, progress, bonus ? BONUS_QUESTIONS : plan.practice, Math.random);
        return { ...step, quiz: newQuiz(questionsFor(targets, PRACTICE_MODES, course, met, Math.random)) };
      }
      case "read": {
        // First the words the learner can read now and could not yesterday.
        const { fresh, rest } = wordsWith(course, known, today);
        return { ...step, words: [...shuffleArray(fresh), ...shuffleArray(rest)].slice(0, WORDS_TO_READ) };
      }
    }
  }

  function finish(session: Session) {
    const over = { ...session, at: session.steps.length, stamped: stampDay() };
    const { seconds } = keep(over, (day) => ({ ...day, done: day.done || !session.bonus }));
    // Study like any other: it counts for the app's badges and study time.
    if (!session.bonus) {
      const game = getGamification();
      const earned = checkAchievements(game);
      if (earned.length > 0) saveGamification({ ...game, achievements: [...game.achievements, ...earned] });
    }
    addStudyTime(Math.max(1, Math.round(seconds / 60)));
    setNow(clock());
  }

  return {
    daily,
    now,
    plan,
    session,
    start,
    next: () => session && enter({ ...session, at: session.at + 1 }),
    /** The sign or the word on screen, in the step under way. */
    show: (index: number) => session && keep(change(session, { index })),
    answer(quiz: Quiz, answered?: SignAnswer) {
      if (!session) return;
      const isNew = answered && !isMet(progress[answered.id]);
      if (answered) onAnswer(answered);
      keep(change(session, { quiz }), (day) =>
        answered ? { ...day, answers: day.answers + 1, learned: day.learned + (isNew ? 1 : 0) } : day
      );
    },
    setGoal: (minutes: DailyGoal) => saveDaily({ ...readDaily(), minutes }),
  };
}
