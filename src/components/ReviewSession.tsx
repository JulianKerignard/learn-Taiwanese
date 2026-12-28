"use client";

import { useState, useCallback, useEffect, useMemo, useRef, type ReactNode } from "react";
import Link from "next/link";
import AudioButton from "./AudioButton";
import Flashcard from "./Flashcard";
import PageHead from "./PageHead";
import RubyText from "./RubyText";
import SittingHead from "./SittingHead";
import { ScoreMark, Stamp, TopMark } from "./RedPen";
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
import { cardSegments, readSettings, usesFurigana } from "@/lib/display";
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
  /** What is being reviewed: "Toutes les cartes", a unit, a theme. */
  title: string;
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

export default function ReviewSession({ lang, title, cardFilter }: ReviewSessionProps) {
  const language = LANGUAGES[lang];
  const { contentLang } = language;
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
  /** Graded "Oublié" or "Difficile": the corrections of the copy handed back. */
  const [missed, setMissed] = useState<SM2Card[]>([]);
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
        setMissed((prev) => [...prev, card]);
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
      gamData.lastSessionPerfect = isLast && missed.length === 0 && isGoodOrEasy;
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
    [queue, startTime, currentIndex, reviewed, newLearned, sessionXP, modeAccuracy, missed, newAchievements]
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
      <Nothing lang={lang} title="Tout est à jour" href="/path" action="Continuer le parcours">
        {waiting > 0
          ? `Tu as vu tes nouvelles cartes du jour, ${waiting} attend${waiting > 1 ? "ent" : ""} encore. Leur nombre par jour se règle dans Progression.`
          : `${allCards.length > 1 ? `Tes ${allCards.length} cartes sont révisées` : "Ta carte est révisée"} pour aujourd’hui.`}{" "}
        Prochaine révision : {nextDue}.
      </Nothing>
    );
  }

  if (queue.length === 0) {
    return (
      <Nothing lang={lang} title="Rien à réviser" href="/lessons" action="Voir les thèmes">
        Il n’y a pas encore de carte ici. Ajoute du vocabulaire depuis un thème ou une unité du parcours : il reviendra
        au bon moment.
      </Nothing>
    );
  }

  if (sessionDone && sessionResult) {
    return (
      <div ref={stageRef} tabIndex={-1} className="focus-visible:outline-none">
        <Copy lang={lang} result={sessionResult} missed={missed} achievements={newAchievements} />
      </div>
    );
  }

  return (
    <>
      <SittingHead
        title={title}
        exit={langHref(lang, "/revision")}
        written={queue.slice(0, currentIndex).map((c) => [...c.front][0])}
        total={queue.length}
        lang={contentLang}
      />
      <div
        ref={stageRef}
        tabIndex={-1}
        className="page scroll-mt-4 pb-40 focus-visible:outline-none md:pt-12"
        // Focus lands here on each new card: Space turns it over.
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget || (e.key !== " " && e.key !== "Enter")) return;
          e.preventDefault();
          e.currentTarget.querySelector<HTMLButtonElement>("[data-reveal]")?.click();
        }}
      >
        <Flashcard
          card={card}
          mode={pickMode(currentIndex)}
          onGrade={handleGrade}
          furigana={usesFurigana(language)}
          distractors={distractors}
        />
      </div>
    </>
  );
}

function Nothing({
  lang,
  title,
  href,
  action,
  children,
}: {
  lang: LanguageSegment;
  title: string;
  href: string;
  action: string;
  children: ReactNode;
}) {
  return (
    <>
      <PageHead lang={lang} title={title} sign="revision" />
      <div className="page">
        <p className="max-w-[58ch]">{children}</p>
        <Link href={langHref(lang, href)} className="btn-primary mt-6">
          {action}
        </Link>
      </div>
    </>
  );
}

const MODE_LABELS: Record<ReviewMode, string> = {
  recognize: "Comprendre",
  recall: "Retrouver l’écriture",
  listening: "Reconnaître à l’oreille",
  writing: "Écrire",
};

/** The sitting, handed back marked: the grade in red, then the corrections. */
function Copy({
  lang,
  result,
  missed,
  achievements,
}: {
  lang: LanguageSegment;
  result: SessionResult;
  missed: SM2Card[];
  achievements: Achievement[];
}) {
  const language = LANGUAGES[lang];
  const { contentLang } = language;
  const gamification = getGamification();
  const level = getLevelFromTotalXP(gamification.totalXP);
  const multiplier = getStreakMultiplier(gamification.currentStreak);
  const minutes = Math.floor(result.timeSpent / 60);
  const good = result.reviewed - missed.length;

  const lines: [string, string][] = [
    ...REVIEW_MODES.filter((mode) => result.accuracy[mode].total > 0).map((mode): [string, string] => [
      MODE_LABELS[mode],
      `${result.accuracy[mode].correct} / ${result.accuracy[mode].total}`,
    ]),
    ["Mots nouveaux", String(result.newLearned)],
    ["Temps", `${minutes > 0 ? `${minutes} min ` : ""}${result.timeSpent % 60} s`],
    [multiplier > 1 ? `Points (× ${String(multiplier).replace(".", ",")} pour ta série)` : "Points", `+${result.xpEarned}`],
    [`Niveau ${level.level}`, `encore ${Math.round(level.xpToNextLevel)} points`],
  ];

  return (
    <>
      <PageHead lang={lang} title="Révision terminée" sign="revision" />
      <div className="page">
        <div className="grid gap-x-16 gap-y-10 md:grid-cols-2">
          <div className="flex flex-col items-start gap-8">
            {missed.length === 0 ? (
              <TopMark language={language} />
            ) : (
              <ScoreMark value={good} total={result.reviewed} lang={contentLang} />
            )}
            <div className="flex items-center gap-4">
              <Stamp char={language.marks.stamp} lang={contentLang} size="3.5rem" fresh />
              <p>
                <strong className="block">Journée tamponnée</strong>
                {gamification.currentStreak > 1 ? `${gamification.currentStreak} jours d’affilée` : "Reviens demain pour le suivant"}
              </p>
            </div>
            <Link href={langHref(lang)} className="btn-primary">
              Retour à l’accueil
            </Link>
          </div>
          <dl className="ruled self-start">
            {lines.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-6 py-3">
                <dt>{label}</dt>
                <dd className="font-bold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {achievements.length > 0 && (
          <section className="mt-14">
            <h2 className="mb-3 text-xl md:text-2xl">{achievements.length > 1 ? "Nouveaux succès" : "Nouveau succès"}</h2>
            <ul className="ruled">
              {achievements.map((achievement) => (
                <li key={achievement.id} className="py-3">
                  <strong>{achievement.name}</strong>
                  <span className="block text-sm text-soft">{achievement.description}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {missed.length > 0 && (
          <section className="mt-14">
            <h2 className="mb-3 text-xl md:text-2xl">{missed.length > 1 ? "Les mots à reprendre" : "Le mot à reprendre"}</h2>
            <ul className="ruled">
              {missed.map((card) => (
                <li key={card.id} className="flex items-center gap-4 py-3">
                  <AudioButton text={card.front} />
                  <span className="min-w-0 flex-1 md:grid md:grid-cols-2 md:items-center md:gap-8">
                    <span className="chinese block text-2xl leading-relaxed">
                      <RubyText
                        native={card.front}
                        romanization={card.romanization}
                        segments={usesFurigana(language) ? cardSegments(card) : null}
                        showReading
                        readingSize="sm"
                      />
                    </span>
                    <span className="block">{card.back}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
