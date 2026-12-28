"use client";

import { useState } from "react";
import Mixed from "@/components/Mixed";
import PageHead from "@/components/PageHead";
// Type-only: `import type` is erased at compile time, so the corpus module
// itself never reaches the browser. The values arrive as props.
import type { AccentGroup, MinimalPair } from "@/data/ja/pitch-accent";
import type { LanguageSegment } from "@/lib/language";
import { useHashView } from "@/lib/use-hash-view";
import { PARTICLE, SITTING_LENGTH } from "./accent";
import AccentPairs from "./AccentPairs";
import AccentPatterns from "./AccentPatterns";
import AccentSitting from "./AccentSitting";
import PageTop from "./PageTop";

type View = "patterns" | "pairs";

const VIEWS: { id: View; label: string }[] = [
  { id: "patterns", label: "Les schémas" },
  { id: "pairs", label: "Les paires" },
];

const SITTING = "exercice";

/**
 * The Japanese phonology page: one drop per word, the four places it can take,
 * and the words that only it tells apart.
 */
export default function PitchAccentContent({
  lang,
  accentGroups,
  minimalPairs,
}: {
  lang: LanguageSegment;
  accentGroups: AccentGroup[];
  minimalPairs: MinimalPair[];
}) {
  const [view, setView] = useState<View>("patterns");
  // What is drawn is what is heard: the words alone, or with the particle.
  const [followed, setFollowed] = useState(true);
  const [hash, open] = useHashView();
  // A sitting is opened by a press, never by its address: the first word could
  // not be heard, and a reload is not a wish to start again.
  const [pressed, setPressed] = useState(false);

  if (pressed && hash === SITTING) {
    return <AccentSitting lang={lang} groups={accentGroups} onExit={() => open(null)} />;
  }

  const words = {
    after: followed ? PARTICLE : "",
    toggle: (
      <button type="button" onClick={() => setFollowed(!followed)} className="btn-secondary">
        <span>
          <Mixed>{`${followed ? "Retirer" : "Remettre"} ${PARTICLE}`}</Mixed>
        </span>
      </button>
    ),
  };

  return (
    <>
      <PageHead lang={lang} title="L’accent" sign="phonology">
        <p className="text-balance">
          <Mixed>La voix chute une fois par mot, ou jamais&nbsp;: l’accent dit où.</Mixed>
        </p>
      </PageHead>
      <div className="page">
        <PageTop
          words={SITTING_LENGTH}
          autoFocus={pressed}
          onPractise={() => {
            setPressed(true);
            open(SITTING);
          }}
          items={VIEWS}
          value={view}
          onChange={setView}
          label="L’accent"
        />
        <div role="tabpanel" id={`panel-${view}`} aria-labelledby={`tab-${view}`} className="mt-8 md:mt-10">
          {view === "patterns" ? (
            <AccentPatterns groups={accentGroups} {...words} />
          ) : (
            <AccentPairs pairs={minimalPairs} {...words} />
          )}
        </div>
      </div>
    </>
  );
}
