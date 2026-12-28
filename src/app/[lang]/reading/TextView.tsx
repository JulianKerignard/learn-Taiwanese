"use client";

import { useState, type ComponentProps } from "react";
import { LANGUAGES } from "@/lib/language";
import OpenText from "./OpenText";
import Questions, { type Marked } from "./Questions";
import QuestionsCopy from "./QuestionsCopy";
import type { ReadingSentence } from "./text";

/**
 * A text, the questions on it, then their copy, one at a time. The copy stands
 * where the text does until the reader asks for it again: only the questions
 * have an address of their own.
 */
export default function TextView({
  asking,
  textsRead,
  onAsk,
  onLeave,
  ...page
}: ComponentProps<typeof OpenText> & {
  /** The questions are open. */
  asking: boolean;
  onLeave: () => void;
  textsRead: string;
}) {
  const { lang, text, glyph, isRead, onRead, next, onOpen } = page;
  /** The sentences to go over again, when the questions are not on the whole text. */
  const [about, setAbout] = useState<ReadingSentence[]>();
  const [copy, setCopy] = useState<Marked | null>(null);

  function ask(sentences?: ReadingSentence[]) {
    setAbout(sentences);
    onAsk();
  }

  function reread() {
    setCopy(null);
    window.scrollTo(0, 0);
  }

  if (asking) {
    return (
      <Questions
        text={text}
        contentLang={LANGUAGES[lang].contentLang}
        about={about}
        onRead={() => onRead(true)}
        onDone={(marked) => {
          setCopy(marked);
          onLeave();
        }}
        onExit={() => {
          setCopy(null);
          onLeave();
        }}
      />
    );
  }
  if (copy) {
    return (
      <QuestionsCopy
        lang={lang}
        text={text}
        glyph={glyph}
        marked={copy}
        isRead={isRead}
        textsRead={textsRead}
        next={next}
        onReread={reread}
        onRedo={ask}
        onOpen={onOpen}
      />
    );
  }
  return <OpenText {...page} onAsk={() => ask()} />;
}
