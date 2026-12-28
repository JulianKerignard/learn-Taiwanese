"use client";

import { useState } from "react";
import Mixed from "@/components/Mixed";
import { useContentLang } from "@/components/ContentLanguage";
import type { LanguageSegment, SignKey } from "@/lib/language";
import { SKIP_OFFSCREEN } from "@/lib/offscreen";
import { cn } from "@/lib/cn";
import { count } from "@/lib/french";
import { useHashView } from "@/lib/use-hash-view";
import Pick from "./Pick";
import { resultsOf, type QuizItem, type SignEntry, type SignProgress } from "./quiz";
import SignCopy from "./SignCopy";
import SignQuiz from "./SignQuiz";
import TickBox from "./TickBox";
import { useQuiz } from "./useQuiz";

/** The drill's name in the URL: Back leaves the sitting, not the page. */
export const DRILL_VIEW = "quiz";

const QUESTIONS = 20;
/** Lessons listed until they are all asked for: the latest ones, and the next. */
const LISTED = 6;
const NONE = "aucun pour l’instant";

type Source = "lessons" | "seen" | "weak";

/** Signs answered at least once and not in ink yet, the most fragile first. */
function weakSigns(signs: SignEntry[], progress: SignProgress, limit: number): SignEntry[] {
  const accuracy = ({ id }: SignEntry) => progress[id].correct / progress[id].seen;
  return signs
    .filter(({ id }) => progress[id]?.seen > 0 && (progress[id].box ?? 0) <= 2)
    .sort((a, b) => progress[a.id].box - progress[b.id].box || accuracy(a) - accuracy(b))
    .slice(0, limit);
}

