"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { resultsOf, type Quiz, type QuizItem } from "@/components/signs/quiz";
import { checkAchievements } from "@/lib/gamification";
import { dayKey, planDailySession, type DailyGoal, type DailyPlan } from "@/lib/kana";
import { KEYS, addStudyTime, getGamification, saveGamification, storageGet, storageSet, updateStreak } from "@/lib/storage";
import { useClientState, useStoredState } from "@/lib/use-client-state";
import { shuffleArray } from "@/lib/utils";
import type { KanaDaily, KanaDay, KanaLesson, KanaProgress, KanaWord } from "@/types/kana";
import { buildLessonQuiz, drawTargets, questionsFor, seenIds, signsOf, wordsWith, type DrillMode, type KanaCourse } from "./kana-ui";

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
  | { kind: "discover"; lesson: KanaLesson; index: number }
  | { kind: "learn"; lesson: KanaLesson; quiz: Quiz }
  | { kind: "read"; words: KanaWord[] };

export interface Session {
  /** Frozen when the session starts. */
  plan: DailyPlan;
  bonus: boolean;
  /** Each is filled in as it begins, from the progress as it is then. */
  steps: Step[];
  /** Past the last step, the session is over. */
  at: number;
}

export const isOver = (session: Session) => session.at >= session.steps.length;

export const sessionResults = (session: Session) => session.steps.flatMap((step) => ("quiz" in step ? resultsOf(step.quiz) : []));

const BLANK: Quiz = { items: [], marks: [] };

/** Called from event handlers only; a module function keeps the render pure. */
const clock = () => Date.now();

/**
 * The daily session: 15 or 30 minutes that take the learner through the
 * syllabary one day at a time. Due reviews first, then the next lessons in
 * order, questions on every sign met until the goal is filled, and a few words
 * to read. It stays in memory while the learner looks at another tab of the page.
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
  onAnswer: (id: string, correct: boolean) => void;
}) {
  const { kana, lessons } = course;
  const [daily, setDaily] = useStoredState(readDaily, EMPTY_DAILY);
  // As of hydration: the overview is a snapshot, taken again when a session
  // starts and when it ends.
  const [now, setNow] = useClientState(clock, 0);
  const [session, setSession] = useState<Session | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const savedSeconds = useRef(0);
  const running = onStage && session !== null && !isOver(session);

  const save = useCallback(
    (update: (stored: KanaDaily) => KanaDaily) => {
      // From the store: another tab may have written since.
      const next = update(readDaily());
      storageSet(KEYS.kanaDaily, next);
      setDaily(next);
    },
    [setDaily]
  );

  const updateToday = useCallback(
    (update: (day: KanaDay) => KanaDay) => {
      const today = dayKey(clock());
      save((stored) => ({ ...stored, days: { ...stored.days, [today]: update(stored.days[today] ?? EMPTY_DAY) } }));
    },
    [save]
  );

  // A page left open over lunch is not practice.
  useEffect(() => {
    if (!running) return;
    const tick = setInterval(() => {
      if (document.visibilityState === "visible") setElapsed((seconds) => seconds + 1);
    }, 1000);
    return () => clearInterval(tick);
  }, [running]);

  // Every half minute, so that leaving halfway still counts.
  useEffect(() => {
    const more = elapsed - savedSeconds.current;
    if (!running || more < 30) return;
    savedSeconds.current = elapsed;
    updateToday((day) => ({ ...day, seconds: day.seconds + more }));
  }, [running, elapsed, updateToday]);

  const plan = useMemo(
    () => planDailySession(lessons, kana, progress, now, daily.minutes),
    [lessons, kana, progress, now, daily.minutes]
  );

  function start(bonus: boolean) {
    const at = clock();
    const frozen = planDailySession(lessons, kana, progress, at, daily.minutes);
    const steps: Step[] = bonus
      ? [{ kind: "practice", quiz: BLANK }]
      : [
          { kind: "review", quiz: BLANK },
          ...frozen.newLessons.flatMap((lesson): Step[] => [
            { kind: "discover", lesson, index: 0 },
            { kind: "learn", lesson, quiz: BLANK },
          ]),
          { kind: "practice", quiz: BLANK },
          { kind: "read", words: [] },
        ];
    setNow(at);
    setElapsed(0);
    savedSeconds.current = 0;
    enter({ plan: frozen, bonus, steps, at: 0 });
  }

  /** Begins the step at `session.at`, or the next one with something in it. */
  function enter(session: Session) {
    const step = session.steps[session.at];
    if (!step) return finish(session);
    const filled = fill(step, session);
    if (("quiz" in filled && filled.quiz.items.length === 0) || (filled.kind === "read" && filled.words.length === 0)) {
      return enter({ ...session, steps: session.steps.filter((other) => other !== step) });
    }
    setSession({ ...session, steps: session.steps.map((other) => (other === step ? filled : other)) });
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
        return { ...step, quiz: { items: questionsFor(plan.review, REVIEW_MODES, course, met, Math.random), marks: [] } };
      case "learn":
        return { ...step, quiz: { items: buildLessonQuiz(step.lesson, course, progress, Math.random), marks: [] } };
      case "practice": {
        const targets = drawTargets(met.pool, progress, bonus ? BONUS_QUESTIONS : plan.practice, Math.random);
        return { ...step, quiz: { items: questionsFor(targets, PRACTICE_MODES, course, met, Math.random), marks: [] } };
      }
      case "read": {
        // First the words the learner can read now and could not yesterday.
        const { fresh, rest } = wordsWith(course, known, today);
        return { ...step, words: [...shuffleArray(fresh), ...shuffleArray(rest)].slice(0, WORDS_TO_READ) };
      }
    }
  }

  function finish(session: Session) {
    const more = Math.max(0, elapsed - savedSeconds.current);
    savedSeconds.current = elapsed;
    updateToday((day) => ({ ...day, seconds: day.seconds + more, done: day.done || !session.bonus }));
    // Study like any other: it counts for the app's streak and study time.
    if (!session.bonus) {
      updateStreak();
      const game = getGamification();
      const earned = checkAchievements(game);
      if (earned.length > 0) saveGamification({ ...game, achievements: [...game.achievements, ...earned] });
    }
    addStudyTime(Math.max(1, Math.round(elapsed / 60)));
    setSession({ ...session, at: session.steps.length });
    setNow(clock());
  }

  /** The step under way, changed. */
  function change(update: (step: Step) => Step) {
    setSession((session) => session && { ...session, steps: session.steps.map((step, i) => (i === session.at ? update(step) : step)) });
  }

  return {
    daily,
    now,
    plan,
    session,
    elapsed,
    start,
    next: () => session && enter({ ...session, at: session.at + 1 }),
    showSign: (index: number) => change((step) => (step.kind === "discover" ? { ...step, index } : step)),
    mark(item: QuizItem, correct: boolean) {
      const isNew = !progress[item.id]?.seen;
      onAnswer(item.id, correct);
      updateToday((day) => ({ ...day, answers: day.answers + 1, learned: day.learned + (isNew ? 1 : 0) }));
      change((step) => ("quiz" in step ? { ...step, quiz: { ...step.quiz, marks: [...step.quiz.marks, correct] } } : step));
    },
    setGoal: (minutes: DailyGoal) => save((stored) => ({ ...stored, minutes })),
  };
}
