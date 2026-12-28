"use client";

import { useEffect, useRef, useState } from "react";
import AudioButton from "@/components/AudioButton";
import { useContentLang } from "@/components/ContentLanguage";
import Mixed from "@/components/Mixed";
import Question from "@/components/Question";
import SittingHead from "@/components/SittingHead";
import Squares from "@/components/Squares";
import { prefetchSpeech } from "@/lib/tts";
import Stage from "./Stage";

interface WordToRead {
  term: string;
  romaji: string;
  french: string;
}

/** Words to read aloud, one at a time: the answer comes when it is asked for, and is not marked. */
export default function WordReader({
  title,
  words,
  index,
  last,
  onIndex,
  onDone,
  onExit,
}: {
  title: string;
  words: WordToRead[];
  index: number;
  /** What follows the last word. */
  last: string;
  onIndex: (index: number) => void;
  onDone: () => void;
  onExit: () => void;
}) {
  const contentLang = useContentLang();
  const [read, setRead] = useState(false);
  const readAt = useRef(0);
  const word = words[index];

  // Each has a speaker.
  useEffect(() => {
    prefetchSpeech(words.map(({ term }) => term));
  }, [words]);

  function next() {
    const now = performance.now();
    if (!read) {
      readAt.current = now;
      return setRead(true);
    }
    // The second tap of a double one: the answer has only just appeared.
    if (now - readAt.current < 400) return;
    if (index + 1 >= words.length) return onDone();
    setRead(false);
    onIndex(index + 1);
  }

  return (
    <>
      <SittingHead
        title={title}
        exit={onExit}
        written={words.slice(0, index).map(({ term }) => [...term][0])}
        total={words.length}
        unit="Mot"
        lang={contentLang}
      />
      <Stage at={index}>
        <Question
          title="Lis ce mot à voix haute"
          answer={
            <>
              {/* Its place is kept: the button does not move under the thumb. */}
              <div aria-live="polite" className="flex min-h-18 items-center gap-5">
                {read && (
                  <>
                    <AudioButton text={word.term} size="lg" />
                    <p>
                      <strong className="block text-2xl md:text-3xl">{word.romaji}</strong>
                      <Mixed>{word.french}</Mixed>
                    </p>
                  </>
                )}
              </div>
              {/* One button throughout: the focus stays on it. */}
              <button type="button" data-next="" onClick={next} className="btn-primary md:self-start">
                {!read ? "Voir la réponse" : index + 1 < words.length ? "Mot suivant" : last}
              </button>
            </>
          }
        >
          <Squares text={word.term} lang={contentLang} size="9rem" />
        </Question>
      </Stage>
    </>
  );
}
