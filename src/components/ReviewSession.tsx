"use client";

import { useState, useCallback, useEffect, useMemo, useRef } from "react";
import {
  CheckCircle2,
  RotateCcw,
  Sparkles,
  BookOpen,
  Trophy,
  Flame,
  Zap,
} from "lucide-react";
import Link from "next/link";
import Flashcard from "./Flashcard";
import { isNewCard } from "@/lib/cards";
import { composeSession, gradeCard } from "@/lib/fsrs";
import { calculateXP, checkAchievements, getLevelFromTotalXP, getStreakMultiplier, recordXpEvent } from "@/lib/gamification";
import {
  getCards,
  upsertCard,
  saveProgress,
  updateStreak,
  getGamification,
  saveGamification,
} from "@/lib/storage";
import { localDayKey, shuffleArray } from "@/lib/utils";
import { prefetchSpeech } from "@/lib/tts";
import { LANGUAGES, langHref, type LanguageSegment } from "@/lib/language";
import { readSettings, usesFurigana } from "@/lib/display";
import { useClientState } from "@/lib/use-client-state";
import type { SM2Card, SM2Grade, ReviewMode, SessionResult, Achievement } from "@/types";

const REVIEW_MODES: ReviewMode[] = ["recognize", "recall", "listening", "writing"];

function pickMode(index: number): ReviewMode {
  return REVIEW_MODES[index % REVIEW_MODES.length];
}

/**
 * Three other cards, none reading like the current one or like each other: the
 * same word lives in a unit and in a lesson, and two words share a translation.
 * Its twin among the options was marked wrong.
 */
function shuffleForDistractors(cards: SM2Card[], current: SM2Card): SM2Card[] {
  const picked = [current];
  for (const card of shuffleArray(cards)) {
    if (picked.length > 3) break;
    if (picked.every((p) => p.front !== card.front && p.back !== card.back)) picked.push(card);
  }
  return picked.slice(1);
}

interface ReviewSessionProps {
  lang: LanguageSegment;
  cardFilter?: (cards: SM2Card[]) => SM2Card[];
}

interface Sitting {
  /** Every card the filter admits: the distractor pool. */
  allCards: SM2Card[];
  queue: SM2Card[];
  startTime: number;
  /** When the next card comes back, for the reader who has nothing due. */
  nextDue: string;
  /** New cards held back by the daily quota. */
  waiting: number;
}

const NO_SITTING: Sitting = { allCards: [], queue: [], startTime: 0, nextDue: "", waiting: 0 };

/** "aujourd'hui à 14:05", "demain", "vendredi 3 mars" — tomorrow for new cards held back by the daily quota. */
function nextDueLabel(cards: SM2Card[]): string {
  const graded = cards.filter((c) => !isNewCard(c));
  const next = new Date(Math.min(...graded.map((c) => new Date(c.nextReview).getTime())));
  // A card just learnt comes back within minutes.
  if (localDayKey(next) === localDayKey(new Date())) {
    return `aujourd'hui à ${next.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`;
  }
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(23, 59, 59);
  if (graded.length < cards.length || !(next > tomorrow)) return "demain";
  return next.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
}

function composeSitting(cardFilter: ReviewSessionProps["cardFilter"]): Sitting {
  const allStoredCards = getCards();
  const pool = cardFilter ? cardFilter(allStoredCards) : allStoredCards;
  return {
    allCards: pool,
    queue: composeSession(pool, readSettings().dailyNewCards, allStoredCards),
    startTime: Date.now(),
    nextDue: nextDueLabel(pool),
    waiting: pool.filter(isNewCard).length,
  };
}

