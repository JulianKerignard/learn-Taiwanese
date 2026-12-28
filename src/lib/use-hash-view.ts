"use client";

import { useCallback, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange);
  window.addEventListener("popstate", onChange);
  window.addEventListener("hashchange", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("popstate", onChange);
    window.removeEventListener("hashchange", onChange);
  };
}

/** For whoever changes the address without an event. */
export const notifyHashView = () => listeners.forEach((listener) => listener());

/** The view named in the URL right now. Browser only: read it from useClientState() or an event. */
export function currentHashView(): string | null {
  try {
    return decodeURIComponent(window.location.hash.slice(1)) || null;
  } catch {
    return null;
  }
}

/**
 * Which item of a list page is open (a text, a lesson), kept in the URL hash.
 *
 * Opened from component state alone, an item had no address: Back left the
 * whole page instead of returning to the list, and a refresh lost the item.
 * Opening adds one history entry; moving from item to item replaces it, so one
 * Back always means "the list". The prerender knows no hash and renders the list.
 */
export function useHashView(): [id: string | null, open: (id: string | null) => void] {
  const id = useSyncExternalStore(subscribe, currentHashView, () => null);

  const open = useCallback((next: string | null) => {
    const { pathname, search } = window.location;
    const pushed = (window.history.state as { hashView?: boolean } | null)?.hashView === true;
    if (next !== null) {
      const url = `${pathname}${search}#${encodeURIComponent(next)}`;
      if (currentHashView() !== null) window.history.replaceState({ hashView: pushed }, "", url);
      else window.history.pushState({ hashView: true }, "", url);
      window.scrollTo(0, 0);
    } else if (pushed) {
      window.history.back(); // popstate notifies, and the browser restores the list's scroll
      return;
    } else {
      window.history.replaceState(null, "", `${pathname}${search}`);
      window.scrollTo(0, 0);
    }
    notifyHashView();
  }, []);

  return [id, open];
}
