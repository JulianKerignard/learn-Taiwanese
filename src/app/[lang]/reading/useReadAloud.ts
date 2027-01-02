"use client";

import { useEffect, useRef, useState } from "react";
import { prefetchSpeech, speak, stopSpeech, warmSpeech } from "@/lib/tts";

/** Slower than a word on its own: a sentence leaves less time to follow. */
const RATE = 0.75;

/** Reads sentences one after the other. Another sound, or leaving the text, stops it. */
export function useReadAloud(sentences: string[]) {
  const [heard, setHeard] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  /** Bumped by every start and stop: a reading that no longer holds it has been stopped. */
  const run = useRef(0);

  useEffect(() => {
    warmSpeech();
    return () => {
      run.current += 1;
      stopSpeech();
    };
  }, []);

  function stop() {
    run.current += 1;
    setHeard(null);
    stopSpeech();
  }

  async function play(from: number, to: number) {
    const id = ++run.current;
    setFailed(false);
    for (let i = from; i <= to; i += 1) {
      setHeard(i);
      if (i < to) prefetchSpeech([sentences[i + 1]], RATE);
      const done = (await speak(sentences[i], RATE).catch(() => false)) === true;
      if (run.current !== id) return;
      if (!done) {
        setFailed(true);
        break;
      }
    }
    setHeard(null);
  }

  /** Has a sentence ready for the tap that will ask to hear it. */
  const prepare = (sentence: number) => prefetchSpeech([sentences[sentence]], RATE);

  return { heard, failed, play, stop, prepare };
}
