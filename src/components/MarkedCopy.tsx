"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import PageHead from "./PageHead";
import { Thumb } from "./Question";
import { ScoreMark, Stamp, TopMark } from "./RedPen";
import { cn } from "@/lib/cn";
import { LANGUAGES, type LanguageSegment, type Sign, type SignKey } from "@/lib/language";
import { getProgress } from "@/lib/storage";

/** Under this share of right answers, `actions` leads with doing it again. */
export const TO_REDO = 0.7;

/**
 * How every sitting ends, a copy handed back marked: the grade in red, what to
 * go over again with its answers, the way on, the figures. A phone shows them
 * one under the other, the way on pinned under the thumb; a wide screen keeps
 * it beside the corrections.
 */
export default function MarkedCopy({
  lang,
  title,
  above,
  sign,
  right,
  total,
  mark,
  stamped,
  note,
  figures = [],
  actions,
  children,
}: {
  lang: LanguageSegment;
  /** What has just ended: "Révision terminée". */
  title: string;
  above?: ReactNode;
  sign?: SignKey | Sign;
  right: number;
  total: number;
  /** In place of the grade: a number of points. */
  mark?: ReactNode;
  /** What stampDay() returned: this sitting is the first of the day. */
  stamped?: boolean;
  /** Under the grade, one sentence: what it changes, what comes back and when. */
  note?: ReactNode;
  figures?: [label: ReactNode, value: ReactNode][];
  /** At most two buttons, the first one primary. */
  actions: ReactNode;
  /** The corrections. Nothing when there is nothing to correct. */
  children?: ReactNode;
}) {
  const language = LANGUAGES[lang];
  const [streak] = useState(() => getProgress().currentStreak);
  const root = useRef<HTMLDivElement>(null);

  // The last question has just left the screen, with the button that had the focus.
  useEffect(() => {
    window.scrollTo(0, 0);
    root.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div ref={root} tabIndex={-1} className="focus-visible:outline-none">
      <PageHead lang={lang} title={title} above={above} sign={sign} tabs={null} />
      <div className="page grid gap-x-16 gap-y-10 max-md:pb-32 md:grid-cols-2 md:grid-rows-[auto_auto_1fr]">
        <div className="flex flex-col items-start gap-7">
          {mark ??
            (right === total ? <TopMark language={language} /> : <ScoreMark value={right} total={total} lang={language.contentLang} />)}
          {stamped && (
            <div className="flex items-center gap-4">
              <Stamp char={language.marks.stamp} lang={language.contentLang} size="3.5rem" fresh />
              <p>
                <strong className="block">Journée tamponnée</strong>
                {streak > 1 ? `${streak} jours d’affilée.` : "Étudie demain, et la série commence."}
              </p>
            </div>
          )}
          {note && <div className="max-w-[44ch]">{note}</div>}
        </div>
        {children && <div className="flex min-w-0 flex-col gap-12 md:col-start-2 md:row-span-3 md:row-start-1">{children}</div>}
        <Thumb>
          <div className="flex items-stretch gap-3 max-md:*:flex-1 md:flex-wrap">{actions}</div>
        </Thumb>
        {figures.length > 0 && (
          <dl className={cn("ruled self-start", !children && "md:col-start-2 md:row-span-3 md:row-start-1")}>
            {figures.map(([label, value], i) => (
              <div key={i} className="flex justify-between gap-6 py-3">
                <dt>{label}</dt>
                <dd className="shrink-0 text-right font-bold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  );
}
