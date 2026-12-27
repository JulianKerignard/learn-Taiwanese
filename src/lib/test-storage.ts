import { storageGet, storageKey, storageSet, KEYS } from "@/lib/storage";
import type { TestResult } from "@/types/test";

const TEST_RESULTS_KEY = KEYS.testResults;

/** A mock test under way: up to 90 minutes of answers that a refresh used to erase. */
export interface TestDraft {
  /** Answers given, by exercise id. */
  answers: [string, string][];
  index: number;
  timeRemaining: number;
}

export function getTestDraft(testId: string): TestDraft | null {
  const draft = storageGet<Record<string, TestDraft>>(KEYS.testDraft, {})[testId];
  return draft?.timeRemaining > 0 ? draft : null;
}

/**
 * One draft per test: opening another one must not erase the one paused. Written
 * every second of the test: straight to localStorage, so that it never schedules a sync.
 */
export function saveTestDraft(testId: string, draft: TestDraft | null): void {
  try {
    const { [testId]: _previous, ...others } = storageGet<Record<string, TestDraft>>(KEYS.testDraft, {});
    localStorage.setItem(storageKey(KEYS.testDraft), JSON.stringify(draft ? { ...others, [testId]: draft } : others));
  } catch {
    // localStorage full or unavailable: the test goes on without a safety net.
  }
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
