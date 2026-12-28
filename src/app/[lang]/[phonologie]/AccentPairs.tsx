"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import AudioButton from "@/components/AudioButton";
import { useContentLang } from "@/components/ContentLanguage";
import Mixed from "@/components/Mixed";
import type { MinimalPair } from "@/data/ja/pitch-accent";
import { PITCH_LABELS } from "@/lib/japanese";
import { patternOf } from "./accent";
import PitchWord from "./PitchWord";

/** Words made of the same kana, side by side: the voice alone tells them apart. */
export default function AccentPairs({ pairs, after, toggle }: { pairs: MinimalPair[]; after: string; toggle: ReactNode }) {
  const lang = useContentLang();
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-12 gap-y-4">
        <p className="max-w-[48ch] text-lg">Mêmes kana, mêmes sons : seule la place de la chute dit de quel mot tu parles.</p>
        {toggle}
      </div>
      {pairs.map((pair) => (
        <section key={pair.reading} className="mt-12 grid gap-x-12 gap-y-4 md:grid-cols-[17rem_1fr] md:grid-rows-[auto_1fr]">
          <h2 className="flex items-baseline gap-3 font-normal">
            <span className="chinese text-3xl" lang={lang}>
              {pair.reading}
            </span>
            <span className="text-base text-soft">{pair.romanization}</span>
          </h2>
          <ul
            className="grid grid-cols-[repeat(var(--senses),minmax(0,1fr))] gap-x-3 md:col-start-2 md:row-span-2 md:row-start-1 md:grid-cols-3 md:gap-x-8"
            style={{ "--senses": pair.senses.length } as CSSProperties}
          >
            {pair.senses.map((sense) => (
              <Sense key={sense.term} sense={sense} reading={pair.reading} after={after} />
            ))}
          </ul>
          <p className="max-w-[54ch]">
            <Mixed>{pair.note}</Mixed>
          </p>
        </section>
      ))}
    </>
  );
}

function Sense({ sense, reading, after }: { sense: MinimalPair["senses"][number]; reading: string; after: string }) {
  const lang = useContentLang();
  const [heard, setHeard] = useState(0);
  const { term, french, downstep } = sense;
  const pattern = PITCH_LABELS[patternOf({ reading, downstep })];
  return (
    <li className="relative [container-type:inline-size]" onClickCapture={() => setHeard(heard + 1)}>
      {/* The whole column is the button: what it holds is laid over it. */}
      <AudioButton text={term + after} className="absolute inset-0 size-auto items-end justify-end rounded-none pr-1 pb-0.5 after:inset-0" />
      <div className="pointer-events-none relative">
        <p className="leading-snug md:flex md:items-end md:gap-3">
          <span className="chinese block text-3xl leading-tight md:text-4xl" lang={lang}>
            {term}
          </span>
          <span className="max-md:text-sm md:pb-1">
            <Mixed>{french}</Mixed>
          </span>
        </p>
        <PitchWord
          key={heard}
          reading={reading}
          downstep={downstep}
          after={after}
          ruled
          fresh={heard > 0}
          className="mt-2 [--cell:min(6rem,calc((100cqw-1px)/3))]"
        />
        <p className="py-1.5 text-sm text-soft">
          <span className="chinese text-lg" lang={lang}>
            {pattern.ja}
          </span>{" "}
          <span className="max-md:sr-only">{pattern.fr}</span>
        </p>
      </div>
    </li>
  );
}
