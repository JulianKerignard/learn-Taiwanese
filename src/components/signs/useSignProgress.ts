"use client";

import { useCallback } from "react";
import { recordSign, type SignAnswer, type SignProgress } from "@/lib/mastery";
import { storageGet, storageSet } from "@/lib/storage";
import { useStoredState } from "@/lib/use-client-state";

const EMPTY: SignProgress = {};
const clock = () => Date.now();

/** The mastery of a course's signs, as stored under `key`, and how to add an answer to it. */
export function useSignProgress(key: string) {
  const read = useCallback(() => storageGet<SignProgress>(key, EMPTY), [key]);
  const [progress, setProgress, ready] = useStoredState(read, EMPTY);
  const record = useCallback(
    (answer: SignAnswer) => {
      // From the store, not from this tab's state: another tab or a sync may
      // have written since, and its answers would be erased.
      const next = recordSign(read(), answer, clock());
      storageSet(key, next);
      setProgress(next);
    },
    [key, read, setProgress]
  );
  return { progress, ready, record };
}
