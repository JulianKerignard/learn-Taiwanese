"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { useContentLang } from "@/components/ContentLanguage";
import { cn } from "@/lib/cn";

/**
 * The sign picked in a wall (see useSheetSign), on a sheet over the bottom of
 * the screen: printed large on the right, as on the head of a page, with what
 * there is to know about it. Shares its parent with the wall: closing it hands
 * the focus back to the square.
 */
export default function SignSheet({
  sign,
  title,
  onClose,
  children,
}: {
  sign: string | undefined;
  /** What the sign says: its reading, its meaning, how well it is known. */
  title: ReactNode;
  onClose: () => void;
  children: ReactNode;
}) {
  const contentLang = useContentLang();
  const sheet = useRef<HTMLElement>(null);
  const picked = useRef<HTMLElement>(null);
  const open = !!sign;

  useEffect(() => {
    const el = sheet.current;
    if (!el) return;
    if (!sign) {
      // Closed from inside, or by Back.
      if (el.contains(document.activeElement)) picked.current?.focus({ preventScroll: true });
      return;
    }
    const square = el.parentElement?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!square) return;
    picked.current = square;
    el.scrollTo(0, 0);
    // The square stays in sight, over the sheet.
    square.style.scrollMarginBottom = `${window.innerHeight - el.getBoundingClientRect().top + 12}px`;
    square.scrollIntoView({ block: "nearest", behavior: "smooth" });
    // Picked from the sheet, where the button that did it is gone.
    if (document.activeElement === document.body) square.focus({ preventScroll: true });
  }, [sign]);

  // The sheet covers more than half of a phone, tabs included: a tap beside it is a way out.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    // A click, not a pointerdown: scrolling the wall must not close the sheet.
    const onClick = ({ target }: MouseEvent) => {
      const inSheet = sheet.current?.contains(target as Node);
      // Another square changes what the sheet shows; a link leaves the page, and going back would call it off.
      if (!inSheet && !(target as Element).closest("[aria-pressed], a[href]")) onClose();
    };
    window.addEventListener("keydown", onKey);
    // Captured: the tab tapped may take the wall away.
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick, true);
    };
  }, [open, onClose]);

  const chars = [...(sign ?? "")];
  return (
    <aside
      ref={sheet}
      aria-live="polite"
      aria-label={sign && `Le signe ${sign}`}
      className={cn("fixed inset-x-0 bottom-(--bar) z-30 max-h-[64svh] overflow-y-auto bg-spot", !open && "hidden")}
    >
      <div className="sheet [--rule:rgb(255_255_255/0.45)]">
        {/* Desktop: three columns of squares, five, then the sign on the last two. */}
        <div className="sheet-in grid min-h-[calc(var(--cell)*2)] grid-cols-[minmax(0,1fr)_calc(var(--cell)*2)] pb-6 pl-(--gutter) md:grid-cols-[3fr_5fr_2fr] md:pb-0 md:pl-0">
          <div className="flex min-w-0 flex-col items-start pt-4 pr-4 md:pb-6">
            <button
              type="button"
              onClick={onClose}
              className="tap-target mb-5 -ml-1 flex cursor-pointer items-center gap-1 text-sm font-semibold hover:underline hover:underline-offset-4"
            >
              <svg viewBox="0 0 24 24" className="size-5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
              Fermer
            </button>
            {title}
          </div>
          <span
            aria-hidden="true"
            lang={contentLang}
            className="squares squares-sheet max-md:border-r-0 *:size-(--sign) *:text-[length:calc(var(--sign)*0.8)] md:col-start-3"
            style={{ "--sign": `calc(var(--cell) * ${2 / (chars.length || 1)})` } as CSSProperties}
          >
            {chars.map((char, i) => (
              <span key={i}>{char}</span>
            ))}
          </span>
          <div className="max-md:col-span-2 max-md:pt-4 max-md:pr-(--gutter) md:col-start-2 md:row-start-1 md:py-6 md:pr-8">{children}</div>
        </div>
      </div>
    </aside>
  );
}
