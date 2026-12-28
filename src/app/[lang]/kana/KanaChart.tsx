"use client";

import { useCallback, useMemo, useState } from "react";
import AudioButton from "@/components/AudioButton";
import Mixed from "@/components/Mixed";
import { EDGE_TO_EDGE, SignButton, SignGrid } from "@/components/signs/Ink";
import { scoreLine } from "@/components/signs/quiz";
import SignSheet from "@/components/signs/SignSheet";
import { cn } from "@/lib/cn";
import { lessonOf } from "@/lib/kana";
import { speak } from "@/lib/tts";
import type { KanaGroup, KanaProgress, KanaScript } from "@/types/kana";
import { GROUP_TEXTS, chartCells, isSpecial, romajiLabel, type KanaCourse } from "./kana-ui";
import SignNotes from "./SignNotes";

/**
 * Squares to a line, on a phone then on a wide screen, where a consonant goes
 * down a column instead of along a line. The blocks come out full.
 */
const SHAPE: Record<KanaGroup, string> = {
  basic: "[--n:5] md:[--n:10]",
  dakuten: "[--n:5]",
  yoon: "[--n:6] md:[--n:11]",
  extended: "[--n:6] md:[--n:11]",
  special: "[--n:5] md:w-4/5 md:[--n:4]",
};
const COLUMNS: Partial<Record<KanaGroup, string>> = {
  basic: "md:grid-flow-col md:grid-rows-[repeat(5,var(--cell))]",
  dakuten: "md:grid-flow-col md:grid-rows-[repeat(5,var(--cell))]",
  yoon: "md:grid-flow-col md:grid-rows-[repeat(3,var(--cell))]",
};

/** The syllabary as the poster on a classroom wall, filled in with ink as the signs are learned. */
export default function KanaChart({
  script,
  course,
  progress,
}: {
  script: KanaScript;
  course: KanaCourse;
  progress: KanaProgress;
}) {
  const { kana, lessons } = course;
  const [hideRomaji, setHideRomaji] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const cells = useMemo(() => chartCells(kana, script), [kana, script]);
  const current = kana.find((k) => k.id === selectedId && k.script === script);
  const close = useCallback(() => setSelectedId(null), []);

  const select = useCallback(
    (id: string) => {
      setSelectedId(id);
      const sign = kana.find((k) => k.id === id);
      if (sign && !isSpecial(sign)) speak(sign.char).catch(() => {});
    },
    [kana]
  );

  const squares = (group: KanaGroup) => (
    <SignGrid className={cn(EDGE_TO_EDGE, SHAPE[group])} listClassName={COLUMNS[group]}>
      {cells[group].map((k, i) =>
        k ? (
          <SignButton
            key={k.id}
            id={k.id}
            text={k.char}
            label={romajiLabel(k)}
            mastery={progress[k.id]}
            caption={hideRomaji || isSpecial(k) ? undefined : k.romaji}
            selected={k.id === selectedId}
            onSelect={select}
          />
        ) : (
          <li key={i} aria-hidden="true" />
        )
      )}
    </SignGrid>
  );

  return (
    <div className="page pt-6 md:pt-6">
      <div className={cn(current && "pb-[60svh]")}>
        <div className="grid items-baseline gap-x-10 gap-y-4 md:grid-cols-[1fr_auto] md:gap-y-5">
          {/* A phone has room for the poster or for what explains it. */}
          <p className="max-md:order-last">À l’encre : trois bonnes réponses d’affilée. Une croix rouge : à reprendre.</p>
          <button type="button" onClick={() => setHideRomaji((hidden) => !hidden)} className="link tap-target justify-self-start">
            {hideRomaji ? "Afficher le rōmaji" : "Masquer le rōmaji"}
          </button>
          <section aria-label="Les signes de base" className="md:col-span-2">
            {squares("basic")}
          </section>
        </div>

        <div className="mt-14 grid gap-y-5 md:grid-cols-2 md:grid-rows-[auto_1fr]">
          <Heading title={GROUP_TEXTS.dakuten.title} className="md:pr-10">
            {GROUP_TEXTS.dakuten.text}
          </Heading>
          <div className="md:row-span-2">{squares("dakuten")}</div>
          <section className="grid gap-y-4 max-md:mt-9 md:self-end">
            <Heading title={cells.special.length > 1 ? "Deux signes sans son propre" : "Un signe sans son propre"} className="md:pr-10">
              {cells.special.length > 1
                ? "Ils changent la durée du son voisin : le petit ッ double la consonne qui suit, ー allonge la voyelle qui précède."
                : "Il change la durée du son voisin : le petit っ double la consonne qui suit."}
            </Heading>
            {squares("special")}
          </section>
        </div>

        <section className="mt-14 grid gap-y-5">
          <Heading title={GROUP_TEXTS.yoon.title}>{GROUP_TEXTS.yoon.text}</Heading>
          {squares("yoon")}
        </section>

        {cells.extended.length > 0 && (
          <section className="mt-14 grid gap-y-5">
            <Heading title={GROUP_TEXTS.extended.title}>{GROUP_TEXTS.extended.text}</Heading>
            {squares("extended")}
          </section>
        )}

        <SignSheet
          sign={current?.char}
          onClose={close}
          title={
            current && (
              <>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className={cn("font-extrabold", isSpecial(current) ? "text-xl" : "text-4xl")}>{romajiLabel(current)}</h2>
                  {!isSpecial(current) && <AudioButton text={current.char} size="lg" className="text-white ring-white/70 hover:bg-white/15" />}
                </div>
                <p className="mt-3 text-sm text-white/85">
                  <Mixed>{lessonOf(lessons, current.id)?.title ?? ""}</Mixed>
                  <br />
                  {scoreLine(progress[current.id])}
                </p>
              </>
            )
          }
        >
          {current && <SignNotes sign={current} kana={kana} onSelect={select} />}
        </SignSheet>
      </div>
    </div>
  );
}

function Heading({ title, className, children }: { title: string; className?: string; children: string }) {
  return (
    <div className={className}>
      <h2 className="text-xl md:text-2xl">{title}</h2>
      <p className="mt-2 max-w-[62ch]">
        <Mixed>{children}</Mixed>
      </p>
    </div>
  );
}
