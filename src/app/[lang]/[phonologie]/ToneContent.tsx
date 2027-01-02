"use client";

import { useState } from "react";
import Mixed from "@/components/Mixed";
import PageHead from "@/components/PageHead";
// Type-only: `import type` is erased at compile time, so the corpus module
// itself never reaches the browser. The values arrive as props.
import type { SandhiRule, TonePair } from "@/data/zh/tone-pairs";
import { recordTry } from "@/lib/drills";
import type { LanguageSegment } from "@/lib/language";
import { KEYS } from "@/lib/storage";
import { useStoredState } from "@/lib/use-client-state";
import { useHashView } from "@/lib/use-hash-view";
import PageTop from "./PageTop";
import TonePairPage from "./TonePairPage";
import TonePairs from "./TonePairs";
import ToneSandhi from "./ToneSandhi";
import ToneScore from "./ToneScore";
import ToneSitting from "./ToneSitting";
import { SITTING_LENGTH, drawMixed, drawPair, readToneProgress, type ToneProgress } from "./tones";

type View = "tones" | "pairs" | "sandhi";

const VIEWS: { id: View; label: string }[] = [
  { id: "tones", label: "Un à un" },
  { id: "pairs", label: "Par paires" },
  { id: "sandhi", label: "Le sandhi" },
];

const NO_PROGRESS: ToneProgress = {};

/** In the URL: "#1-4" is a pair, "#exercice" and "#1-4-exercice" are sittings. */
const SITTING = "exercice";

/**
 * The Mandarin phonology page: the tones one by one, the table of their pairs,
 * and those that change beside another.
 */
export default function ToneContent({
  lang,
  tonePairs,
  sandhiRules,
}: {
  lang: LanguageSegment;
  tonePairs: TonePair[];
  sandhiRules: SandhiRule[];
}) {
  const [view, setView] = useState<View>("tones");
  const [progress, setProgress] = useStoredState(readToneProgress, NO_PROGRESS);
  const [hash, open] = useHashView();
  // What was opened last, by a press. It gets the focus back on the way out, and
  // a sitting needs one: opened by its address, or by a reload, its first word
  // could not be heard.
  const [pressed, setPressed] = useState<string | null>(null);
  const pair = tonePairs.find((p) => hash?.startsWith(p.id));

  function show(next: View) {
    setView(next);
    setPressed(null);
  }

  function press(id: string) {
    setPressed(id);
    open(id);
  }

  if (hash?.endsWith(SITTING) && hash === pressed) {
    return (
      <ToneSitting
        key={hash}
        lang={lang}
        draw={() => (pair ? drawPair(pair, tonePairs) : drawMixed(tonePairs))}
        progress={progress}
        pairs={tonePairs}
        focus={pair}
        onAnswer={(pairId, right) => setProgress(recordTry(KEYS.toneDrillProgress, pairId, right))}
        onExit={() => open(pair?.id ?? null)}
      />
    );
  }

  if (pair) {
    return (
      <TonePairPage
        key={pair.id}
        lang={lang}
        pair={pair}
        progress={progress[pair.id]}
        onBack={() => {
          setView("pairs");
          open(null);
        }}
        onPractise={() => press(`${pair.id}-${SITTING}`)}
      />
    );
  }

  return (
    <>
      <PageHead lang={lang} title="Les tons" sign="phonology">
        <p className="text-balance">
          <Mixed>«&nbsp;ma&nbsp;» veut dire mère ou cheval&nbsp;: seule la mélodie change.</Mixed>
        </p>
      </PageHead>
      <div className="page">
        <PageTop
          words={SITTING_LENGTH}
          autoFocus={pressed === SITTING}
          onPractise={() => press(SITTING)}
          items={VIEWS}
          value={view}
          onChange={show}
          label="Les tons"
        />
        <div role="tabpanel" id={`panel-${view}`} aria-labelledby={`tab-${view}`} className="mt-8 md:mt-10">
          {view === "tones" && (
            <ToneScore
              pairs={tonePairs.length}
              onPairs={() => {
                show("pairs");
                document.getElementById("tab-pairs")?.focus();
              }}
            />
          )}
          {view === "pairs" && <TonePairs pairs={tonePairs} progress={progress} last={pressed} onOpen={press} />}
          {view === "sandhi" && <ToneSandhi rules={sandhiRules} />}
        </div>
      </div>
    </>
  );
}
