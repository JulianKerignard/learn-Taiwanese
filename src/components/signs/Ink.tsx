"use client";

import { memo, type CSSProperties, type ReactNode } from "react";
import { useContentLang } from "@/components/ContentLanguage";
import { Cross } from "@/components/RedPen";
import { cn } from "@/lib/cn";
import { isMastered } from "@/lib/mastery";
import type { KanaMastery } from "@/types/kana";

type Mastery = KanaMastery | undefined;

/** The grey of a model to go over: 3:1 on white, which is why the squares stay white on a tinted row. */
export const TRACED = "color-mix(in oklab, var(--spot) 62%, white)";

/** How far the pen has gone once a sign has been found on one day, then on two. A character leaves a margin in its square. */
const PEN_AT = ["", "38%", "62%"];

/** Answered, and wrong the last time. */
const isMissed = (mastery: Mastery) => !!mastery && mastery.seen > 0 && !mastery.box;

/** What the ink shows, in words. */
function masteryLabel(mastery: Mastery): string {
  if (isMastered(mastery)) return "acquis";
  if (isMissed(mastery)) return "à reprendre";
  return mastery?.seen ? "en cours" : "à voir";
}

function ink(mastery: Mastery): CSSProperties | undefined {
  if (isMastered(mastery)) return undefined;
  const at = PEN_AT[mastery?.box ?? 0];
  if (!at) return { color: TRACED };
  return {
    backgroundImage: `linear-gradient(to right, currentColor ${at}, ${TRACED} ${at})`,
    backgroundClip: "text",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  };
}

/** For a SignGrid that goes from edge to edge on a phone; elsewhere, at most the squares of the head. */
export const EDGE_TO_EDGE = "[--size:7rem] max-md:-mx-(--gutter) max-md:w-[calc(100%+2*var(--gutter))] max-md:[--size:10rem]";

/**
 * A block of practice squares, --n to a line, each --size wide at most. The
 * squares are ruled once for the whole block: an empty one needs no element.
 */
export function SignGrid({
  className,
  listClassName,
  style,
  children,
}: {
  className?: string;
  listClassName?: string;
  /** --n, --size. */
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <div className={cn("squares-fit", className)} style={style}>
      <div className="squares">
        <ul
          className={cn(
            "h-auto w-auto bg-white auto-rows-(--cell) grid-cols-[repeat(var(--n),var(--cell))] before:pointer-events-none",
            listClassName
          )}
        >
          {children}
        </ul>
      </div>
    </div>
  );
}

interface SquareProps {
  text: string;
  mastery: Mastery;
  /** Its reading, small, under the sign. */
  caption?: string;
}

/**
 * A sign written as far as it is known: only traced until it has been read, a
 * third in ink per day it was found on, black once mastered.
 */
function Written({ text, mastery, caption }: SquareProps) {
  const lang = useContentLang();
  // Two kana for one sound share a square.
  const pair = [...text].length > 1;
  return (
    <>
      <span
        lang={lang}
        className={cn(
          "chinese relative whitespace-nowrap",
          pair && "tracking-[-0.04em]",
          caption ? cn("mb-[0.7rem]", pair ? "text-[0.52em]" : "text-[0.84em]") : pair && "text-[0.6em]"
        )}
        style={ink(mastery)}
      >
        {text}
      </span>
      {caption && (
        <span className="absolute inset-x-0 bottom-[5%] text-center font-sans text-xs leading-none font-normal text-soft">{caption}</span>
      )}
      {isMissed(mastery) && <Cross className="absolute top-[5%] right-[5%] size-[0.24em] min-h-3 min-w-3 text-pen" />}
    </>
  );
}

/** One square of a grid, to look at. */
export function SignSquare(props: SquareProps) {
  return (
    <li className="relative grid size-(--cell) place-items-center">
      <Written {...props} />
    </li>
  );
}

/** A sign in a square of its own, beside what is said of it. */
export function InkGlyph({ size, ...square }: SquareProps & { size: string }) {
  return (
    <span aria-hidden="true" className="squares shrink-0" style={{ "--cell": size } as CSSProperties}>
      <span className="bg-white">
        <Written {...square} />
      </span>
    </span>
  );
}

/** Half in ink, then crossed. */
const KEY: KanaMastery[] = [
  { box: 2, seen: 2, correct: 2, lastSeen: 0 },
  { box: 0, seen: 1, correct: 0, lastSeen: 0 },
];

/** What the ink says, over a wall: on one of its signs. */
export function InkKey({ text, className }: { text: string; className?: string }) {
  return (
    <ul className={cn("flex flex-wrap gap-x-3.5 gap-y-1.5 text-sm", className)}>
      {KEY.map((mastery) => (
        <li key={mastery.box} className="flex items-center gap-1.5">
          <InkGlyph text={text} mastery={mastery} size="1.75rem" />
          {masteryLabel(mastery)}
        </li>
      ))}
    </ul>
  );
}

/** One square of a wall, to open. */
export const SignButton = memo(function SignButton({
  id,
  label,
  selected,
  onSelect,
  className,
  ...square
}: SquareProps & {
  id: string;
  /** What it says, for screen readers: its reading or its meaning. */
  label: string;
  selected: boolean;
  onSelect: (id: string) => void;
  className?: string;
}) {
  return (
    <li className={className}>
      <button
        type="button"
        onClick={() => onSelect(id)}
        aria-pressed={selected}
        aria-label={`${square.text}, ${label}, ${masteryLabel(square.mastery)}`}
        className={cn(
          "relative grid size-(--cell) cursor-pointer scroll-mt-20 place-items-center focus-visible:-outline-offset-3",
          selected ? "outline-3 -outline-offset-3 outline-spot" : "hover:outline-2 hover:-outline-offset-2 hover:outline-spot/50"
        )}
      >
        <Written {...square} />
      </button>
    </li>
  );
});
