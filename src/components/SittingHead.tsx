"use client";

import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import Mixed from "./Mixed";
import { cn } from "@/lib/cn";

/** Past this many the squares are thinner than their borders. */
const COUNTABLE = 60;
/** Past this many, a character no longer reads in its square: it is filled in instead. */
const LEGIBLE = 40;
const LEGIBLE_ON_PHONE = 14;

/**
 * The top of a sitting (a review, a quiz, a mock test): the way out, what is
 * being done, and a line of practice squares, written in one answer at a time.
 * While it is on screen, the navigation and the footer are not: a quiz inside a
 * page (the kana) gets the same quiet as one with its own route.
 */
export default function SittingHead({
  title,
  exit,
  written = [],
  traced,
  at = written.length,
  total = 0,
  unit = "Question",
  lang,
  aside,
  children,
}: {
  title: string;
  /** Where "Quitter" leads, or what it does. */
  exit: string | (() => void);
  /** What each finished question leaves in its square: a character of its answer. Sparse when they do not finish in order. */
  written?: (string | undefined)[];
  /** The same in a lighter ink: seen, not known yet. */
  traced?: (string | undefined)[];
  /** The square being written, when it is not the next one. */
  at?: number;
  total?: number;
  /** What is counted, for screen readers. */
  unit?: string;
  /** The contentLang of the characters. */
  lang: string;
  /** In place of the count: a clock, a score. */
  aside?: ReactNode;
  /** In place of the line of squares, or `null` for nothing. */
  children?: ReactNode;
}) {
  const quit = "tap-target -ml-2 flex shrink-0 cursor-pointer items-center gap-1.5 pr-2 hover:underline hover:underline-offset-4";
  const quitLabel = (
    <>
      <svg viewBox="0 0 24 24" className="size-6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
        <path d="m6 6 12 12M18 6 6 18" />
      </svg>
      Quitter
    </>
  );
  const done = written.filter((char) => char !== undefined).length;
  /** How a square too small to read a character in shows that it is taken. */
  const filled = (always: string, onPhone: string) =>
    total > LEGIBLE ? ["text-transparent", always] : total > LEGIBLE_ON_PHONE && ["max-md:text-transparent", onPhone];
  return (
    // The class is what hides the navigation: see globals.css.
    <header className="sitting-head bg-spot text-white [&_:focus-visible]:outline-white">
      <div className="mx-auto w-full max-w-[calc(70rem+2*var(--gutter))] px-(--gutter) pt-3 pb-4 md:pt-5 md:pb-6">
        <div className="flex items-center gap-3 md:gap-4">
          {typeof exit === "string" ? (
            <Link href={exit} className={quit}>
              {quitLabel}
            </Link>
          ) : (
            <button type="button" onClick={exit} className={quit}>
              {quitLabel}
            </button>
          )}
          <h1 className="min-w-0 flex-1 truncate border-l border-white/40 pl-3 text-base font-bold [font-stretch:100%] md:pl-4">
            <Mixed>{title}</Mixed>
          </h1>
          {aside ??
            (total > 0 && (
              <p className="shrink-0 tabular-nums">
                <span className="sr-only">{unit} </span>
                {Math.min(written.length + 1, total)}
                <span aria-hidden="true"> / </span>
                <span className="sr-only"> sur </span>
                {total}
              </p>
            ))}
        </div>
        {children !== undefined ? (
          children
        ) : (
          <div className="mt-3 h-(--line) [container-type:inline-size]" style={{ "--line": total > COUNTABLE ? "0.75rem" : `min(3rem, (100vw - 2 * var(--gutter)) / ${total || 1})` } as CSSProperties} aria-hidden="true">
            {total > COUNTABLE ? (
              <div className="h-full border border-white/50">
                <div className="h-full bg-white" style={{ width: `${(done / total) * 100}%` }} />
              </div>
            ) : (
              <div
                lang={lang}
                className="chinese flex border-l border-white/45 leading-none"
                style={{ "--cell": `min(3rem, 100cqw / ${total || 1})`, fontSize: "calc(var(--cell) * 0.74)" } as CSSProperties}
              >
                {Array.from({ length: total }, (_, i) => (
                  <span
                    key={i}
                    className={cn(
                      "grid size-(--cell) shrink-0 place-items-center overflow-hidden border border-l-0 border-white/45",
                      i === at && "inset-ring-2 inset-ring-white",
                      written[i] !== undefined ? filled("bg-white", "max-md:bg-white") : traced?.[i] !== undefined && ["text-white/50", filled("bg-white/40", "max-md:bg-white/40")]
                    )}
                  >
                    {written[i] ?? traced?.[i]}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
