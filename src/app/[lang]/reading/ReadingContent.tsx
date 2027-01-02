"use client";

import { useState, type MouseEvent } from "react";
import ContentsRow from "@/components/ContentsRow";
import PageHead from "@/components/PageHead";
import { Stamp } from "@/components/RedPen";
import Tally from "@/components/Tally";
import { cn } from "@/lib/cn";
import { count } from "@/lib/french";
import { LANGUAGES, langHref, type LanguageSegment } from "@/lib/language";
import { KEYS, storageGet, storageSet } from "@/lib/storage";
import { useStoredState } from "@/lib/use-client-state";
import TextView from "./TextView";
import { DIFFICULTY, glyphOf, newWords, type GradedText } from "./text";
import { useKnownWords } from "./useKnownWords";
import { useTextView } from "./useTextView";

const LEVELS = [1, 2, 3] as const;
const NONE_READ = new Set<string>();

/** The unread text to go to from another: the rest of its level, then the next level. */
function nextAfter(text: GradedText, texts: GradedText[], read: Set<string>): GradedText | undefined {
  // From this one on, then around: starting at the first every time sent the
  // reader back and forth between the same two texts.
  const at = texts.indexOf(text);
  const around = [...texts.slice(at + 1), ...texts.slice(0, at)].filter(({ id }) => !read.has(id));
  return around.find(({ level }) => level === text.level) ?? around.find(({ level }) => level === text.level + 1);
}

/** The graded texts of one edition: their contents, or the one named in the URL. */
export default function ReadingContent({ lang, gradedTexts }: { lang: LanguageSegment; gradedTexts: GradedText[] }) {
  const { id, asking, open, ask, leave } = useTextView();
  const [read, setRead, ready] = useStoredState(() => new Set(storageGet<string[]>(KEYS.readingCompleted, [])), NONE_READ);
  const [known, add] = useKnownWords();
  // As the settings ask. Hidden in one text, they are in the next.
  const [showReadings, setShowReadings] = useState(true);
  const { contentLang, marks } = LANGUAGES[lang];

  const text = gradedTexts.find((t) => t.id === id);
  if (text) {
    return (
      <TextView
        // One instance per text: the sentence reached in a long text does not
        // exist in a shorter one, and crashed the page.
        key={text.id}
        lang={lang}
        text={text}
        glyph={glyphOf(text, gradedTexts)}
        known={known}
        add={add}
        showReadings={showReadings}
        onReadings={() => setShowReadings((shown) => !shown)}
        isRead={read.has(text.id)}
        onRead={(isRead) => {
          const updated = new Set(read);
          if (isRead) updated.add(text.id);
          else updated.delete(text.id);
          setRead(updated);
          storageSet(KEYS.readingCompleted, [...updated]);
        }}
        textsRead={`${gradedTexts.filter((t) => read.has(t.id)).length} / ${gradedTexts.length}`}
        next={nextAfter(text, gradedTexts, read)}
        asking={asking}
        onAsk={ask}
        onLeave={leave}
        onOpen={open}
      />
    );
  }

  const current = ready ? gradedTexts.find((t) => !read.has(t.id)) : undefined;

  /** A plain click opens the text here; any other keeps what a link does (a new tab). */
  function follow(event: MouseEvent, textId: string) {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    open(textId);
  }

  return (
    <>
      <PageHead lang={lang} title="Lecture" sign="reading">
        {gradedTexts.length} textes, de facile à difficile. Chaque phrase s’écoute et se traduit.
      </PageHead>
      <div className="page">
        {LEVELS.map((level) => {
          const texts = gradedTexts.filter((t) => t.level === level);
          const done = texts.filter((t) => read.has(t.id)).length;
          return (
            <section key={level} className="mt-12 grid gap-x-12 gap-y-4 first:mt-0 md:grid-cols-[17rem_1fr]">
              <div className="md:sticky md:top-6 md:self-start lg:top-20">
                <h2 className="text-xl md:text-2xl">{DIFFICULTY[level]}</h2>
                <p className="mt-2 flex items-center gap-3 text-sm text-soft">
                  <Tally value={done} max={texts.length} />
                  {done > 0 ? `${done} / ${texts.length} lus` : count(texts.length, "texte")}
                </p>
              </div>
              <ol className="ruled">
                {texts.map((t, i) => {
                  const words = newWords(t.vocabulary, known).length;
                  const isRead = read.has(t.id);
                  return (
                    <li
                      key={t.id}
                      onClickCapture={(event) => follow(event, t.id)}
                      className={cn(t === current && "bg-wash max-md:-mx-(--gutter) max-md:px-(--gutter)")}
                    >
                      <ContentsRow
                        href={`${langHref(lang, "/reading")}#${t.id}`}
                        glyph={glyphOf(t, gradedTexts)}
                        contentLang={contentLang}
                        title={t.titleFr}
                        native={t.title}
                        note={count(t.sentences.length, "phrase") + (words ? `, ${count(words, "mot nouveau", "mots nouveaux")}` : "")}
                        tone={isRead ? "done" : "open"}
                        action={t === current ? "Lire" : undefined}
                        aside={
                          isRead && (
                            <>
                              <span className="sr-only">Lu</span>
                              <Stamp char={marks.stamp} lang={contentLang} tilt={[-8, 6, -3][i % 3]} size="2.75rem" />
                            </>
                          )
                        }
                      />
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
    </>
  );
}
