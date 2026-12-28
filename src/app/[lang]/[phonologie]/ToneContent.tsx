"use client";

import { useState } from "react";
import PageHead from "@/components/PageHead";
import Tabs from "@/components/Tabs";
// Type-only: `import type` is erased at compile time, so the corpus module
// itself never reaches the browser. The values arrive as props.
import type { SandhiRule, TonePair } from "@/data/zh/tone-pairs";
import type { LanguageSegment } from "@/lib/language";
import { useStoredState } from "@/lib/use-client-state";
import { useHashView } from "@/lib/use-hash-view";
import TonePairPage from "./TonePairPage";
import TonePairs from "./TonePairs";
import ToneSandhi from "./ToneSandhi";
import ToneScore from "./ToneScore";
import ToneSitting from "./ToneSitting";
import { SITTING_LENGTH, drawMixed, drawPair, readToneProgress, recordAnswer, type ToneProgress } from "./tones";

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
  // A sitting is opened by a press, never by its address: the first word could
  // not be heard, and a reload is not a wish to start again.
  const [started, setStarted] = useState(false);
  const pair = tonePairs.find((p) => hash?.startsWith(p.id));

  function showPairs() {
    setView("pairs");
    document.getElementById("tab-pairs")?.focus();
  }

  function practise(id: string) {
    setStarted(true);
    open(id);
  }

  if (started && hash?.endsWith(SITTING)) {
    return (
      <ToneSitting
        key={hash}
        lang={lang}
        draw={() => (pair ? drawPair(pair, tonePairs) : drawMixed(tonePairs))}
        progress={progress}
        pairs={tonePairs}
        focus={pair}
        onAnswer={(pairId, right) => setProgress(recordAnswer(pairId, right))}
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
        onPractise={() => practise(`${pair.id}-${SITTING}`)}
      />
    );
  }

  return (
    <>
      <PageHead lang={lang} title="Les tons" sign="phonology">
        <p className="text-balance">« ma » veut dire mère, chanvre, cheval ou gronder : seule la mélodie change.</p>
        <button type="button" onClick={() => practise(SITTING)} className="btn-primary mt-5">
          S’exercer sur {SITTING_LENGTH} mots
        </button>
      </PageHead>
      <div className="page">
        <Tabs items={VIEWS} value={view} onChange={setView} label="Les tons" />
        <div role="tabpanel" id={`panel-${view}`} aria-labelledby={`tab-${view}`} className="mt-8 md:mt-10">
          {view === "tones" && <ToneScore pairs={tonePairs.length} onPairs={showPairs} />}
          {view === "pairs" && <TonePairs pairs={tonePairs} progress={progress} onOpen={open} />}
          {view === "sandhi" && <ToneSandhi rules={sandhiRules} />}
        </div>
      </div>
    </>
  );
}
