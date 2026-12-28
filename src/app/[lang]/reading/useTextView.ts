"use client";

import { useLayoutEffect } from "react";
import { useHashView } from "@/lib/use-hash-view";

const QUESTIONS = "/questions";

/**
 * What the page shows: its list, a text (`#id`), or the questions on that text
 * (`#id/questions`). They lie one step further than the text, so that Back goes
 * from the questions to the text, then to the list.
 */
export function useTextView() {
  const [view, open] = useHashView();
  const asking = view !== null && view.endsWith(QUESTIONS);
  const id = asking ? view.slice(0, -QUESTIONS.length) : view;

  // However the questions are left, what comes after them starts at its top.
  useLayoutEffect(() => {
    if (asking) return () => window.scrollTo(0, 0);
  }, [asking]);

  function ask() {
    if (id === null) return;
    const { history } = window;
    // Coming back, the browser would first show the text where it was left.
    history.scrollRestoration = "manual";
    // open() would write the questions over the text's own step.
    history.pushState({ hashView: true }, "", `#${encodeURIComponent(id)}${QUESTIONS}`);
    history.scrollRestoration = "auto";
    window.dispatchEvent(new Event("hashchange"));
    window.addEventListener("hashchange", () => (history.scrollRestoration = "auto"), { once: true });
  }

  /** From the questions to what they were asked from. */
  function leave() {
    if (window.history.state?.hashView) window.history.back();
    // Opened at this address: no text lies behind.
    else open(id);
  }

  return { id, asking, open, ask, leave };
}
