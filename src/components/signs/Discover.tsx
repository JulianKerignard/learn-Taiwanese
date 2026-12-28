"use client";

import type { ReactNode } from "react";
import { useContentLang } from "@/components/ContentLanguage";
import { Thumb } from "@/components/Question";
import SittingHead from "@/components/SittingHead";
import ModelSquare from "./ModelSquare";
import Stage from "./Stage";

/** New signs, met one at a time: the model on the left, what to know about it on the right. */
export default function Discover({
  title,
  above,
  signs,
  index,
  unit = "Signe",
  onIndex,
  onDone,
  onExit,
  children,
}: {
  title: string;
  /** A line over the sign: where the sitting stands. */
  above?: ReactNode;
  signs: string[];
  index: number;
  /** What each is called: "Signe suivant". */
  unit?: string;
  onIndex: (index: number) => void;
  onDone: () => void;
  onExit: () => void;
  /** About signs[index]. */
  children: ReactNode;
}) {
  const contentLang = useContentLang();
  const last = index + 1 >= signs.length;
  return (
    <>
      <SittingHead
        title={title}
        exit={onExit}
        written={signs.slice(0, index).map((sign) => [...sign][0])}
        total={signs.length}
        unit={unit}
        lang={contentLang}
      />
      <Stage at={index}>
        {above}
        <div className="grid gap-x-16 gap-y-6 md:grid-cols-[minmax(0,min(28rem,50svh,45%))_1fr]">
          <ModelSquare key={index} text={signs[index]} className="md:sticky md:top-20 md:self-start" />
          <div className="flex min-w-0 flex-col items-start gap-6">
            {children}
            {/* Within reach on a wide screen too, however long the notes. */}
            <Thumb className="flex items-center gap-3 md:sticky md:bottom-0 md:w-full md:gap-4 md:bg-white md:py-4">
              {index > 0 && (
                <button type="button" onClick={() => onIndex(index - 1)} className="btn-secondary">
                  Précédent
                </button>
              )}
              <button type="button" data-next="" onClick={last ? onDone : () => onIndex(index + 1)} className="btn-primary max-md:flex-1">
                {last ? "Passer au quiz" : `${unit} suivant`}
              </button>
            </Thumb>
            {!last && (
              <button type="button" onClick={onDone} className="link tap-target text-sm">
                Passer directement au quiz
              </button>
            )}
          </div>
        </div>
      </Stage>
    </>
  );
}
