"use client";

import { useCallback, useMemo, type ReactNode } from "react";
import AudioButton from "@/components/AudioButton";
import Mixed from "@/components/Mixed";
import { EDGE_TO_EDGE, InkKey, SignButton, SignGrid } from "@/components/signs/Ink";
import InkCount from "@/components/signs/InkCount";
import { scoreLine } from "@/components/signs/quiz";
import SignSheet from "@/components/signs/SignSheet";
import TickBox from "@/components/signs/TickBox";
import { useSheetSign } from "@/components/signs/useSheetSign";
import { cn } from "@/lib/cn";
import { lessonOf } from "@/lib/kana";
import { speak } from "@/lib/tts";
import type { KanaGroup, KanaProgress, KanaScript } from "@/types/kana";
import { GROUP_TEXTS, NOUN, chartCells, idsOf, isSpecial, romajiLabel, type KanaCourse } from "./kana-ui";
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

interface ChartProps {
  script: KanaScript;
  course: KanaCourse;
  progress: KanaProgress;
  /** Prints the rōmaji under the signs. */
  spelt: boolean;
}

/** What goes over the chart, beside the choice of its script: how much of it is in ink, and what the ink says. */
export function ChartKey({
  script,
  course: { kana },
  progress,
  spelt,
  onSpelt,
}: ChartProps & { onSpelt: (spelt: boolean) => void }) {
  const basic = idsOf(kana, script, "basic");
  return (
    <>
      <InkCount ids={basic} noun={NOUN} progress={progress} className="max-md:text-right" />
      <InkKey text={kana.find(({ id }) => id === basic[0])?.char ?? ""} />
      <label className="tap-target flex cursor-pointer items-center gap-2 justify-self-end text-sm font-semibold has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-spot md:ml-auto">
        <TickBox checked={spelt} onChange={onSpelt} />
        Rōmaji
      </label>
    </>
  );
}

/** The syllabary as the poster on a classroom wall, filled in with ink as the signs are learned. */
export default function KanaChart({ script, course, progress, spelt }: ChartProps) {
  const { kana, lessons } = course;
  const [selectedId, show] = useSheetSign();
  const cells = useMemo(() => chartCells(kana, script), [kana, script]);
  const current = kana.find((k) => k.id === selectedId && k.script === script);

  const select = useCallback(
    (id: string) => {
      show(id);
      const sign = kana.find((k) => k.id === id);
      if (sign && !isSpecial(sign)) speak(sign.char).catch(() => {});
    },
    [kana, show]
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
            caption={spelt && !isSpecial(k) ? k.romaji : undefined}
            selected={k.id === selectedId}
            onSelect={select}
          />
        ) : (
          <li key={i} aria-hidden="true" />
        )
      )}
    </SignGrid>
  );

  const known = (group: KanaGroup) => <InkCount ids={idsOf(kana, script, group)} noun={NOUN} progress={progress} className="mt-2" />;

  return (
    <div className="page pt-2 md:pt-5">
      <div className={cn(current && "pb-[60svh]")}>
        <section aria-label={GROUP_TEXTS.basic.title}>{squares("basic")}</section>

        <div className="mt-14 grid gap-y-5 md:grid-cols-2 md:grid-rows-[auto_1fr]">
          <Heading title={GROUP_TEXTS.dakuten.title} below={known("dakuten")} className="md:pr-10">
            {GROUP_TEXTS.dakuten.text}
          </Heading>
          <div className="md:row-span-2">{squares("dakuten")}</div>
          <section className="grid gap-y-4 max-md:mt-9 md:self-end">
            <Heading title={cells.special.length > 1 ? "Deux signes sans son propre" : "Un signe sans son propre"} className="md:pr-10">
              {cells.special.length > 1
                ? "Ils changent la durée du son voisin\u00a0: le petit ッ double la consonne qui suit, ー allonge la voyelle qui précède."
                : "Il change la durée du son voisin\u00a0: le petit っ double la consonne qui suit."}
            </Heading>
            {squares("special")}
          </section>
        </div>

        <section className="mt-14 grid gap-y-5">
          <Heading title={GROUP_TEXTS.yoon.title} below={known("yoon")}>
            {GROUP_TEXTS.yoon.text}
          </Heading>
          {squares("yoon")}
        </section>

        {cells.extended.length > 0 && (
          <section className="mt-14 grid gap-y-5">
            <Heading title={GROUP_TEXTS.extended.title} below={known("extended")}>
              {GROUP_TEXTS.extended.text}
            </Heading>
            {squares("extended")}
          </section>
        )}

        <SignSheet
          sign={current?.char}
          onClose={() => show(null)}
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

function Heading({ title, below, className, children }: { title: string; below?: ReactNode; className?: string; children: string }) {
  return (
    <div className={className}>
      <h2 className="text-xl md:text-2xl">{title}</h2>
      <p className="mt-2 max-w-[62ch]">
        <Mixed>{children}</Mixed>
      </p>
      {below}
    </div>
  );
}
