import assert from "node:assert/strict";
import { test } from "node:test";
import { markCopy, passingCount, shuffledOptions } from "@/components/test/mark";
import { print } from "@/components/test/print";
import { mockTests as ja } from "@/data/ja/tests";
import { mockTests as zh } from "@/data/zh/tests";

for (const mock of [...zh, ...ja]) {
  const questions = mock.sections.flatMap((section) => section.exercises);

  test(`${mock.id}: the pass mark is exactly where it is announced`, () => {
    const enough = passingCount(mock);
    const answers = (count: number) => new Map(questions.slice(0, count).map(({ id, correctAnswer }) => [id, correctAnswer]));
    assert.equal(markCopy(mock, answers(enough)).passed, true);
    assert.equal(markCopy(mock, answers(enough - 1)).passed, false);
    assert.equal(markCopy(mock, answers(questions.length)).percentage, 100);
  });

  test(`${mock.id}: a test taken up again shows its options in the same order, none lost`, () => {
    for (const [i, exercise] of questions.entries()) {
      const shown = shuffledOptions(exercise, 1234 + i);
      assert.deepEqual(shown, shuffledOptions(exercise, 1234 + i));
      assert.deepEqual([...shown].sort(), [...exercise.options!].sort());
      assert.ok(print(exercise, questions).ask);
    }
  });
}
