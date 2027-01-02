"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Cross, Tick } from "@/components/RedPen";

/**
 * The answers of a question. Keys 1 to 9 pick one, so a review can be done from
 * the keyboard; the digit is printed on each where there is one.
 */
export function Choices({ children, className, columns = 1 }: { children: ReactNode; className?: string; columns?: 1 | 2 }) {
  const group = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey || !/^[1-9]$/.test(event.key)) return;
      if ((event.target as HTMLElement).closest("input, textarea, select")) return;
      const choice = group.current?.querySelectorAll<HTMLButtonElement>("button[data-choice]")[Number(event.key) - 1];
      if (choice && !choice.disabled) choice.click();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div ref={group} className={cn("grid w-full gap-2.5", columns === 2 && "sm:grid-cols-2", className)}>
      {children}
    </div>
  );
}

export type ChoiceState = "idle" | "picked" | "right" | "wrong" | "rest";

/** The state of an answer once `picked` is known, and before. */
export const verdict = (option: string, right: string, picked: string | undefined): ChoiceState =>
  picked === undefined ? "idle" : option === right ? "right" : option === picked ? "wrong" : "rest";

const LOOK: Record<ChoiceState, string> = {
  idle: "border-soft/50 bg-white hover:border-spot",
  picked: "border-spot bg-wash ring-1 ring-spot ring-inset",
  right: "border-ok bg-ok-wash text-ok",
  wrong: "border-pen bg-pen-wash text-pen",
  rest: "border-rule text-soft",
};

/**
 * One answer. After the verdict: `right` for the good one, `wrong` for the one
 * picked by mistake, `rest` for the others; `picked` is a choice that can still
 * change (a mock test).
 */
export function Choice({
  state = "idle",
  digit,
  lang,
  disabled,
  onClick,
  aside,
  children,
  className,
}: {
  state?: ChoiceState;
  /** Its place in the list, from 1: the key that picks it. */
  digit?: number;
  /** Set when the answer is in the language being learned. */
  lang?: string;
  disabled?: boolean;
  onClick: () => void;
  /** A control beside the answer (audio): never inside, a button cannot hold a button. */
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 items-center rounded-md border-[1.5px] transition-colors", LOOK[state], className)}>
      <button
        type="button"
        data-choice=""
        aria-pressed={state === "picked" || undefined}
        disabled={disabled}
        onClick={onClick}
        className="flex min-h-14 min-w-0 flex-1 cursor-pointer items-center gap-3 px-4 py-2.5 text-left font-semibold disabled:cursor-default"
      >
        {digit !== undefined && (
          <span aria-hidden="true" className="hidden w-3 shrink-0 text-sm font-normal opacity-70 tabular-nums [@media(hover:hover)]:block">
            {digit}
          </span>
        )}
        <span className={cn("min-w-0 flex-1 wrap-break-word", lang && "chinese text-xl")} lang={lang}>
          {children}
        </span>
        {state === "right" && <Tick />}
        {state === "wrong" && <Cross />}
      </button>
      {aside}
    </div>
  );
}
