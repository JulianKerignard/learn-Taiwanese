import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

/* What the three games are played with. The games page draws its samples with
   the same pieces: what a visitor sees there is what they will play. */

export interface Pair {
  /** Row of the word, on the left. */
  from: number;
  /** Row of the translation, on the right. */
  to: number;
  wrong?: boolean;
}

/**
 * Two columns to link with a pen, dot to dot. The rows share one height, so a
 * stroke knows where to land without anything being measured.
 */
export function LinkBoard({
  rows,
  pairs,
  className,
  children,
}: {
  rows: number;
  pairs: Pair[];
  className?: string;
  /** The cells, each at its `gridArea`: `linkCell()`. */
  children: ReactNode;
}) {
  return (
    <div className={cn("relative grid auto-rows-fr", className)}>
      {children}
      {/* No viewBox: percentages reach the corners, and nothing is stretched. */}
      <svg
        className="pointer-events-none col-start-2 size-full overflow-visible"
        style={{ gridRow: `1 / span ${rows}` }}
        strokeWidth="3"
        strokeLinecap="round"
        aria-hidden="true"
      >
        {pairs.map(({ from, to, wrong }) => (
          <line
            key={`${from}-${to}`}
            x1="0"
            y1={middle(from, rows)}
            x2="100%"
            y2={middle(to, rows)}
            pathLength={1}
            className={cn("drawn [animation-duration:300ms]", wrong ? "stroke-pen" : "stroke-spot")}
          />
        ))}
      </svg>
    </div>
  );
}

const middle = (row: number, rows: number) => `${((row + 0.5) / rows) * 100}%`;

export const linkCell = (side: "left" | "right", row: number): CSSProperties => ({
  gridColumn: side === "left" ? 1 : 3,
  gridRow: row + 1,
});

/** Where a stroke starts and lands: on the edge of the cell, halfway down. */
export function Dot({ side, className }: { side: "left" | "right"; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "absolute top-1/2 z-10 size-3.5 -translate-y-1/2 rounded-full border-2 border-current transition-colors",
        side === "left" ? "-right-[7px]" : "-left-[7px]",
        className
      )}
    />
  );
}

/** Time left as a line of squares, one a second, in the colour of the text. */
export function Countdown({ left, total, className }: { left: number; total: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid grid-cols-[repeat(30,1fr)] border-t border-l border-current/40 md:grid-cols-[repeat(60,1fr)]",
        className
      )}
    >
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={cn(
            "aspect-square border-r border-b border-current/40 bg-clip-content p-px transition-colors md:p-0.5",
            i < left && "bg-current"
          )}
        />
      ))}
    </span>
  );
}

/** 正 in writing order, in a square of 100. */
const STROKES = ["M18 20L84 18", "M51 19L51 84", "M52 50L79 48", "M27 44L28 85", "M7 87L94 85"];

/**
 * Mistakes counted the way both countries count: one stroke of 正 each, five to
 * a character. The strokes still to come are printed, to be traced.
 */
export function StrokeCount({ count, max, size, className }: { count: number; max: number; size: string; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("squares", className)} style={{ "--cell": size } as CSSProperties}>
      {Array.from({ length: Math.ceil(max / 5) }, (_, square) => (
        <span key={square}>
          <svg viewBox="0 0 100 100" className="relative size-[76%]" fill="none" strokeWidth="8" strokeLinecap="round">
            {STROKES.slice(0, max - square * 5).map((d, i) => (
              <g key={d}>
                <path d={d} className="stroke-rule" />
                {square * 5 + i < count && (
                  <path d={d} pathLength={1} className="drawn stroke-pen [animation-duration:350ms]" />
                )}
              </g>
            ))}
          </svg>
        </span>
      ))}
    </span>
  );
}
