import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { shortWeekday } from "@/lib/french";

const PER_ROW = 5;
/** Eight rows: a taller pile is a wall, not something to compare. */
const TALLEST = 8 * PER_ROW;
const WORTHS = [1, 2, 5, 10, 20, 50, 100, 200, 500];

export interface Pile {
  id: string;
  /** Under the pile. */
  label: ReactNode;
  /** What the pile shows, in words: read aloud in its place. */
  text: string;
  value: number;
  /** The part of `value` that is only outlined, on top of the rest. */
  open?: number;
  /** Today. */
  current?: boolean;
  /** Drawn on the line when there is nothing to pile up. */
  mark?: ReactNode;
}

/** "mar 29", from a localDayKey(). On two lines where seven of them share a narrow column. */
export function DayLabel({ day, today }: { day: string; today: boolean }) {
  return (
    <>
      <span className="block @sm:inline">{today ? "auj." : shortWeekday(day)}</span> {Number(day.slice(8))}
    </>
  );
}

/** What one square stands for, the same in every pile: say it when it is not 1. */
export function squareWorth(piles: Pile[]): number {
  const most = Math.max(...piles.map((pile) => pile.value));
  return WORTHS.find((worth) => most <= worth * TALLEST) ?? WORTHS[WORTHS.length - 1];
}

/**
 * A quantity per day, in squares piled five to a row: small amounts are counted
 * at a glance, large ones compared by their height.
 */
export default function Piles({ piles, className }: { piles: Pile[]; className?: string }) {
  const worth = squareWorth(piles);
  return (
    <ol className={cn("@container grid auto-cols-fr grid-flow-col items-end", className)}>
      {piles.map((pile) => {
        const squares = Math.ceil(pile.value / worth);
        const open = Math.min(squares, Math.round((pile.open ?? 0) / worth));
        return (
          <li key={pile.id}>
            <span className="sr-only">{pile.text}</span>
            <span aria-hidden="true">
              {pile.mark || (
                <>
                  <span className={cn("block pb-1.5 leading-none tabular-nums", pile.current ? "text-lg font-bold" : "text-sm text-soft")}>
                    {pile.value}
                  </span>
                  <span className="flex max-w-20 flex-wrap-reverse gap-0.5 pr-2">
                    {Array.from({ length: squares }, (_, i) => (
                      <span
                        key={i}
                        className={cn("aspect-square w-[calc(20%-2px)] border border-spot", i < squares - open && "bg-spot")}
                      />
                    ))}
                  </span>
                </>
              )}
              <span className={cn("mt-1 block border-t pt-1.5 text-xs", pile.current ? "border-spot font-bold" : "border-rule text-soft")}>
                {pile.label}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
