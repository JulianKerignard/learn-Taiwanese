"use client";

import { useEffect, useState, type ReactNode } from "react";
import AudioButton from "@/components/AudioButton";
import { useContentLang } from "@/components/ContentLanguage";
import Mixed from "@/components/Mixed";
import Question, { Thumb } from "@/components/Question";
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
  above,
  words,
  last,
  onDone,
  onExit,
}: {
  title: string;
  above?: ReactNode;
  words: WordToRead[];
  /** What follows the last word. */
  last: string;
  onDone: () => void;
  onExit: () => void;
}) {
  const contentLang = useContentLang();
  const [index, setIndex] = useState(0);
  const [read, setRead] = useState(false);
  const word = words[index];

  // Each has a speaker.
  useEffect(() => {
    prefetchSpeech(words.map(({ term }) => term));
  }, [words]);

  function next() {
    if (!read) return setRead(true);
    if (index + 1 >= words.length) return onDone();
    setRead(false);
    setIndex(index + 1);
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
        {above}
        <Question
          title="Lis ce mot à voix haute"
          answer={
            <>
              <div aria-live="polite">
                {read && (
                  <div className="flex items-center gap-5">
                    <AudioButton text={word.term} size="lg" />
                    <p>
                      <strong className="block text-2xl md:text-3xl">{word.romaji}</strong>
                      <Mixed>{word.french}</Mixed>
                    </p>
                  </div>
                )}
              </div>
              <Thumb>
                {/* One button throughout: the focus stays on it. */}
                <button type="button" data-next="" onClick={next} className="btn-primary max-md:w-full">
                  {!read ? "Voir la réponse" : index + 1 < words.length ? "Mot suivant" : last}
                </button>
              </Thumb>
            </>
          }
        >
          <Squares text={word.term} lang={contentLang} size="9rem" />
        </Question>
      </Stage>
    </>
  );
}
