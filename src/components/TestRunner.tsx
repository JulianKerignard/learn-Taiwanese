"use client";

import TestCover from "@/components/test/TestCover";
import TestPaper from "@/components/test/TestPaper";
import TestResults from "@/components/test/TestResults";
import { useMockTest } from "@/components/test/useMockTest";
import type { LanguageSegment } from "@/lib/language";
import type { MockTest } from "@/types/test";

/** A mock test from its cover to its corrected copy. The exam arrives as a prop: see the test's page. */
export default function TestRunner({ lang, test }: { lang: LanguageSegment; test: MockTest }) {
  const { rootRef, ...attempt } = useMockTest(test);
  const view = { lang, test, attempt };
  if (attempt.phase === "testing") return <TestPaper {...view} rootRef={rootRef} />;
  // Keyed: a copy handed in after another one opens on its own mistakes.
  if (attempt.phase === "copy") return <TestResults key={attempt.copy!.date} {...view} copy={attempt.copy!} />;
  return <TestCover {...view} rootRef={rootRef} />;
}
