import type { ReactNode } from "react";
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

/**
 * The step after the answer. On a phone it is pinned under the thumb, above the
 * tab bar if there is one: the answers may run past the screen.
 */
export function Thumb({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "max-md:fixed max-md:inset-x-0 max-md:bottom-(--bar) max-md:z-30 max-md:border-t max-md:border-rule max-md:bg-white max-md:px-(--gutter) max-md:pt-3 max-md:pb-[max(0.75rem,env(safe-area-inset-bottom)-var(--bar))]",
        className
      )}
    >
      {children}
    </div>
  );
}
