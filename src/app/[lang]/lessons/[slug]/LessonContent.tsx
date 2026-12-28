"use client";

import { useState } from "react";
import Link from "next/link";
import CourseContent from "@/components/CourseContent";
import ExerciseCover, { Invitation } from "@/components/exercise/ExerciseCover";
import ExerciseSitting from "@/components/exercise/ExerciseSitting";
import { useExercises } from "@/components/exercise/use-exercises";
import IntentLink from "@/components/IntentLink";
import Native from "@/components/Native";
import PageHead from "@/components/PageHead";
import RichText, { Inline, PROSE } from "@/components/RichText";
import { Glyph } from "@/components/Squares";
import Tabs from "@/components/Tabs";
import Vocabulary from "@/components/Vocabulary";
import { cn } from "@/lib/cn";
import type { Asked } from "@/lib/exercises";
import { LANGUAGES, langHref, type LanguageSegment } from "@/lib/language";
import { getProgress, saveProgress } from "@/lib/storage";
import { useStoredState } from "@/lib/use-client-state";
import { useHashView } from "@/lib/use-hash-view";
import type { Lesson, Phrase } from "@/types";

interface Props {
  lang: LanguageSegment;
  lesson: Omit<Lesson, "quiz">;
  questions: Asked[];
}

/** On the coloured sheet, over the title. */
const UP = "tap-target cursor-pointer font-semibold underline decoration-1 underline-offset-4 hover:decoration-2";

/** A theme, laid out as a unit is. The first view has no hash; not every theme opens on a lesson. */
export default function LessonContent({ lang, lesson, questions }: Props) {
  const language = LANGUAGES[lang];
  const { sections = [], culturalNotes = [] } = lesson;
  const [hash, open] = useHashView();
  const [done, setDone] = useStoredState(() => getProgress().lessonsCompleted.includes(lesson.id), false);
  const [fresh, setFresh] = useState(false);
  const exercises = useExercises(questions, { id: lesson.id });

  const tabs = [
    ...(sections.length > 0 ? [{ id: "cours", label: "Cours" }] : []),
    { id: "vocabulaire", label: "Vocabulaire" },
    { id: "phrases", label: "Phrases" },
    { id: "exercices", label: "Exercices" },
  ];
  const first = tabs[0].id;
  const view = tabs.find((tab) => tab.id === hash)?.id ?? first;

  function complete() {
    const progress = getProgress();
    if (!progress.lessonsCompleted.includes(lesson.id)) {
      progress.lessonsCompleted.push(lesson.id);
      saveProgress(progress);
    }
    setDone(true);
    setFresh(true);
    // The button leaves the page; focus goes to what is written in its place.
    requestAnimationFrame(() => document.getElementById("verdict")?.focus());
  }

  const another = (look: string) => (
    <Link href={langHref(lang, "/lessons")} className={look}>
      Choisir un autre thème
    </Link>
  );

  if (hash === "questions") {
    return (
      <ExerciseSitting
        lang={lang}
        title={lesson.title}
        exercises={exercises}
        exit={() => open("exercices")}
        above={
          <button type="button" onClick={() => open(null)} className={UP}>
            <Inline>{lesson.title}</Inline>
          </button>
        }
        sign={{ text: lesson.icon, readings: [] }}
        onward={(look) =>
          done ? (
            another(look)
          ) : (
            <button
              type="button"
              onClick={() => {
                open("exercices");
                complete();
              }}
              className={look}
            >
              Terminer le thème
            </button>
          )
        }
      />
    );
  }

  const invitation = (
    <Invitation lang={lang} exercises={exercises} done={done ? "Thème terminé" : undefined} fresh={fresh} onOpen={() => open("questions")}>
      {done ? (
        another("btn-primary")
      ) : (
        <button type="button" onClick={complete} className="link tap-target">
          Marquer le thème comme terminé
        </button>
      )}
    </Invitation>
  );

  return (
    <>
      <PageHead
        lang={lang}
        title={lesson.title}
        sign={{ text: lesson.icon, readings: [] }}
        above={
          <IntentLink href={langHref(lang, "/lessons")} className={UP}>
            Mots par thème
          </IntentLink>
        }
        tabs={<Tabs items={tabs} value={view} onChange={(id) => open(id === first ? null : id)} label="Contenu du thème" variant="head" />}
      >
        <p lang={language.contentLang} className="chinese text-xl">
          {lesson.titleNative}
        </p>
        {/* On a phone it would push what the other views hold under the fold. */}
        <p className={cn("mt-2.5", view !== first && "max-md:hidden")}>
          <Inline>{lesson.description}</Inline>
        </p>
      </PageHead>

      <div id={`panel-${view}`} role="tabpanel" aria-labelledby={`tab-${view}`} className="page">
        {view === "cours" && <CourseContent sections={sections}>{invitation}</CourseContent>}

        {view === "vocabulaire" && (
          <Vocabulary
            words={lesson.vocabulary}
            prefix={lesson.id}
            lessonId={lesson.id}
            reviewHref={langHref(lang, `/revision/${lesson.slug}`)}
            onAdd={(cards) => {
              const progress = getProgress();
              progress.termsLearned = Math.max(progress.termsLearned, cards.filter((card) => card.repetitions > 0).length);
              saveProgress(progress);
            }}
          />
        )}

        {view === "phrases" && (
          <div className="grid gap-x-16 gap-y-14 lg:grid-cols-[1fr_22rem]">
            <ul className="ruled self-start">
              {lesson.phrases.map((phrase) => (
                <PhraseRow key={phrase.native} phrase={phrase} />
              ))}
            </ul>
            {culturalNotes.length > 0 && <Culture lang={language.contentLang} notes={culturalNotes} />}
          </div>
        )}

        {view === "exercices" && (
          <ExerciseCover exercises={exercises} title={`${questions.length} questions`}>
            {invitation}
          </ExerciseCover>
        )}
      </div>
    </>
  );
}

function PhraseRow({ phrase: { french, context, ...text } }: { phrase: Phrase }) {
  return (
    <li className="py-5">
      <Native {...text} size="xl" />
      <p className="mt-1.5 max-w-[62ch] text-lg leading-snug font-bold">
        <Inline>{french}</Inline>
      </p>
      {context && (
        <p className={cn("mt-1.5 max-w-[62ch] text-sm text-soft", PROSE)}>
          <Inline>{context}</Inline>
        </p>
      )}
    </li>
  );
}

/** What the country makes of these situations, beside what one says in them. */
function Culture({ lang, notes }: { lang: string; notes: string[] }) {
  return (
    <aside aria-labelledby="culture">
      <h2 id="culture" className="mb-3 flex items-center gap-3 text-xl">
        <Glyph char="文" lang={lang} size="2.75rem" className="text-spot" />
        Culture
      </h2>
      <ul className="ruled text-sm">
        {notes.map((note) => (
          <li key={note} className="py-4">
            <RichText>{note}</RichText>
          </li>
        ))}
      </ul>
    </aside>
  );
}
