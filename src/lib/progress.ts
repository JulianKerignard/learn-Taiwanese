import type { PathProgress, CourseUnitMeta, Chapter } from "@/types/course";
// No catalogue here, not even the metadata: every page that records progress
// imports this module, and both editions' metadata weigh 20 KB gzipped. Callers
// pass the unit and the chapters in.
import { storageGet, storageSet, withDefaults, KEYS } from "@/lib/storage";
import { localDayKey } from "@/lib/utils";

// A logical name: storage.ts scopes it to the edition being viewed, so the two
// parcours never share a progression.
const STORAGE_KEY = KEYS.courseProgress;

const defaultProgress: PathProgress = {
  completedUnits: [],
  unitScores: {},
  currentUnit: "unit-01",
  chapterProgress: {},
};

/**
 * Seed for the prerender, where localStorage does not exist yet: the state of a
 * visitor who has never started. Pages render the whole parcours from it and let
 * the badges fill in at hydration — returning null until then would ship an
 * empty <main>. Read-only: never pass it to a function that mutates progress.
 */
export const EMPTY_PATH_PROGRESS: PathProgress = {
  completedUnits: [],
  unitScores: {},
  currentUnit: "unit-01",
  chapterProgress: {},
};

export function getPathProgress(): PathProgress {
  // Copy: completeUnit() pushes into the object it is given, and the exported
  // default doubles as the pre-hydration render seed.
  const blank = { ...defaultProgress, completedUnits: [], unitScores: {}, chapterProgress: {} };
  return withDefaults(storageGet<PathProgress>(STORAGE_KEY, blank), blank);
}

export function savePathProgress(progress: PathProgress): void {
  storageSet(STORAGE_KEY, progress);
}

export function isUnitUnlocked(unitId: string, unit: CourseUnitMeta, progress: PathProgress): boolean {
  // A unit already completed stays open even if the path later gains a
  // prerequisite before it (the N4 units inserted ahead of unit-33): what the
  // learner has done is never re-locked.
  if (progress.completedUnits.includes(unitId)) return true;
  if (unit.prerequisites.length === 0) return true;
  return unit.prerequisites.every((prereq) => progress.completedUnits.includes(prereq));
}

export function isUnitCompleted(unitId: string, progress: PathProgress): boolean {
  return progress.completedUnits.includes(unitId);
}

// Find the next unit still to do, in chapter order (not by number). Units
// already completed are stepped over: redoing unit 3 after unit 29 must not
// send the learner back to unit 4.
function findNextUnitId(unitId: string, chapters: Chapter[], completed: string[]): string | null {
  const allOrderedIds = chapters.flatMap((ch) => ch.unitIds);
  const idx = allOrderedIds.indexOf(unitId);
  if (idx < 0) return null;
  return allOrderedIds.slice(idx + 1).find((id) => !completed.includes(id)) ?? null;
}

export function completeUnit(
  unitId: string,
  score: number,
  unit: CourseUnitMeta,
  chapters?: Chapter[]
): PathProgress {
  const progress = getPathProgress();

  if (score >= unit.requiredScore) {
    if (!progress.completedUnits.includes(unitId)) {
      progress.completedUnits.push(unitId);
      progress.completedOn = { ...progress.completedOn, [unitId]: localDayKey(new Date()) };
    }
  }

  const prev = progress.unitScores[unitId] ?? 0;
  progress.unitScores[unitId] = Math.max(prev, score);

  if (score >= unit.requiredScore && chapters) {
    const nextId = findNextUnitId(unitId, chapters, progress.completedUnits);
    if (nextId) {
      progress.currentUnit = nextId;
    }
  }

  savePathProgress(progress);
  return progress;
}

export function getChapterProgress(chapter: Chapter, progress: PathProgress): number {
  const completed = chapter.unitIds.filter((id) => progress.completedUnits.includes(id)).length;
  return chapter.unitIds.length > 0 ? completed / chapter.unitIds.length : 0;
}

// ── Proficiency level helpers ──────────────────────────────────────

export function getLevelCompletedCount(unitIds: string[], progress: PathProgress): number {
  return unitIds.filter((id) => progress.completedUnits.includes(id)).length;
}
