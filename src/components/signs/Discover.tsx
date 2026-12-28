"use client";

import type { ReactNode } from "react";
import { useContentLang } from "@/components/ContentLanguage";
import SittingHead from "@/components/SittingHead";
import { cn } from "@/lib/cn";
import ModelSquare from "./ModelSquare";
import Stage from "./Stage";

/**
 * New signs, met one at a time. On a phone the model and what it says share a
 * line: what the quiz asks shows without scrolling, and the way on comes after it.
 */
export default function Discover({
  title,
  signs,
  index,
  unit = "Signe",
  heading,
  onIndex,
  onDone,
  onExit,
  children,
}: {
  title: string;
  signs: string[];
  index: number;
  /** What each is called: "Signe suivant". */
  unit?: string;
  /** What signs[index] says: its reading, its meaning. */
  heading: ReactNode;
  onIndex: (index: number) => void;
  onDone: () => void;
  onExit: () => void;
  /** What there is to know about it. */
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
      <Stage at={index} className="md:pt-10">
        <div
          className={cn(
            "grid gap-4 md:grid-cols-[minmax(0,min(28rem,50svh,45%))_1fr] md:grid-rows-[auto_1fr] md:gap-x-16 md:gap-y-6",
            [...signs[index]].length > 1 ? "grid-cols-[3fr_2fr]" : "grid-cols-2"
          )}
        >
          <ModelSquare key={index} text={signs[index]} className="max-md:contents md:sticky md:top-8 md:row-span-2 md:self-start" />
          <div className="min-w-0 max-md:self-center">{heading}</div>
          <div className="flex min-w-0 flex-col items-start gap-6 max-md:order-2 max-md:col-span-2">
            {children}
            <div className="flex w-full gap-3">
              {index > 0 && (
                <button type="button" onClick={() => onIndex(index - 1)} className="btn-secondary">
                  Précédent
                </button>
              )}
              <button type="button" data-next="" onClick={last ? onDone : () => onIndex(index + 1)} className="btn-primary max-md:flex-1">
                {last ? "Passer au quiz" : `${unit} suivant`}
              </button>
            </div>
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
