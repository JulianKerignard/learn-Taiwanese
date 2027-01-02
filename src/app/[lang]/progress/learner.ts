import { getStats } from "@/lib/cards";
import { DEFAULT_DAILY_NEW_CARDS, readSettings } from "@/lib/display";
import { getDefaultGamificationData } from "@/lib/gamification";
import { EMPTY_PATH_PROGRESS, getPathProgress } from "@/lib/progress";
import { KEYS, defaultProgress, getCards, getGamification, getProgress, getStudyTime, storageGet } from "@/lib/storage";
import { readStudyDays } from "@/lib/study-days";
import { getTestResults } from "@/lib/test-storage";
import { getMistakes } from "@/lib/mistakes";
import type { GamificationData, SM2Card, UserProgress } from "@/types";
import type { PathProgress } from "@/types/course";
import type { KanaProgress } from "@/types/kana";
import type { KanjiProgress } from "@/types/kanji";
import type { TestResult } from "@/types/test";
import { readToneProgress, type ToneProgress } from "../[phonologie]/tones";

/** Everything the report reads of what is stored. */
export interface Learner {
  progress: UserProgress;
  gamification: GamificationData;
  path: PathProgress;
  studyTime: Record<string, number>;
  mistakes: Record<string, number>;
  cards: SM2Card[];
  stats: ReturnType<typeof getStats>;
  days: Set<string>;
  kana: KanaProgress;
  kanji: KanjiProgress;
  tones: ToneProgress;
  texts: string[];
  tests: TestResult[];
}

export function readLearner(): Learner {
  const cards = getCards();
  return {
    progress: getProgress(),
    gamification: getGamification(),
    path: getPathProgress(),
    studyTime: getStudyTime(),
    mistakes: getMistakes(),
    cards,
    stats: getStats(cards, readSettings().dailyNewCards),
    days: readStudyDays(),
    kana: storageGet(KEYS.kanaProgress, {}),
    kanji: storageGet(KEYS.kanjiProgress, {}),
    tones: readToneProgress(),
    texts: storageGet<string[]>(KEYS.readingCompleted, []),
    tests: getTestResults(),
  };
}

export const NOBODY: Learner = {
  progress: defaultProgress,
  gamification: getDefaultGamificationData(),
  path: EMPTY_PATH_PROGRESS,
  studyTime: {},
  mistakes: {},
  cards: [],
  stats: getStats([], DEFAULT_DAILY_NEW_CARDS),
  days: new Set(),
  kana: {},
  kanji: {},
  tones: {},
  texts: [],
  tests: [],
};
