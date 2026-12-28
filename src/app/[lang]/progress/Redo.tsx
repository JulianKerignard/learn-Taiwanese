"use client";

import { useState } from "react";
import ExerciseRunner from "@/components/ExerciseRunner";
import MarkedCopy, { TO_REDO } from "@/components/MarkedCopy";
import PageHead from "@/components/PageHead";
import SittingHead from "@/components/SittingHead";
import { count } from "@/lib/french";
import { LANGUAGES, type LanguageSegment } from "@/lib/language";
import { getMistakes, stampDay } from "@/lib/storage";
import { useClientState } from "@/lib/use-client-state";
import { Row } from "./Corrections";
import { NOBODY, readLearner } from "./learner";
import { PER_SITTING, settle, unsettled, useMissed, type Missed } from "./mistakes";

const TITLE = "Questions à reprendre";

interface Props {
  lang: LanguageSegment;
  onExit: () => void;
}

/** Asks again what is most often missed. It reads for itself what there is to ask: its address can be reloaded. */
export default function Redo({ lang, onExit }: Props) {
  const [learner, , ready] = useClientState(readLearner, NOBODY);
  const missed = useMissed(lang, learner);
  const [sitting, setSitting] = useState(0);
  if (!ready || !missed) return <SittingHead title={TITLE} exit={onExit} lang={LANGUAGES[lang].contentLang} />;
  if (missed.length === 0) {
    return (
      <>
        <PageHead lang={lang} title="Rien à reprendre" sign="progress" tabs={null} />
        <div className="page">
          <Back onExit={onExit} look="btn-primary" />
        </div>
      </>
    );
  }
  return <Sitting key={sitting} lang={lang} all={missed} onExit={onExit} onRestart={() => setSitting(sitting + 1)} />;
}

function Back({ onExit, look }: { onExit: () => void; look: string }) {
  return (
    <button type="button" onClick={onExit} className={look}>
      Voir le bulletin
    </button>
  );
}

function Sitting({ lang, all, onExit, onRestart }: Props & { all: Missed[]; onRestart: () => void }) {
  const asked = all.slice(0, PER_SITTING);
  const [before] = useState(getMistakes);
  const [end, setEnd] = useState<{ missed: Missed[]; left: number; stamped: boolean } | null>(null);

  function finish() {
    const now = getMistakes();
    const again = ({ answer }: Missed) => now[answer] !== before[answer];
    for (const question of asked) if (!again(question)) settle(question.answer);
    const still = new Set(unsettled(getMistakes()).map(([answer]) => answer));
    setEnd({ missed: asked.filter(again), left: all.filter(({ answer }) => still.has(answer)).length, stamped: stampDay() });
  }

  if (!end) {
    return (
      <>
        <SittingHead title={TITLE} exit={onExit} lang={LANGUAGES[lang].contentLang} />
        <div className="page">
          <ExerciseRunner exercises={asked.map(({ exercise }) => exercise)} onComplete={finish} />
        </div>
      </>
    );
  }
  const right = asked.length - end.missed.length;
  const redo = right / asked.length < TO_REDO;
  const again = (
    <button type="button" onClick={onRestart} className={redo ? "btn-primary" : "btn-secondary"}>
      Les refaire
    </button>
  );
  return (
    <MarkedCopy
      lang={lang}
      title={TITLE}
      above="Progression"
      sign="progress"
      right={right}
      total={asked.length}
      stamped={end.stamped}
      note={end.left > 0 ? `Il reste ${count(end.left, "question")} à reprendre.` : "Il n’y a plus rien à reprendre."}
      actions={
        <>
          {redo && again}
          <Back onExit={onExit} look={redo ? "btn-secondary" : "btn-primary"} />
        </>
      }
    >
      {end.missed.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl md:text-2xl">À reprendre</h2>
          <ol className="ruled">
            {end.missed.map((question) => (
              <Row key={question.answer} lang={lang} question={question} />
            ))}
          </ol>
        </section>
      )}
    </MarkedCopy>
  );
}
