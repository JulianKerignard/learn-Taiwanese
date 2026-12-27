"use client";

import dynamic from "next/dynamic";
import type { LanguageCode } from "@/lib/language";

/**
 * Declares the CJK face of the edition being viewed, and only that one.
 *
 * A CJK face is some 110 `@font-face` rules, one per slice of the character
 * set, and that stylesheet blocks the first paint. Declared in the root layout,
 * both faces reached every page — 245 KB gzipped of rules, more than all the
 * JavaScript. next/dynamic is what keeps them apart: a stylesheet imported by a
 * lazy component is linked only by the pages that render it. A conditional
 * import in the layout would not do, since [lang] is one route.
 *
 * Nothing is rendered. The rules declare the families under their real names,
 * which globals.css refers to; `loading` gives each face its own Suspense
 * boundary, so the page hydrates without waiting for this chunk.
 *
 * "variable" rather than a list of weights: Google serves the same file either
 * way, but a list repeats all 110 rules once per weight.
 */
const FACES: Record<LanguageCode, React.ComponentType> = {
  zh: dynamic(() => import("./FontTC"), { loading: () => null }),
  ja: dynamic(() => import("./FontJP"), { loading: () => null }),
};

export default function EditionFont({ code }: { code: LanguageCode }) {
  const Face = FACES[code];
  return <Face />;
}
