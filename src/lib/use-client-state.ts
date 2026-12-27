"use client";

import { useCallback, useState, useSyncExternalStore, type Dispatch, type SetStateAction } from "react";
import { KEYS } from "@/lib/storage";

const subscribeNever = () => () => {};

/**
 * False while rendering on the server and during hydration, true on every
 * client render after that — including the very first render of a component
 * mounted by a client-side navigation, which has no prerendered HTML to match.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(subscribeNever, () => true, () => false);
}

/**
 * State whose initial value only the browser can produce: localStorage, a
 * feature check, a random draw.
 *
 * The prerender carries `fallback`; `read` runs once hydration is over, and
 * again whenever `key` changes (a new lesson in a reused page component).
 * Unlike a setState in a mount effect, the read happens during render: React
 * re-renders before committing instead of painting the fallback first, and a
 * client-side navigation reads it on the very first render.
 *
 * `ready` is false exactly while `value` is still the fallback — the signal
 * to keep reader-specific UI (counters, locks, "commence ton parcours") out of
 * the prerendered markup rather than presenting an empty store as a measurement.
 */
export function useClientState<T>(
  read: () => T,
  fallback: T,
  key = ""
): [value: T, setValue: Dispatch<SetStateAction<T>>, ready: boolean] {
  const hydrated = useHydrated();
  const [state, setState] = useState<{ key: string | null; value: T }>(() =>
    hydrated ? { key, value: read() } : { key: null, value: fallback }
  );

  let current = state;
  if (hydrated && state.key !== key) {
    // Adjusting state while rendering: React discards this render's output and
    // renders again with the stored value before anything reaches the screen.
    current = { key, value: read() };
    setState(current);
  }

  const setValue = useCallback<Dispatch<SetStateAction<T>>>((action) => {
    setState((prev) => ({
      key: prev.key,
      value: typeof action === "function" ? (action as (prev: T) => T)(prev.value) : action,
    }));
  }, []);

  return [current.value, setValue, current.key !== null];
}

let storageVersion = 0;
const storageListeners = new Set<() => void>();
if (typeof window !== "undefined") {
  // Fired by the browser for a write made in another tab, and by sync.ts when a
  // pull changed this one. A tab's own writes never trigger it.
  window.addEventListener("storage", (event) => {
    // Saved every second of a mock test, and shown nowhere else.
    if (event.key?.endsWith(KEYS.testDraft)) return;
    storageVersion += 1;
    for (const listener of storageListeners) listener();
  });
}

function subscribeStorage(listener: () => void): () => void {
  storageListeners.add(listener);
  return () => {
    storageListeners.delete(listener);
  };
}

/**
 * useClientState for a value read from localStorage and shown as it stands:
 * read again when a sync or another tab changes the store. Not for a sitting in
 * progress (a review queue, a quiz), which must not be redrawn mid-way.
 */
export function useStoredState<T>(read: () => T, fallback: T) {
  const version = useSyncExternalStore(subscribeStorage, () => storageVersion, () => 0);
  return useClientState(read, fallback, String(version));
}
