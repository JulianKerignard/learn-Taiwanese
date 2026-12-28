"use client";

import { useState, type ReactNode } from "react";
import AudioButton from "@/components/AudioButton";
import { useContentLang } from "@/components/ContentLanguage";
import Mixed from "@/components/Mixed";
import type { AccentGroup, AccentWord } from "@/data/ja/pitch-accent";
import { cn } from "@/lib/cn";
import { useDisplayMode } from "@/lib/display";
import { PITCH_LABELS, splitMora } from "@/lib/japanese";
import { PATTERNS } from "./accent";
import PitchWord from "./PitchWord";

/** The four places of the drop, one under the other, then each with its words. */
export default function AccentPatterns({ groups, after, toggle }: { groups: AccentGroup[]; after: string; toggle: ReactNode }) {
  const ordered = PATTERNS.map((id) => groups.find((group) => group.id === id)!);
  // One word of three morae each, so that they line up.
  const models = ordered.map((group) => group.words.find((word) => splitMora(word.reading).length === 3)!);
  const [, , silent, flat] = models;

  return (
    <>
      <div className="grid gap-x-12 gap-y-6 lg:grid-cols-[17rem_1fr] lg:grid-rows-[auto_1fr]">
        <div className="max-w-[54ch]">
          <h2 className="text-xl md:text-2xl">Un trait où la voix est haute</h2>
          <p className="mt-2">
            <Mixed>Une case par more, c’est-à-dire par kana : きょ n’en fait qu’une. Le trait tombe avec la voix.</Mixed>
          </p>
        </div>
        <ul className="[--cell:3.5rem] md:[--cell:5.5rem] lg:col-start-2 lg:row-span-2 lg:row-start-1">
          {ordered.map((group, i) => (
            <Model key={group.id} group={group} word={models[i]} after={after} />
          ))}
        </ul>
        <div className="max-w-[54ch]">
          <p aria-live="polite">
            <Mixed>
              {after
                ? `Sans ${after}, ${silent.term} et ${flat.term} se disent pareil.`
                : `Seuls, ${silent.term} et ${flat.term} se disent pareil : la chute de ${silent.term} ne s’entend que sur ce qui suit.`}
            </Mixed>
          </p>
          <div className="mt-4">{toggle}</div>
        </div>
      </div>

      {ordered.map((group) => (
        <section key={group.id} className="mt-14 grid gap-x-12 gap-y-4 md:grid-cols-[17rem_1fr]">
          <div>
            <h2 className="text-xl md:text-2xl">{PITCH_LABELS[group.id].fr}</h2>
            <PatternNames group={group} />
            <p className="mt-2">
              <Mixed>{group.description}</Mixed>
            </p>
          </div>
          <ul className="grid min-w-0 grid-cols-1 gap-x-12 [--cell:min(2.5rem,20vw_-_2rem)] md:[--cell:2.75rem] lg:grid-cols-2">
            {group.words.map((word) => (
              <Word key={word.term} word={word} after={after} />
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

/** 頭高 atamadaka: the explanations use both. */
function PatternNames({ group }: { group: AccentGroup }) {
  const lang = useContentLang();
  return (
    <p className="text-soft">
      <span className="chinese text-lg" lang={lang}>
        {PITCH_LABELS[group.id].ja}
      </span>{" "}
      {group.id}
    </p>
  );
}

/** The whole row is the button: what it holds is laid over it. */
const WHOLE_ROW = "absolute inset-0 size-auto items-start justify-end rounded-none pr-1 after:inset-0";

function Model({ group, word, after }: { group: AccentGroup; word: AccentWord; after: string }) {
  const lang = useContentLang();
  const [heard, setHeard] = useState(0);
  return (
    <li className="relative -mt-px flex flex-wrap items-end" onClickCapture={() => setHeard(heard + 1)}>
      <AudioButton text={word.term + after} className={cn(WHOLE_ROW, "pt-5 md:items-end md:pt-0 md:pb-[calc((var(--cell)-1.5rem)/2)]")} />
      <p className="pointer-events-none relative max-md:w-full max-md:pt-5 max-md:pb-1 md:flex md:h-(--cell) md:w-36 md:flex-col md:justify-center">
        <strong className="md:text-lg md:leading-tight">{PITCH_LABELS[group.id].fr}</strong>{" "}
        <span className="chinese text-lg text-soft md:text-xl" lang={lang}>
          {PITCH_LABELS[group.id].ja}
        </span>
      </p>
      <PitchWord key={heard} {...word} after={after} ruled fresh={heard > 0} className="pointer-events-none relative" />
      <p className="pointer-events-none relative flex h-(--cell) flex-1 flex-col justify-center pl-4 leading-snug md:pl-6">
        <span className="chinese block text-xl leading-tight md:text-3xl" lang={lang}>
          {word.term}
          <span className="text-soft">{after}</span>
        </span>
        <span className="max-md:text-sm">
          <Mixed>{word.french}</Mixed>
        </span>
      </p>
    </li>
  );
}

function Word({ word, after }: { word: AccentWord; after: string }) {
  const lang = useContentLang();
  const mode = useDisplayMode();
  const [heard, setHeard] = useState(0);
  return (
    <li className="relative flex items-end gap-4 border-t border-rule pt-1 pb-4" onClickCapture={() => setHeard(heard + 1)}>
      <AudioButton text={word.term + after} className={cn(WHOLE_ROW, "pt-3")} />
      {/* As wide as the longest word: the texts line up. */}
      <span className="pointer-events-none relative w-[calc(var(--cell)*5+1px)] shrink-0">
        <PitchWord key={heard} {...word} after={after} fresh={heard > 0} />
      </span>
      <p className="pointer-events-none relative min-w-0 flex-1 text-sm leading-snug">
        <span className="chinese block text-xl leading-tight" lang={lang}>
          {word.term}
        </span>
        {mode !== "reading" && <span className="block text-soft">{word.romanization}</span>}
        <Mixed>{word.french}</Mixed>
      </p>
    </li>
  );
}
