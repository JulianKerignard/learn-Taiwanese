"use client";

import { KEYS, storageGet } from "@/lib/storage";
import { useStoredState } from "@/lib/use-client-state";

/** The learner's best at the timed quiz, once there is one. */
export default function SpeedRecord() {
  const [record] = useStoredState(() => storageGet<number>(KEYS.speedRecord, 0), 0);
  return record > 0 && <p className="mt-1 text-soft">Ton record&nbsp;:{" "}{record} points.</p>;
}