/** Twenty questions on the signs and the exercise the learner chooses. */
export default function Drill<Mode extends string>({
  lang,
  head,
  modes,
  lessons,
  signs,
  progress,
  weakLimit,
  noun,
  build,
  onAnswer,
}: {
  lang: LanguageSegment;
  /** The page's own word, on the copy. */
  head: SignKey;
  modes: { id: Mode; label: string; note: string }[];
  lessons: { id: string; number: number; title: string; signs: string[] }[];
  signs: SignEntry[];
  progress: SignProgress;
  weakLimit: number;
  /** What the signs are called: one, several. */
  noun: [one: string, many: string];
  /** `count` questions of `mode` on the signs `ids`; `seen` have been met already. */
  build: (ids: string[], seen: string[], mode: Mode, count: number) => QuizItem[];
  onAnswer: (id: string, correct: boolean) => void;
}) {
  const [view, open] = useHashView();
  const { quiz, stamped, start, change } = useQuiz(onAnswer);
  const [done, setDone] = useState(false);
  const [mode, setMode] = useState(modes[0].id);
  // null: nothing picked by hand yet.
  const [source, setSource] = useState<Source | null>(null);
  const [picked, setPicked] = useState<string[] | null>(null);
  /** Every lesson is listed. */
  const [all, setAll] = useState(false);

  const named = (n: number) => count(n, ...noun);
  const textOf = new Map(signs.map(({ id, text }) => [id, text]));
  const isSeen = (id: string) => progress[id]?.seen > 0;
  const seen = signs.filter(({ id }) => isSeen(id));
  const weak = weakSigns(signs, progress, weakLimit);
  const from = source ?? (seen.length > 0 ? "seen" : "lessons");
  const latest = lessons.findLastIndex((lesson) => lesson.signs.some(isSeen));
  const ticked = new Set(picked ?? [lessons[Math.max(latest, 0)].id]);
  const recent = Math.max(0, latest + 2 - LISTED);
  const pool =
    from === "seen" ? seen.map(({ id }) => id)
    : from === "weak" ? weak.map(({ id }) => id)
    : lessons.filter(({ id }) => ticked.has(id)).flatMap((lesson) => lesson.signs);

  function launch(ids: string[], questions: number) {
    start(build(ids, seen.map(({ id }) => id), mode, questions));
    setDone(false);
    open(DRILL_VIEW);
  }
  const launchAll = () => launch(pool, QUESTIONS);

  function toggle(id: string) {
    setPicked(ticked.has(id) ? [...ticked].filter((other) => other !== id) : [...ticked, id]);
  }

  if (quiz.items.length > 0 && view === DRILL_VIEW) {
    if (done) {
      return (
        <SignCopy
          lang={lang}
          title="Quiz terminé"
          head={head}
          noun={noun}
          results={resultsOf(quiz)}
          signs={signs}
          progress={progress}
          stamped={stamped}
          actions={() => [
            { label: `Encore ${QUESTIONS} questions`, onClick: launchAll },
            { label: "Changer les réglages", onClick: () => open(null) },
          ]}
          onRedo={(ids) => launch(ids, 2 * ids.length)}
        />
      );
    }
    return (
      <SignQuiz
        title="Quiz"
        quiz={quiz}
        last="Voir ma copie"
        onChange={change}
        onDone={() => setDone(true)}
        onExit={() => open(null)}
      />
    );
  }

  return (
    <div className="page grid grid-cols-1 gap-y-8 pt-8 md:pt-10">
      <Pick legend="Quel exercice&nbsp;?" className="md:grid-cols-4" options={modes} value={mode} onChange={setMode} />
      <div>
        <Pick
          legend={`Sur quels ${noun[1]} ?`}
          className="md:grid-cols-3"
          options={[
            { id: "seen", label: "Tout ce que j’ai vu", note: seen.length > 0 ? named(seen.length) : NONE, disabled: seen.length === 0 },
            { id: "weak", label: "Mes points faibles", note: weak.length > 0 ? named(weak.length) : NONE, disabled: weak.length === 0 },
            { id: "lessons", label: "Des leçons", note: count(ticked.size, "cochée") },
          ]}
          value={from}
          onChange={setSource}
        />
        {from === "lessons" && (
          <fieldset className="mt-5 min-w-0">
            <legend className="sr-only">Les leçons à travailler</legend>
            <div className="ruled">
              {(all ? lessons : lessons.slice(recent, recent + LISTED)).map((lesson) => (
                <LessonBox
                  key={lesson.id}
                  number={lesson.number}
                  title={lesson.title}
                  signs={lesson.signs.map((id) => textOf.get(id)).join(" ")}
                  checked={ticked.has(lesson.id)}
                  onToggle={() => toggle(lesson.id)}
                />
              ))}
            </div>
            <div className="mt-3 flex min-h-11 items-center justify-between gap-6 text-sm">
              {lessons.length > LISTED && (
                <button type="button" onClick={() => setAll((were) => !were)} className="link tap-target">
                  {all ? "Réduire la liste" : `Afficher les ${lessons.length} leçons`}
                </button>
              )}
              {ticked.size > 1 && (
                <button type="button" onClick={() => setPicked([])} className="link tap-target">
                  Tout décocher
                </button>
              )}
            </div>
          </fieldset>
        )}
      </div>
      <div className="items-center gap-6 md:flex">
        <button type="button" onClick={launchAll} disabled={pool.length === 0} className="btn-primary max-md:w-full">
          {pool.length > 0 ? `Lancer ${QUESTIONS} questions` : "Coche une leçon"}
        </button>
        {pool.length > 0 && (
          <p className="text-sm max-md:mt-3">{named(pool.length)} en jeu. Les plus fragiles reviennent plus souvent.</p>
        )}
      </div>
    </div>
  );
}

function LessonBox({
  number,
  title,
  signs,
  checked,
  onToggle,
}: {
  number: number;
  title: string;
  signs: string;
  checked: boolean;
  onToggle: () => void;
}) {
  const contentLang = useContentLang();
  return (
    <label className={cn(SKIP_OFFSCREEN, "relative flex min-h-12 cursor-pointer items-center gap-3 py-2 [--offscreen-size:5rem] md:[--offscreen-size:3rem] hover:bg-wash has-focus-visible:outline-3 has-focus-visible:-outline-offset-3 has-focus-visible:outline-spot")}>
      <TickBox checked={checked} onChange={onToggle} />
      <span className="w-6 shrink-0 text-sm text-soft tabular-nums">{number}</span>
      <span className="min-w-0 flex-1 md:grid md:grid-cols-2 md:items-baseline md:gap-4">
        <span className="block font-semibold">
          <Mixed>{title}</Mixed>
        </span>
        <span lang={contentLang} className="chinese block truncate text-lg leading-snug text-soft">
          {signs}
        </span>
      </span>
    </label>
  );
}
