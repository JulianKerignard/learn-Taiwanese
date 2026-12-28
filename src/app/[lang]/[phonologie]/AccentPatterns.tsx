"use client";

import { useId, useState, type ReactNode } from "react";
import AudioButton from "@/components/AudioButton";
import { useContentLang } from "@/components/ContentLanguage";
import Mixed from "@/components/Mixed";
import type { AccentGroup, AccentWord } from "@/data/ja/pitch-accent";
import { cn } from "@/lib/cn";
import { useDisplayMode } from "@/lib/display";
import { splitMora } from "@/lib/japanese";
import { PATTERNS } from "./accent";
import PatternName from "./PatternName";
import PitchWord from "./PitchWord";

/** The four places of the drop, one word for each, one under the other. The other words are a press away. */
export default function AccentPatterns({ groups, after, toggle }: { groups: AccentGroup[]; after: string; toggle: ReactNode }) {
  const patterns = PATTERNS.map((id) => {
    const group = groups.find((g) => g.id === id)!;
    // Three morae each, so that they line up.
    const model = group.words.find((word) => splitMora(word.reading).length === 3)!;
    return { group, model };
  });
  const [, , silent, flat] = patterns.map(({ model }) => model.term);

  return (
    <>
      <h2 className="text-xl md:text-2xl">Un trait où la voix est haute</h2>
      <p className="mt-2 max-w-[54ch]">
        <Mixed>Une case par more, c’est-à-dire par kana&nbsp;: きょ n’en fait qu’une. Le trait tombe avec la voix.</Mixed>
      </p>
      <ul className="mt-6 space-y-8 [--cell:min(3.5rem,14vw)] md:mt-8 md:[--cell:5rem] lg:space-y-0 lg:[--cell:5.5rem]">
        {patterns.map(({ group, model }) => (
          <Pattern key={group.id} group={group} model={model} after={after} />
        ))}
      </ul>
      <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
        <p aria-live="polite" className="max-w-[54ch]">
          <Mixed>
            {after
              ? `Sans ${after}, ${silent} et ${flat} se disent pareil.`
              : `Seuls, ${silent} et ${flat} se disent pareil\u00a0: la chute de ${silent} ne s’entend que sur ce qui suit.`}
          </Mixed>
        </p>
        {toggle}
      </div>
    </>
  );
}

/** The whole block is the button: what it holds is laid over it. */
const WHOLE = "absolute inset-0 size-auto items-start justify-end rounded-none pr-1 after:inset-0";

function Pattern({ group, model, after }: { group: AccentGroup; model: AccentWord; after: string }) {
  const lang = useContentLang();
  const [heard, setHeard] = useState(0);
  const [open, setOpen] = useState(false);
  const listId = useId();
  const others = group.words.filter((word) => word !== model);
  return (
    // On a wide screen the rows touch: one sheet of squares.
    <li className="md:grid md:grid-cols-[14rem_1fr] md:grid-rows-[auto_1fr] md:gap-x-8 lg:-mt-px lg:grid-cols-[17rem_1fr] lg:gap-x-12">
      <div className="lg:pt-1">
        <h3 className="text-lg">
          <PatternName pattern={group.id} />
        </h3>
        <p>
          <Mixed>{group.description + (group.tip ? ` ${group.tip}` : "")}</Mixed>
        </p>
      </div>
      <div
        className="relative flex items-end max-md:mt-3 md:col-start-2 md:row-span-2 md:row-start-1 md:self-start lg:w-[38rem]"
        onClickCapture={() => setHeard(heard + 1)}
      >
        <AudioButton text={model.term + after} className={cn(WHOLE, "pt-1.5 lg:items-end lg:pt-0 lg:pb-[calc((var(--cell)-1.5rem)/2)]")} />
        <PitchWord key={heard} {...model} after={after} ruled fresh={heard > 0} className="pointer-events-none relative" />
        <p className="pointer-events-none relative flex h-(--cell) flex-1 flex-col justify-center pl-4 leading-snug lg:pr-9 lg:pl-6">
          <span className="chinese block text-xl leading-tight lg:text-3xl" lang={lang}>
            {model.term}
            <span className="text-soft">{after}</span>
          </span>
          <span className="max-lg:text-sm">
            <Mixed>{model.french}</Mixed>
          </span>
        </p>
      </div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen(!open)}
        className="link tap-target max-md:mt-3 md:mt-1 md:self-start md:justify-self-start"
      >
        {open ? "Masquer" : "Voir"} les {others.length} autres mots
      </button>
      <ul id={listId} hidden={!open} className="mt-4 grid grid-cols-1 gap-x-12 [--cell:min(2.5rem,20vw_-_2rem)] md:col-span-2 md:mb-10 md:[--cell:2.75rem] lg:grid-cols-2">
        {open && others.map((word) => <Word key={word.term} word={word} after={after} />)}
      </ul>
    </li>
  );
}

function Word({ word, after }: { word: AccentWord; after: string }) {
  const lang = useContentLang();
  const mode = useDisplayMode();
  const [heard, setHeard] = useState(0);
  return (
    <li className="relative flex items-end gap-4 border-t border-rule pt-1 pb-4" onClickCapture={() => setHeard(heard + 1)}>
      <AudioButton text={word.term + after} className={cn(WHOLE, "pt-3")} />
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
