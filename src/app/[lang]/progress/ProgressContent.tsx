"use client";

import { useState } from "react";
import type { LanguageSegment } from "@/lib/language";
import { useHashView } from "@/lib/use-hash-view";
import Redo from "./Redo";
import Report from "./Report";
import type { SampleWord } from "./Settings";
import type { Course } from "./Subjects";

/** The sitting that goes over the mistakes, a view of this page: Back returns to the report. */
const REDO = "refaire";

export default function ProgressContent({
  lang,
  course,
  sample,
}: {
  lang: LanguageSegment;
  course: Course;
  sample: SampleWord | null;
}) {
  const [view, open] = useHashView();
  const [redone, setRedone] = useState(false);

  if (view === REDO) return <Redo lang={lang} onExit={() => open(null)} />;
  return (
    <Report
      lang={lang}
      course={course}
      sample={sample}
      view={view}
      onView={open}
      onRedo={() => {
        setRedone(true);
        open(REDO);
      }}
      redone={redone}
    />
  );
}
