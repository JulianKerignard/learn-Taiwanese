import { getStats, isDue, isNewCard } from "@/lib/cards";
import { DEFAULT_DAILY_NEW_CARDS, readSettings } from "@/lib/display";
import { countDueSigns, dueAt, pausedSession } from "@/lib/kana";
import { countDueMistakes } from "@/lib/mistakes";
import { EMPTY_PATH_PROGRESS, getPathProgress } from "@/lib/progress";
import { KEYS, getCards, getProgress, storageGet } from "@/lib/storage";
import { readStudyDays } from "@/lib/study-days";
import { localDayKey, shiftedDayKey } from "@/lib/utils";
import type { SM2Card } from "@/types";
import type { KanaDaily, KanaProgress } from "@/types/kana";
import type { KanjiProgress } from "@/types/kanji";
import { LINE, type DueKanji, type Learner } from "./today";
import { wordlessUnits } from "./unit-words";

const DAY_MS = 24 * 60 * 60 * 1000;

/** The learner the home page is prerendered for. */
export const FIRST_VISIT = {
  learner: {
    due: 0,
    fresh: 0,
    late: 0,
    reviewedToday: 0,
    away: 0,
    path: EMPTY_PATH_PROGRESS,
    wordless: [],
    kana: {},
    kanaDaily: null,
    kanaPaused: false,
    kanaIdle: false,
    kanji: { due: 0, chars: "", answeredToday: 0 },
    mistakes: 0,
    textsRead: [],
  } as Learner,
  cards: [] as SM2Card[],
  dailyNewCards: DEFAULT_DAILY_NEW_CARDS,
  streak: 0,
  lessonsCompleted: [] as string[],
  days: null as Set<string> | null,
};

/** Owed since a day the learner has let pass: yesterday's may have come due after yesterday's sitting. */
function countLate(cards: SM2Card[]): number {
  const yesterday = shiftedDayKey(-1);
  return cards.filter((card) => isDue(card) && localDayKey(new Date(card.nextReview)) < yesterday).length;
}

/** Whole days between two localDayKey(); 0 when one is missing. */
const daysBetween = (from: string, to: string) => Math.max(0, Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS) || 0);

function readKanji(now: number, today: string): DueKanji {
  const progress = storageGet<KanjiProgress>(KEYS.kanjiProgress, {});
  const due = Object.keys(progress)
    .filter((char) => progress[char].seen > 0 && dueAt(progress[char]) <= now)
    .sort((a, b) => dueAt(progress[a]) - dueAt(progress[b]));
  return {
    due: countDueSigns(progress, now),
    chars: due.slice(0, LINE).join(""),
    answeredToday: Object.values(progress).filter(({ lastSeen }) => localDayKey(new Date(lastSeen)) === today).length,
  };
}

/** All the home page reads of what is stored. */
export function readStore(): typeof FIRST_VISIT {
  const cards = getCards();
  const { dailyNewCards } = readSettings();
  const progress = getProgress();
  const path = getPathProgress();
  const { due, fresh } = getStats(cards, dailyNewCards);
  const kana = storageGet<KanaProgress>(KEYS.kanaProgress, {});
  const now = Date.now();
  const today = localDayKey(new Date());
  const fits = ({ front }: SM2Card) => [...front].length <= LINE;
  return {
    learner: {
      due,
      fresh,
      dueWord: (cards.find((card) => isDue(card) && fits(card)) ?? cards.find((card) => isNewCard(card) && fits(card)))?.front,
      late: countLate(cards),
      reviewedToday: progress.todayReviewedCards,
      away: daysBetween(progress.lastStudyDate, today),
      path,
      wordless: wordlessUnits(path, cards),
      kana,
      kanaDaily: storageGet<KanaDaily | null>(KEYS.kanaDaily, null),
      kanaPaused: pausedSession(storageGet<{ day: string } | null>(KEYS.kanaSession, null), now) !== null,
      kanaIdle: Object.values(kana).every(({ lastSeen }) => lastSeen < now - 7 * DAY_MS),
      kanji: readKanji(now, today),
      mistakes: countDueMistakes(),
      textsRead: storageGet<string[]>(KEYS.readingCompleted, []),
    },
    cards,
    dailyNewCards,
    streak: progress.currentStreak,
    lessonsCompleted: progress.lessonsCompleted,
    days: readStudyDays(),
  };
}
