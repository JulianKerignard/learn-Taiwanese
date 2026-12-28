"use client";

import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * One question of a review, a quiz or a test: what is asked on the left, what
 * the learner does about it on the right; one above the other on a phone.
 */
export default function Question({
  title,
  children,
  answer,
  className,
}: {
  /** The question itself, as a sentence: "Que veut dire ce mot ?". */
  title: ReactNode;
  /** What it is about: the word, the sound, the sentence. */
  children?: ReactNode;
  answer: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("grid gap-x-16 gap-y-6 md:grid-cols-2", className)}>
      <div className="flex min-w-0 flex-col gap-4">
        <h2 className="text-lg md:text-xl">{title}</h2>
        {children}
      </div>
      <div className="flex min-w-0 flex-col gap-6 md:pt-1">{answer}</div>
    </div>
  );
}

/** A double tap: under this, in milliseconds, the second one was not meant for what has just appeared. */
const DOUBLE_TAP = 400;

/**
 * The step after an answer. On a phone it is pinned under the thumb, above the
 * tab bar if there is one: the answers may run past the screen. Not for the
 * action of a page to read, which comes after the text: pinned, it hides it.
 */
export function Thumb({ children, className }: { children: ReactNode; className?: string }) {
  const shownAt = useRef(0);
  useEffect(() => {
    shownAt.current = performance.now();
  }, []);

  /** `detail` is 0 for a key, which never lands here by accident. */
  function guard(event: MouseEvent) {
    if (event.detail === 0 || performance.now() - shownAt.current > DOUBLE_TAP) return;
    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <div
      onClickCapture={guard}
      className={cn(
        "max-md:fixed max-md:inset-x-0 max-md:bottom-(--bar) max-md:z-30 max-md:border-t max-md:border-rule max-md:bg-white max-md:px-(--gutter) max-md:pt-3 max-md:pb-[max(0.75rem,env(safe-area-inset-bottom)-var(--bar))]",
        className
      )}
    >
      {children}
    </div>
  );
}
