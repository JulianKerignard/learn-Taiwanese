"use client";

import { useState, type PointerEvent } from "react";
import { useContentLang } from "@/components/ContentLanguage";
import Squares from "@/components/Squares";
import { TRACED } from "./Ink";

/**
 * A sign printed as large as the page allows. Gone over with a finger or a
 * mouse, the model turns to the grey of a tracing sheet and the ink shows.
 */
export default function ModelSquare({ text, className }: { text: string; className?: string }) {
  const contentLang = useContentLang();
  /** The points of each stroke, in hundredths of a square. */
  const [strokes, setStrokes] = useState<string[][]>([]);
  const squares = [...text].length;

  function point(e: PointerEvent<SVGSVGElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * 100 * squares;
    const y = ((e.clientY - box.top) / box.height) * 100;
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  }

  return (
    <div className={className}>
      {/* On a phone, small enough for the notes under it to show: a finger on the square draws, it does not scroll. */}
      <div className="relative max-md:max-w-[36svh]" style={strokes.length > 0 ? { color: TRACED } : undefined}>
        <Squares text={text} lang={contentLang} size="100rem" />
        <svg
          viewBox={`0 0 ${squares * 100} 100`}
          aria-hidden="true"
          className="absolute inset-0 size-full cursor-crosshair touch-none text-ink"
          fill="none"
          stroke="currentColor"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            const from = point(e);
            setStrokes((prev) => [...prev, [from]]);
          }}
          onPointerMove={(e) => {
            if (!(e.buttons & 1)) return;
            const to = point(e);
            setStrokes((prev) => [...prev.slice(0, -1), [...prev[prev.length - 1], to]]);
          }}
        >
          {strokes.map((points, i) => (
            <path key={i} d={`M${points[0]}L${points.join(" ")}`} />
          ))}
        </svg>
      </div>
      <p className="mt-2 flex min-h-6 justify-between gap-4 text-sm text-soft">
        Repasse dessus au doigt ou à la souris.
        {strokes.length > 0 && (
          <button type="button" onClick={() => setStrokes([])} className="link tap-target">
            Effacer
          </button>
        )}
      </p>
    </div>
  );
}