export default function ReviewSession({ lang, cardFilter }: ReviewSessionProps) {
  // Composed once, from localStorage, when the client takes over.
  const [{ allCards, queue, startTime, nextDue, waiting }, , loaded] = useClientState(
    () => composeSitting(cardFilter),
    NO_SITTING
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [sessionDone, setSessionDone] = useState(false);
  const [sessionResult, setSessionResult] = useState<SessionResult | null>(null);

  // Track accuracy per mode
  const [modeAccuracy, setModeAccuracy] = useState<Record<ReviewMode, { correct: number; total: number }>>({
    recognize: { correct: 0, total: 0 },
    recall: { correct: 0, total: 0 },
    listening: { correct: 0, total: 0 },
    writing: { correct: 0, total: 0 },
  });

  const [sessionXP, setSessionXP] = useState(0);
  const [reviewed, setReviewed] = useState(0);
  const [newLearned, setNewLearned] = useState(0);
  const [allGradesGood, setAllGradesGood] = useState(true);
  const [newAchievements, setNewAchievements] = useState<Achievement[]>([]);

  const handleGrade = useCallback(
    (grade: SM2Grade) => {
      const card = queue[currentIndex];
      if (!card) return;

      const mode = pickMode(currentIndex);

      // Grade the card via FSRS
      const updated = gradeCard(card, grade);
      upsertCard(updated);

      // Update streak
      const progress = updateStreak();
      progress.todayReviewedCards += 1;
      if (card.repetitions === 0) {
        progress.todayNewCards += 1;
      }
      progress.termsLearned = Math.max(
        progress.termsLearned,
        getCards().filter((c) => c.repetitions > 0).length
      );
      saveProgress(progress);

      // Calculate XP
      const xpEvent = calculateXP(grade, mode, progress.currentStreak);
      const gamData = getGamification();
      gamData.totalReviews += 1;
      gamData.totalTermsLearned = progress.termsLearned;
      gamData.currentStreak = progress.currentStreak;
      recordXpEvent(gamData, xpEvent);

      // Track grade quality
      const isGoodOrEasy = grade >= 3;
      if (!isGoodOrEasy) {
        setAllGradesGood(false);
      }

      // Update mode accuracy
      setModeAccuracy((prev) => ({
        ...prev,
        [mode]: {
          correct: prev[mode].correct + (isGoodOrEasy ? 1 : 0),
          total: prev[mode].total + 1,
        },
      }));

      setSessionXP((prev) => prev + xpEvent.total);
      setReviewed((prev) => prev + 1);
      if (card.repetitions === 0) {
        setNewLearned((prev) => prev + 1);
      }

      // Check achievements
      // A session is perfect once it is over, not after its first right answer.
      const isLast = currentIndex + 1 >= queue.length;
      gamData.lastSessionPerfect = isLast && allGradesGood && isGoodOrEasy;
      const earned = checkAchievements(gamData);
      if (earned.length > 0) {
        gamData.achievements.push(...earned);
        setNewAchievements((prev) => [...prev, ...earned]);
      }

      // Update level in progress
      const levelInfo = getLevelFromTotalXP(gamData.totalXP);
      progress.level = levelInfo.level;
      saveProgress(progress);
      saveGamification(gamData);

      if (isLast) {
        const timeSpent = Math.round((Date.now() - startTime) / 1000);
        setSessionResult({
          totalCards: queue.length,
          reviewed: reviewed + 1,
          newLearned: newLearned + (card.repetitions === 0 ? 1 : 0),
          xpEarned: sessionXP + xpEvent.total,
          accuracy: {
            ...modeAccuracy,
            [mode]: {
              correct: modeAccuracy[mode].correct + (isGoodOrEasy ? 1 : 0),
              total: modeAccuracy[mode].total + 1,
            },
          },
          timeSpent,
          newAchievements,
        });
        setSessionDone(true);
      } else {
        setCurrentIndex((i) => i + 1);
      }
    },
    [queue, startTime, currentIndex, reviewed, newLearned, sessionXP, modeAccuracy, allGradesGood, newAchievements]
  );

  // Hooks must run before any conditional return: the early exits below change
  // between renders as `loaded` and `sessionDone` flip.
  const card = queue[currentIndex];
  // The listening mode speaks the card as it appears, and every revealed card
  // has a speaker: have this card and the next one ready.
  useEffect(() => {
    prefetchSpeech([queue[currentIndex]?.front, queue[currentIndex + 1]?.front].filter((t): t is string => !!t));
  }, [queue, currentIndex]);
  const distractors = useMemo(
    () => (card ? shuffleForDistractors(allCards.length > 0 ? allCards : queue, card) : []),
    [allCards, queue, card]
  );

  // The grade buttons leave with their card: move focus to the next one, or to
  // the summary, instead of dropping it at the top of the page.
  const stageRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (currentIndex > 0 || sessionDone) stageRef.current?.focus();
  }, [currentIndex, sessionDone]);

  if (!loaded) return null;

  // Cards, but none due: not the same thing as having none.
  if (queue.length === 0 && allCards.length > 0) {
    return (
      <div className="flex flex-col items-center gap-6 py-20 text-center">
        <CheckCircle2 className="h-16 w-16 text-success" />
        <h1 className="text-display font-bold text-stone-800">Tout est à jour !</h1>
        <p className="max-w-md text-stone-500">
          {waiting > 0
            ? `Tu as vu tes nouvelles cartes du jour, ${waiting} attend${waiting > 1 ? "ent" : ""} encore. Le quota se règle dans la page Progression.`
            : `${allCards.length > 1 ? `Tes ${allCards.length} cartes sont révisées` : "Ta carte est révisée"} pour aujourd'hui.`}{" "}
          Prochaine révision : {nextDue}.
        </p>
        <Link href={langHref(lang, "/path")} className="btn-primary">
          Continuer le parcours
        </Link>
      </div>
    );
  }

  // No cards
  if (queue.length === 0) {
    return (
      <div className="flex flex-col items-center gap-6 py-20 text-center">
        <BookOpen className="h-16 w-16 text-stone-300" />
        <h1 className="text-display font-bold text-stone-800">Rien à réviser !</h1>
        <p className="max-w-md text-stone-500">
          Il n&apos;y a pas encore de carte ici. Ajoute du vocabulaire depuis une leçon ou une unité du
          parcours pour commencer tes révisions.
        </p>
        <Link href={langHref(lang, "/lessons")} className="btn-primary gap-2">
          <BookOpen className="h-4 w-4" />
          Voir les leçons
        </Link>
      </div>
    );
  }

  // Session complete
  if (sessionDone && sessionResult) {
    const gamData = getGamification();
    const levelInfo = getLevelFromTotalXP(gamData.totalXP);
    const streakMult = getStreakMultiplier(gamData.currentStreak);
    const minutes = Math.floor(sessionResult.timeSpent / 60);
    const seconds = sessionResult.timeSpent % 60;

    return (
      <div
        ref={stageRef}
        tabIndex={-1}
        className="w-full mx-auto flex max-w-md scroll-mt-20 flex-col items-center gap-6 py-12 focus-visible:outline-none"
      >
        <CheckCircle2 className="h-16 w-16 text-success" />
        <h1 className="text-display font-bold text-stone-800">Session terminée !</h1>

        {/* XP and Level */}
        <div className="w-full rounded-xl border border-stone-200 bg-gradient-to-r from-primary/5 to-accent/5 p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" />
              <span className="font-bold text-stone-800">+{sessionResult.xpEarned} XP</span>
              {streakMult > 1 && (
                <span className="text-xs text-primary">(x{streakMult})</span>
              )}
            </div>
            <span className="text-sm font-medium text-stone-600">
              Niveau {levelInfo.level}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-stone-200">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${levelInfo.progress * 100}%` }}
            />
          </div>
          <p className="mt-1 text-xs text-stone-500 text-right">
            {Math.round(levelInfo.currentLevelXP)}/{Math.round(levelInfo.currentLevelXP + levelInfo.xpToNextLevel)} XP
          </p>
        </div>

        {/* Stats grid */}
        <div className="grid w-full grid-cols-4 gap-3">
          <div className="flex flex-col items-center gap-1 rounded-lg border border-stone-100 bg-white p-3">
            <RotateCcw className="h-4 w-4 text-accent" />
            <p className="text-lg font-bold text-stone-800">{sessionResult.reviewed}</p>
            <p className="text-[10px] text-stone-500">Revues</p>
          </div>
          <div className="flex flex-col items-center gap-1 rounded-lg border border-stone-100 bg-white p-3">
            <Sparkles className="h-4 w-4 text-warning" />
            <p className="text-lg font-bold text-stone-800">{sessionResult.newLearned}</p>
            <p className="text-[10px] text-stone-500">Nouvelles</p>
          </div>
          <div className="flex flex-col items-center gap-1 rounded-lg border border-stone-100 bg-white p-3">
            <Flame className="h-4 w-4 text-danger" />
            <p className="text-lg font-bold text-stone-800">{gamData.currentStreak}</p>
            <p className="text-[10px] text-stone-500">Streak</p>
          </div>
          <div className="flex flex-col items-center gap-1 rounded-lg border border-stone-100 bg-white p-3">
            <Trophy className="h-4 w-4 text-primary" />
            <p className="text-lg font-bold text-stone-800">
              {minutes > 0 ? `${minutes}m` : ""}{seconds}s
            </p>
            <p className="text-[10px] text-stone-500">Temps</p>
          </div>
        </div>

        {/* Accuracy per mode */}
        <div className="w-full rounded-xl border border-stone-100 bg-white p-4">
          <h3 className="text-sm font-bold text-stone-700 mb-3">Précision par mode</h3>
          <div className="space-y-2">
            {(["recognize", "recall", "listening", "writing"] as ReviewMode[]).map((m) => {
              const data = sessionResult.accuracy[m];
              if (data.total === 0) return null;
              const pct = Math.round((data.correct / data.total) * 100);
              const label = {
                recognize: "Reconnaissance",
                recall: "Rappel",
                listening: "Écoute",
                writing: "Écriture",
              }[m];

              return (
                <div key={m} className="flex items-center gap-3">
                  <span className="w-28 text-xs text-stone-600">{label}</span>
                  <div className="flex-1 h-2 rounded-full bg-stone-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-stone-700 w-10 text-right">{pct}%</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* New achievements */}
        {newAchievements.length > 0 && (
          <div className="w-full rounded-xl border border-warning/30 bg-warning/5 p-4">
            <h3 className="text-sm font-bold text-warning-ink mb-2 flex items-center gap-1">
              <Trophy className="h-4 w-4" />
              Nouveau(x) succès !
            </h3>
            <div className="space-y-1">
              {newAchievements.map((a) => (
                <p key={a.id} className="text-sm text-stone-700">
                  <span className="font-medium">{a.name}</span> - {a.description}
                </p>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-3">
          <Link href={langHref(lang)} className="btn-secondary">
            Accueil
          </Link>
          <Link href={langHref(lang, "/lessons")} className="btn-primary">
            Continuer à apprendre
          </Link>
        </div>
      </div>
    );
  }

  // Active session
  const mode = pickMode(currentIndex);

  return (
    <div
      ref={stageRef}
      tabIndex={-1}
      className="w-full mx-auto flex max-w-lg scroll-mt-20 flex-col gap-6 focus-visible:outline-none"
    >
      <div>
        <h1 className="text-display font-bold text-stone-900">Révision</h1>
        <p className="text-sm text-stone-500">
          Carte {currentIndex + 1} sur {queue.length}
        </p>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-100">
        <div
          className="h-full rounded-full bg-primary transition-all duration-300"
          style={{
            width: `${((currentIndex + 1) / queue.length) * 100}%`,
          }}
        />
      </div>

      <Flashcard
        card={card}
        mode={mode}
        onGrade={handleGrade}
        furigana={usesFurigana(LANGUAGES[lang])}
        distractors={distractors}
      />

      <div className="flex justify-center gap-4 text-xs text-stone-400">
        <span>Revues : {reviewed}</span>
        <span>Nouvelles : {newLearned}</span>
        <span>XP : +{sessionXP}</span>
      </div>
    </div>
  );
}
