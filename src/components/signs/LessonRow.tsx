"use client";

import type { CSSProperties } from "react";
import Mixed from "@/components/Mixed";
import { Stamp } from "@/components/RedPen";
import { cn } from "@/lib/cn";
import type { LanguageConfig } from "@/lib/language";
import type { KanaMastery } from "@/types/kana";
import { SignGrid, SignSquare } from "./Ink";

/**
 * A lesson as a line of the table of contents, with every sign it teaches: how
 * much of them is in ink says where the learner stands. Goes in a `.ruled` list.
 */
export default function LessonRow({
  id,
  number,
  title,
  note,
  signs,
  progress,
  perLine,
  done,
  language,
  onOpen,
  className,
}: {
  /** The hash that names the lesson. */
  id: string;
  number?: number;
  title: string;
  note?: string;
  signs: { id: string; text: string }[];
  progress: Record<string, KanaMastery>;
  /** Squares to a line. On a wide screen the squares of all the rows line up. */
  perLine: 6 | 10;
  /** Every sign mastered. */
  done: boolean;
  language: LanguageConfig;
  onOpen: () => void;
  className?: string;
}) {
  return (
    <li className={cn("@container", className)}>
      <a
        href={`#${id}`}
        onClick={(e) => {
          // In a new tab, the hash opens the lesson.
          if (e.metaKey || e.ctrlKey || e.shiftKey) return;
          e.preventDefault();
          onOpen();
        }}
        // The squares stand beside the title where the list, not the window, is wide enough.
        className="group grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 py-4 hover:bg-wash @3xl:grid-cols-[1fr_auto_2.75rem] @3xl:gap-x-6"
      >
        <div className="flex min-w-0 gap-3">
          {number !== undefined && <span className="w-6 shrink-0 text-sm leading-7 text-soft tabular-nums">{number}</span>}
          <div className="min-w-0">
            <p className="text-lg leading-tight font-bold text-balance group-hover:text-spot">
              <Mixed>{title}</Mixed>
            </p>
            {note && <p className="text-sm text-soft">{note}</p>}
          </div>
        </div>
        <div className="@3xl:order-1">
          {done && (
            <>
              <Stamp char={language.marks.stamp} lang={language.contentLang} size="2.75rem" />
              <span className="sr-only">Leçon acquise</span>
            </>
          )}
        </div>
        <div
          className={cn("@max-3xl:col-span-2", perLine === 6 ? "@3xl:w-[calc(21rem+2px)]" : "@3xl:w-[calc(27.5rem+2px)]")}
          style={{ "--n": Math.min(signs.length, perLine), "--size": perLine === 6 ? "3.5rem" : "2.75rem" } as CSSProperties}
        >
          <SignGrid>
            {signs.map((sign) => (
              <SignSquare key={sign.id} text={sign.text} mastery={progress[sign.id]} />
            ))}
          </SignGrid>
        </div>
      </a>
    </li>
  );
}
