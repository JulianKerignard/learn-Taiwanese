"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { QuestionProps } from "./ExerciseQuestion";
import AudioButton from "@/components/AudioButton";
import Native from "@/components/Native";
import { Thumb } from "@/components/Question";
import { Tick } from "@/components/RedPen";
import { Inline, PROSE } from "@/components/RichText";
import { cn } from "@/lib/cn";
import { useDisplayMode } from "@/lib/display";
import { isNative, type Asked } from "@/lib/exercises";

/**
 * Crossed out with the teacher's pen, line by line. Slanted: a level stroke
 * through a character makes another one, 了 read 子.
 */
export const STRUCK =
  "box-decoration-clone bg-[linear-gradient(to_top_left,transparent_calc(50%-1.75px),var(--color-pen)_calc(50%-0.75px),var(--color-pen)_calc(50%+0.75px),transparent_calc(50%+1.75px))] no-underline";

/**
 * After the answer, brings up what has just been written under it: on a phone
 * the answers may fill the screen, and "Suivant" lies over its foot. Never so
 * far that the right answer, marked `data-right`, leaves by the top.
 */
function showCorrection(sheet: HTMLElement) {
  const under = sheet.getBoundingClientRect().bottom + 110 - window.innerHeight;
  const right = document.querySelector("[data-right]");
  const top = Math.min(under, right ? right.getBoundingClientRect().top - 24 : under);
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (top > 0) window.scrollBy({ top, behavior: still ? "auto" : "smooth" });
}

/** The learner's side of a question: what they do, then what the teacher writes under it, and the way on. */
export default function Reply({
  asked,
  answer,
  next,
  written,
  children,
}: Pick<QuestionProps, "asked" | "answer" | "next"> & {
  /** They wrote it themselves: the right answer is not among the choices. */
  written?: boolean;
  children?: ReactNode;
}) {
  const sheet = useRef<HTMLDivElement>(null);
  const answered = !!answer;
  useEffect(() => {
    if (answered && sheet.current) showCorrection(sheet.current);
  }, [answered]);

  return (
    <>
      <div ref={sheet} className="flex flex-col gap-6">
        {children}
        {!answer && <Hint asked={asked} />}
        {answer && written && <Expected text={asked.answer} right={answer.right} />}
        {answer && asked.hint && (
          <p className={cn("max-w-[62ch]", PROSE)}>
            <HintText asked={asked} />
          </p>
        )}
      </div>
      {answer && <Thumb>{next}</Thumb>}
    </>
  );
}

/** The characters a phone holds on one line, at their full size. */
const LINE = 10;

function Expected({ text, right }: { text: string; right: boolean }) {
  const native = isNative(text);
  if (right) {
    return (
      <p className="flex items-center gap-2 text-lg font-bold text-ok">
        <Tick /> Juste
        {native && <AudioButton text={text} />}
      </p>
    );
  }
  return (
    <div data-right="">
      <p className="text-soft">La bonne réponse&nbsp;:</p>
      {native ? <Native native={text} size={[...text].length > LINE ? "lg" : "xl"} /> : <p className="text-2xl leading-normal">{text}</p>}
    </div>
  );
}

const focusOn = (element: HTMLElement | null) => {
  element?.focus();
};

/** A nudge for who asks for it; an explanation for everyone, once answered. */
function Hint({ asked }: { asked: Asked }) {
  const [open, setOpen] = useState(false);
  if (!asked.hint) return null;
  return open ? (
    // It takes the place of the button, and its focus.
    <p ref={focusOn} tabIndex={-1} className={cn("max-w-[62ch] focus-visible:outline-none", PROSE)}>
      <HintText asked={asked} />
    </p>
  ) : (
    <button type="button" onClick={() => setOpen(true)} className="link tap-target self-start">
      Voir l’indice
    </button>
  );
}

function HintText({ asked: { hint = "", hintReading } }: { asked: Asked }) {
  const mode = useDisplayMode();
  // Either how the answer reads, or the hint again with its characters read out: that one is for who reads zhuyin.
  const reading = hintReading !== hint && (mode !== "romanization" || !/[a-z]/i.test(hintReading ?? "")) && hintReading;
  return (
    <>
      <Inline>{hint}</Inline>
      {reading && (
        <span className="block text-soft">
          <Inline>{reading}</Inline>
        </span>
      )}
    </>
  );
}
