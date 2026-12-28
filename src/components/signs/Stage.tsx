"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * What a sitting shows under its head. Each step starts at its top, with the
 * focus (the button that led to it has left the page), and Enter presses its
 * `data-next` button wherever the focus is.
 *
 * The page around it hides its own head and tabs while a stage is up: WHILE_ON_STAGE.
 */
export default function Stage({
  at,
  className,
  children,
}: {
  at: string | number;
  className?: string;
  children: ReactNode;
}) {
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    // A field that takes the focus as it appears keeps it.
    if (!stage.current?.contains(document.activeElement)) stage.current?.focus({ preventScroll: true });
  }, [at]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== "Enter" || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as HTMLElement).closest("a, button, input")) return;
      stage.current?.querySelector<HTMLElement>("[data-next]")?.click();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div ref={stage} tabIndex={-1} data-stage="" className={cn("page focus-visible:outline-none max-md:pt-6", className)}>
      {children}
    </div>
  );
}

/** For what a sitting replaces, inside a `group/page`. Hidden rather than unmounted: the tabs keep their place and focus. */
export const WHILE_ON_STAGE = "group-has-[[data-stage]]/page:hidden";
