import type { CSSProperties } from "react";
import Mixed from "@/components/Mixed";
import { cn } from "@/lib/cn";
import { count } from "@/lib/french";
import { isMastered } from "@/lib/kana";
import { EDGE_TO_EDGE, SignGrid, SignSquare } from "./Ink";
import type { SignProgress } from "./quiz";

/** The lesson to take now, over the list of them all: its signs in the squares of the head, and the one button. */
export default function NextLesson({
  above,
  title,
  signs,
  noun,
  about,
  progress,
  onOpen,
  className,
}: {
  /** Which one it is: "Leçon 7". */
  above: string;
  title: string;
  signs: { id: string; text: string }[];
  /** What the signs are called: one, several. */
  noun: [one: string, many: string];
  /** What else there is to say of them, until one is in ink. */
  about: string;
  progress: SignProgress;
  onOpen: () => void;
  className?: string;
}) {
  const inked = signs.filter(({ id }) => isMastered(progress[id])).length;
  const started = signs.some(({ id }) => progress[id]?.seen);
  return (
    // Two halves of five squares each, under those of the head.
    <section className={cn("grid items-start gap-y-8 md:grid-cols-2", className)}>
      <div className="md:order-last md:pl-14">
        <p className="mb-1 md:mb-2 md:text-lg">{above}</p>
        <h2 className="text-2xl md:text-4xl">
          <Mixed>{title}</Mixed>
        </h2>
        <p className="mt-3 md:mt-5">
          {count(signs.length, ...noun)}
          {inked > 0 ? `, dont ${inked} déjà à l’encre` : ` ${about}`}.
        </p>
        <button type="button" onClick={onOpen} className="btn-primary mt-6 max-md:w-full md:mt-8">
          {started ? "Continuer la leçon" : "Commencer la leçon"}
        </button>
      </div>
      <SignGrid className={EDGE_TO_EDGE} style={{ "--n": 5 } as CSSProperties}>
        {signs.map(({ id, text }) => (
          <SignSquare key={id} text={text} mastery={progress[id]} />
        ))}
      </SignGrid>
    </section>
  );
}
