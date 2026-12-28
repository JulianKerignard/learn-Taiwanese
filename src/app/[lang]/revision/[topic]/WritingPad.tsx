"use client";

import { useRef, type PointerEvent } from "react";
import { useContentLang } from "@/components/ContentLanguage";
import Squares from "@/components/Squares";
import { cn } from "@/lib/cn";

/** Squares to write in. Corrected, the model appears under the strokes, in the book's own ink. */
export default function WritingPad({ text, corrected, onStroke }: { text: string; corrected: boolean; onStroke: () => void }) {
  const contentLang = useContentLang();
  const from = useRef<{ x: number; y: number } | null>(null);

  function point(e: PointerEvent<HTMLCanvasElement>) {
    const canvas = e.currentTarget;
    const box = canvas.getBoundingClientRect();
    // Sized on the first stroke, in device pixels: sharp lines on every screen.
    if (!canvas.dataset.sized) {
      canvas.width = box.width * devicePixelRatio;
      canvas.height = box.height * devicePixelRatio;
      canvas.dataset.sized = "true";
    }
    return {
      x: ((e.clientX - box.left) / box.width) * canvas.width,
      y: ((e.clientY - box.top) / box.height) * canvas.height,
    };
  }

  function draw(e: PointerEvent<HTMLCanvasElement>) {
    if (!from.current) return;
    const to = point(e);
    const ctx = e.currentTarget.getContext("2d");
    if (!ctx) return;
    ctx.lineWidth = 5 * devicePixelRatio;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#15171c";
    ctx.beginPath();
    ctx.moveTo(from.current.x, from.current.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    from.current = to;
  }

  return (
    <div className="relative w-fit max-w-full">
      <Squares text={text} lang={contentLang} blank={!corrected} size="9rem" className="w-[calc(100vw-2*var(--gutter))] max-w-xl text-[color-mix(in_srgb,var(--spot)_55%,white)]" />
      <canvas
        aria-hidden="true"
        className={cn("absolute inset-0 size-full touch-none", corrected ? "pointer-events-none" : "cursor-crosshair")}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          from.current = point(e);
          draw(e);
          onStroke();
        }}
        onPointerMove={draw}
        onPointerUp={() => (from.current = null)}
        onPointerCancel={() => (from.current = null)}
      />
    </div>
  );
}
