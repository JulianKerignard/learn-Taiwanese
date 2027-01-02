import type { ReactNode } from "react";
import { Tick } from "@/components/RedPen";
import { cn } from "@/lib/cn";

/** Puts words in the cards, then says that they are there. Kept as a button once pressed: it holds the focus. */
export default function CardsButton({
  done,
  onClick,
  primary,
  className,
  children,
}: {
  /** They are in the cards. */
  done: boolean;
  onClick: () => void;
  primary?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-disabled={done}
      onClick={() => !done && onClick()}
      className={cn(done ? "flex min-h-12 items-center gap-2 font-semibold" : primary ? "btn-primary" : "btn-secondary", className)}
    >
      {done && <Tick />}
      {children}
    </button>
  );
}
