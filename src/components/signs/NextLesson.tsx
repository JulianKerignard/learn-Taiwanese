import type { CSSProperties, ReactNode } from "react";
import Mixed from "@/components/Mixed";
import { cn } from "@/lib/cn";
import { count } from "@/lib/french";
import { isMastered } from "@/lib/kana";
import { EDGE_TO_EDGE, SignGrid, SignSquare } from "./Ink";
import type { SignProgress } from "./quiz";

interface StepProps {
  /** Where it stands: "Leçon 7". */
  above: string;
  title: string;
  signs: { id: string; text: string }[];
  progress: SignProgress;
  className?: string;
}

/** What to take up now, over the list of the lessons: its signs in the squares of the head, and the one button. */
export function NextStep({ above, title, signs, progress, className, text, action }: StepProps & { text: string; action: ReactNode }) {
  return (
    // Two halves of five squares each, under those of the head.
    <section className={cn("grid items-start gap-y-8 md:grid-cols-2", className)}>
      <div className="md:order-last md:pl-14">
        <p className="mb-1 md:mb-2 md:text-lg">{above}</p>
        <h2 className="text-2xl md:text-4xl">
          <Mixed>{title}</Mixed>
        </h2>
        <p className="mt-3 md:mt-5">{text}</p>
        <div className="mt-6 max-md:grid md:mt-8">{action}</div>
      </div>
      <SignGrid className={EDGE_TO_EDGE} style={{ "--n": 5 } as CSSProperties}>
        {signs.map(({ id, text }) => (
          <SignSquare key={id} text={text} mastery={progress[id]} />
        ))}
      </SignGrid>
    </section>
  );
}

/** The lesson to take now. */
export default function NextLesson({
  noun,
  about,
  onOpen,
  ...step
}: StepProps & {
  /** What the signs are called: one, several. */
  noun: [one: string, many: string];
  /** What else there is to say of them, until one is in ink. */
  about: string;
  onOpen: () => void;
}) {
  const { signs, progress } = step;
  const inked = signs.filter(({ id }) => isMastered(progress[id])).length;
  const started = signs.some(({ id }) => progress[id]?.seen);
  return (
    <NextStep
      {...step}
      text={`${count(signs.length, ...noun)}${inked > 0 ? `, dont ${inked} déjà à l’encre` : ` ${about}`}.`}
      action={
        <button type="button" onClick={onOpen} className="btn-primary">
          {started ? "Continuer la leçon" : "Commencer la leçon"}
        </button>
      }
    />
  );
}
