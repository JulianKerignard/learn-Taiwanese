"use client";

import { useCallback, useEffect } from "react";
import { useClientState } from "@/lib/use-client-state";

/** The sign the current history entry shows on a sheet. Browser only. */
export const sheetSign = (): string | null =>
  (window.history.state as { sheet?: string | null } | null)?.sheet ?? null;

if (typeof window !== "undefined") {
  // Undoes what show() sets on the entry under a sheet, once the browser has gone back to it.
  window.addEventListener("popstate", () =>
    requestAnimationFrame(() => {
      window.history.scrollRestoration = "auto";
    })
  );
}

/**
 * The sign looked up in a wall, and how to look up another, or none. Its sheet
 * takes one history entry: Back puts the sheet away instead of leaving the page,
 * and a reload finds it again. Not in the URL, where lessons are: a view opened
 * there starts at the top of the page, and a wall has to stay where it is.
 */
export function useSheetSign(): [sign: string | null, show: (sign: string | null) => void] {
  const [sign, setSign] = useClientState(sheetSign, null);

  useEffect(() => {
    const onPop = () => setSign(sheetSign());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [setSign]);

  const show = useCallback(
    (next: string | null) => {
      const { history } = window;
      const shown = sheetSign();
      setSign(next);
      if (shown !== null) {
        history.replaceState({ ...history.state, sheet: next }, "");
        // Its entry goes with the sheet, once: a second tap finds it already cleared.
        if (next === null) history.back();
      } else if (next !== null) {
        // The wall may be scrolled under the sheet: going back to this entry
        // must not bring it back to where the sheet was opened.
        history.scrollRestoration = "manual";
        history.pushState({ sheet: next }, "");
        history.scrollRestoration = "auto";
      }
    },
    [setSign]
  );

  return [sign, show];
}
