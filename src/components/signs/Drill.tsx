"use client";

import { useState } from "react";
import { Tick } from "@/components/RedPen";
import Mixed from "@/components/Mixed";
import { useContentLang } from "@/components/ContentLanguage";
import { Thumb } from "@/components/Question";
import type { LanguageSegment, SignKey } from "@/lib/language";
import { SKIP_OFFSCREEN } from "@/lib/offscreen";
import { cn } from "@/lib/cn";
import { count } from "@/lib/french";
import { useHashView } from "@/lib/use-hash-view";
import Pick from "./Pick";
import { resultsOf, type Quiz, type QuizItem, type SignEntry, type SignProgress } from "./quiz";
import SignCopy from "./SignCopy";
import SignQuiz from "./SignQuiz";

/** The drill's name in the URL: Back leaves the sitting, not the page. */
export const DRILL_VIEW = "entrainement";

const QUESTIONS = 20;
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
  lessons: { id: string; title: string; signs: string[] }[];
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
  const [quiz, setQuiz] = useState<(Quiz & { done?: boolean }) | null>(null);
  const [mode, setMode] = useState(modes[0].id);
  const [source, setSource] = useState<Source>("lessons");
  // null: nothing ticked by hand yet, so the lessons already started, or the first.
  const [picked, setPicked] = useState<string[] | null>(null);

  const named = (n: number) => count(n, ...noun);
  const textOf = new Map(signs.map(({ id, text }) => [id, text]));
  const isSeen = (id: string) => progress[id]?.seen > 0;
  const seen = signs.filter(({ id }) => isSeen(id));
  const weak = weakSigns(signs, progress, weakLimit);
  const started = lessons.filter((lesson) => lesson.signs.some(isSeen));
  const ticked = new Set(picked ?? (started.length > 0 ? started : lessons.slice(0, 1)).map(({ id }) => id));
  const pool =
    source === "seen" ? seen.map(({ id }) => id)
    : source === "weak" ? weak.map(({ id }) => id)
    : lessons.filter(({ id }) => ticked.has(id)).flatMap((lesson) => lesson.signs);

  function start() {
    setQuiz({ items: build(pool, seen.map(({ id }) => id), mode, QUESTIONS), marks: [] });
    open(DRILL_VIEW);
  }

  function toggle(id: string) {
    setPicked(ticked.has(id) ? [...ticked].filter((other) => other !== id) : [...ticked, id]);
  }

  if (quiz && view === DRILL_VIEW) {
    if (quiz.done) {
      const asked = new Set(quiz.items.map(({ id }) => id));
      return (
        <SignCopy
          lang={lang}
          title="Entraînement terminé"
          head={head}
          results={resultsOf(quiz)}
          signs={signs.filter(({ id }) => asked.has(id))}
          progress={progress}
          actions={
            <>
              <button type="button" onClick={start} className="btn-primary">
                Encore {QUESTIONS} questions
              </button>
              <button type="button" onClick={() => open(null)} className="link tap-target">
                Changer les réglages
              </button>
            </>
          }
        />
      );
    }
    return (
      <SignQuiz
        title="Entraînement"
        quiz={quiz}
        last="Voir ma copie"
        onMark={(item, correct) => {
          onAnswer(item.id, correct);
          setQuiz({ ...quiz, marks: [...quiz.marks, correct] });
        }}
        onDone={() => setQuiz({ ...quiz, done: true })}
        onExit={() => open(null)}
      />
    );
  }

  return (
    <div className="page grid grid-cols-1 gap-y-8 pt-10 max-md:pb-40 md:pt-12">
      <Pick legend="Quel exercice ?" className="md:grid-cols-4" options={modes} value={mode} onChange={setMode} />
      <div className="grid gap-2.5 md:grid-cols-4">
        <div className="md:col-span-3">
          <Pick
            legend="Sur quels signes ?"
            className="sm:grid-cols-3"
            options={[
              { id: "lessons", label: "Des leçons", note: count(ticked.size, "cochée") },
              { id: "seen", label: "Tout ce que j’ai vu", note: seen.length > 0 ? named(seen.length) : NONE, disabled: seen.length === 0 },
              { id: "weak", label: "Mes points faibles", note: weak.length > 0 ? named(weak.length) : NONE, disabled: weak.length === 0 },
            ]}
            value={source}
            onChange={setSource}
          />
        </div>
        <Thumb className="md:flex md:flex-col md:justify-end">
          <button type="button" onClick={start} disabled={pool.length === 0} className="btn-primary w-full md:min-h-16">
            {pool.length > 0 ? `Lancer ${QUESTIONS} questions` : "Coche une leçon"}
          </button>
        </Thumb>
      </div>
      <div>
        <div className="flex min-h-12 items-center justify-between gap-6 text-sm">
          <p>
            {pool.length > 0 && `${named(pool.length)} en jeu. Les plus fragiles reviennent plus souvent.`}
          </p>
          {source === "lessons" && ticked.size > 1 && (
            <button type="button" onClick={() => setPicked([])} className="link tap-target shrink-0">
              Tout décocher
            </button>
          )}
        </div>
        {source === "lessons" && (
          <fieldset className="min-w-0">
            <legend className="sr-only">Les leçons à travailler</legend>
            <div className="ruled">
              {lessons.map((lesson) => (
                <LessonBox
                  key={lesson.id}
                  title={lesson.title}
                  signs={lesson.signs.map((id) => textOf.get(id)).join(" ")}
                  checked={ticked.has(lesson.id)}
                  onToggle={() => toggle(lesson.id)}
                />
              ))}
            </div>
          </fieldset>
        )}
      </div>
    </div>
  );
}

function LessonBox({
  title,
  signs,
  checked,
  onToggle,
}: {
  title: string;
  signs: string;
  checked: boolean;
  onToggle: () => void;
}) {
  const contentLang = useContentLang();
  return (
    <label className={cn(SKIP_OFFSCREEN, "flex min-h-12 cursor-pointer items-center gap-3 py-2 [--offscreen-size:5rem] md:[--offscreen-size:3rem] hover:bg-wash has-focus-visible:outline-3 has-focus-visible:-outline-offset-3 has-focus-visible:outline-spot")}>
      <input type="checkbox" checked={checked} onChange={onToggle} className="peer sr-only" />
      <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center border-[1.5px] border-soft text-transparent peer-checked:border-spot peer-checked:bg-spot peer-checked:text-white">
        <Tick className="size-4" />
      </span>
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
