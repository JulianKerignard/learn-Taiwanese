import type { Exercise } from "@/types/course";
import type { MockTest, TestResult } from "@/types/test";

const percent = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 100) : 0);

/** The right answers it takes to pass: the percentage is rounded before it is compared. */
export function passingCount({ totalQuestions, passingScore }: Pick<MockTest, "totalQuestions" | "passingScore">): number {
  let count = 0;
  while (percent(count, totalQuestions) < percent(passingScore, 1)) count += 1;
  return count;
}

/** What a copy is worth, as a whole and section by section. */
export function markCopy(test: MockTest, answers: Map<string, string>): Omit<TestResult, "testId" | "date" | "timeUsedSeconds"> {
  const sectionResults = test.sections.map((section) => {
    const correct = section.exercises.filter((ex) => answers.get(ex.id) === ex.correctAnswer).length;
    const total = section.exercises.length;
    return { sectionId: section.id, sectionTitle: section.title, correct, total, percentage: percent(correct, total) };
  });
  const totalCorrect = sectionResults.reduce((sum, section) => sum + section.correct, 0);
  return {
    totalCorrect,
    totalQuestions: test.totalQuestions,
    percentage: percent(totalCorrect, test.totalQuestions),
    passed: totalCorrect >= passingCount(test),
    sectionResults,
  };
}

/**
 * The options as an attempt shows them: the tests list the right answer first.
 * Its seed decides, so that an attempt taken up again finds the same order.
 */
export function shuffledOptions({ options = [] }: Exercise, seed: number): string[] {
  const shuffled = [...options];
  // mulberry32
  let state = seed;
  for (let i = shuffled.length - 1; i > 0; i--) {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    const j = ((t ^ (t >>> 14)) >>> 0) % (i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}
