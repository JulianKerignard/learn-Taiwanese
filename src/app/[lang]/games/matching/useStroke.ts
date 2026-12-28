"use client";

import { useRef, useState, type MouseEvent, type PointerEvent } from "react";
import type { Pen, Side } from "../pieces";

/** One end of a stroke. */
export interface End {
  side: Side;
  row: number;
}

export const opposite = (side: Side): Side => (side === "left" ? "right" : "left");

/** Under this, in pixels, a press is a tap. */
const TAP = 6;
/** Lifted this close to the dots of the other side, in pixels, a pen has arrived: a finger hides them, and stops short. */
const REACH = 24;

function trace(event: PointerEvent<HTMLElement>, { side, row }: End, rows: number, isFree: (end: End) => boolean): Pen {
  const strokes = event.currentTarget.querySelector("[data-strokes]")!.getBoundingClientRect();
  const x = event.clientX - strokes.left;
  const y = event.clientY - strokes.top;
  const toGo = side === "left" ? strokes.width - x : x;
  const reached = Math.floor((y / strokes.height) * rows);
  const arrived = toGo < REACH && reached >= 0 && reached < rows && isFree({ side: opposite(side), row: reached });
  return { side, row, to: arrived ? reached : { x, y } };
}

/**
 * Linking by drawing: press a cell of a LinkBoard, cross, release. Cells carry
 * `data-side` and `data-row`. A press that does not move is left alone: it is a
 * click on the cell.
 */
export function useStroke(rows: number, isFree: (end: End) => boolean, onDrop: (from: End, row: number | null) => void) {
  const [pen, setPen] = useState<Pen | null>(null);
  const pressed = useRef<{ id: number; end: End; x: number; y: number } | null>(null);
  /** The click that some browsers send after a stroke is not a tap on what lies under the pen. */
  const drawn = useRef(false);

  const board = {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      drawn.current = false;
      const cell = (event.target as Element).closest<HTMLElement>("[data-side]");
      if (!cell || !event.isPrimary || event.button !== 0) return;
      const end = { side: cell.dataset.side as Side, row: Number(cell.dataset.row) };
      if (isFree(end)) pressed.current = { id: event.pointerId, end, x: event.clientX, y: event.clientY };
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const start = pressed.current;
      if (start?.id !== event.pointerId) return;
      if (!event.currentTarget.hasPointerCapture(start.id)) {
        if (Math.hypot(event.clientX - start.x, event.clientY - start.y) < TAP) return;
        event.currentTarget.setPointerCapture(start.id);
      }
      setPen(trace(event, start.end, rows, isFree));
    },
    onPointerUp(event: PointerEvent<HTMLElement>) {
      const start = pressed.current;
      pressed.current = null;
      if (start?.id !== event.pointerId || !event.currentTarget.hasPointerCapture(start.id)) return;
      drawn.current = true;
      setPen(null);
      const { to } = trace(event, start.end, rows, isFree);
      onDrop(start.end, typeof to === "number" ? to : null);
    },
    /** The browser has taken the gesture for a scroll. */
    onPointerCancel() {
      pressed.current = null;
      setPen(null);
    },
    onClickCapture(event: MouseEvent) {
      // `detail` is 0 for a key.
      if (!drawn.current || event.detail === 0) return;
      drawn.current = false;
      event.stopPropagation();
    },
  };

  return { pen, board };
}
