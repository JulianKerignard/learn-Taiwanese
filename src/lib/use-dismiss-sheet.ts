"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";

/**
 * Ways out of a detail sheet besides its cross. On a phone the sheet covers
 * more than half the screen, tabs included: Escape closes it, and so does a tap
 * beside it. On a wide screen it is a side panel, which a click elsewhere
 * leaves alone. Returns the ref to put on the sheet, and the closer, which hands
 * focus back to the item shown. `onClose` must be stable.
 */
export function useDismissSheet(
  open: boolean,
  onClose: () => void
): [sheet: RefObject<HTMLElement | null>, dismiss: () => void] {
  const sheet = useRef<HTMLElement>(null);

  const dismiss = useCallback(() => {
    const el = sheet.current;
    if (el?.contains(document.activeElement)) {
      el.parentElement?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus({ preventScroll: true });
    }
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    // A click, not a pointerdown: scrolling the list behind must not close it.
    const onClick = (e: MouseEvent) => {
      const el = sheet.current;
      if (!el || getComputedStyle(el).position !== "fixed") return;
      // composedPath: a button of the sheet may be gone once its click lands.
      if (e.composedPath().includes(el)) return;
      // Another item of the list replaces the content instead.
      if ((e.target as Element).closest?.("[aria-pressed]")) return;
      dismiss();
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [open, dismiss]);

  return [sheet, dismiss];
}
