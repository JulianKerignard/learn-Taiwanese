import { storageGet, storageKey, storageSet, KEYS } from "@/lib/storage";
import type { TestResult } from "@/types/test";

const TEST_RESULTS_KEY = KEYS.testResults;

/** A mock test under way: up to 90 minutes of answers that a refresh used to erase. */
export interface TestDraft {
  /** Answers given, by exercise id. */
  answers: [string, string][];
  index: number;
  timeRemaining: number;
  /** What the options were shuffled with: a test taken up again shows them in the same order. */
  seed?: number;
}

/** A copy as it was handed in. Its mark and its corrections are worked out again from its answers. */
export interface TestCopy {
  answers: [string, string][];
  timeUsedSeconds: number;
  /** ISO. */
  date: string;
}

/** Where that copy is read again: /tests/jlpt-n5#copie. */
export const COPY_VIEW = "copie";

/** What this device keeps of a test: the attempt under way, and the last copy handed in. */
type Kept = Partial<TestDraft> & { copy?: TestCopy };

/** One entry per test: opening another one must not erase the one paused. */
const kept = () => storageGet<Record<string, Kept>>(KEYS.testDraft, {});

/** Written every second of a test: straight to localStorage, so that it never schedules a sync. */
function keep(testId: string, entry: Kept): void {
  try {
    localStorage.setItem(storageKey(KEYS.testDraft), JSON.stringify({ ...kept(), [testId]: entry }));
  } catch {
    // localStorage full or unavailable: the test goes on without a safety net.
  }
}

export function getTestDraft(testId: string): TestDraft | null {
  const { answers = [], index = 0, timeRemaining = 0, seed } = kept()[testId] ?? {};
  return timeRemaining > 0 ? { answers, index, timeRemaining, seed } : null;
}

export function saveTestDraft(testId: string, draft: TestDraft): void {
  keep(testId, { ...draft, copy: kept()[testId]?.copy });
}

export function getTestCopy(testId: string): TestCopy | null {
  return kept()[testId]?.copy ?? null;
}

/** Handed in: the copy takes the place of the draft, and of the copy before it. */
export function saveTestCopy(testId: string, copy: TestCopy): void {
  keep(testId, { copy });
}

export function getTestResults(): TestResult[] {
  return storageGet<TestResult[]>(TEST_RESULTS_KEY, []);
}

export function saveTestResult(result: TestResult): void {
  const results = getTestResults();
  results.push(result);
  storageSet(TEST_RESULTS_KEY, results);
}

export function getTestResultsForTest(testId: string): TestResult[] {
  return getTestResults().filter((r) => r.testId === testId);
}

export function getBestResult(testId: string): TestResult | null {
  const results = getTestResultsForTest(testId);
  if (results.length === 0) return null;
  return results.reduce((best, r) => (r.percentage > best.percentage ? r : best));
}
