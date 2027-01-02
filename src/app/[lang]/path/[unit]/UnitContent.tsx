"use client";

import Link from "next/link";
import CourseContent from "@/components/CourseContent";
import ExerciseCover, { Invitation } from "@/components/exercise/ExerciseCover";
import ExerciseSitting from "@/components/exercise/ExerciseSitting";
import { useExercises } from "@/components/exercise/use-exercises";
import IntentLink from "@/components/IntentLink";
import PageHead from "@/components/PageHead";
import { Inline } from "@/components/RichText";
import Tabs from "@/components/Tabs";
import Vocabulary, { type Cards } from "@/components/Vocabulary";
import { cn } from "@/lib/cn";
import type { Answer, Asked } from "@/lib/exercises";
import { checkAchievements, recordXpEvent } from "@/lib/gamification";
import { LANGUAGES, langHref, levelName, type LanguageSegment } from "@/lib/language";
import { EMPTY_PATH_PROGRESS, completeUnit, getPathProgress, isUnitUnlocked } from "@/lib/progress";
import { getGamification, saveGamification } from "@/lib/storage";
import { useStoredState } from "@/lib/use-client-state";
import { useHashView } from "@/lib/use-hash-view";
import { addMistake, markUnitRecalled, settleMistake } from "@/lib/mistakes";
import type { Chapter, CourseUnit, PathProgress, ProficiencyLevel } from "@/types/course";
import { useStudyTime } from "./use-study-time";

/** What this page says of another unit. */
export interface UnitRef {
  id: string;
  /** Its number in the path. */
  position: number;
}

interface Props {
  lang: LanguageSegment;
  unit: Omit<CourseUnit, "exercises">;
  questions: Asked[];
  position: number;
  /** The whole path in order: completing a unit advances through it. */
  chapters: Chapter[];
  level?: ProficiencyLevel;
  /** The one after it in its level. */
  next?: UnitRef;
  prerequisite?: UnitRef;
}

/** On the coloured sheet, over the title. */
const UP = "tap-target cursor-pointer font-semibold underline decoration-1 underline-offset-4 hover:decoration-2";

const pointsFor = (score: number) => Math.round(50 + score * 50);

/**
 * A unit: its lesson, its words, its exercises. The view is in the URL: the
 * lesson has none, so Back from any other returns to where it was being read.
 */
export default function UnitContent({ lang, unit, questions, position, chapters, level, next, prerequisite }: Props) {
  const language = LANGUAGES[lang];
  const [hash, open] = useHashView();
  const [progress, setProgress, ready] = useStoredState<PathProgress>(getPathProgress, EMPTY_PATH_PROGRESS);
  const exercises = useExercises(questions, {
    id: unit.id,
    onAnswer: ({ asked, right }) => (right ? settleMistake(asked.answer) : addMistake(asked.answer)),
    onEnd: grade,
  });
  useStudyTime();

  const levelHref = langHref(lang, level ? `/path/niveau/${level.slug}#chapitre-${unit.chapter}` : "/path");
  const levelLabel = level ? levelName(language, level.level) : "parcours";
  const heading = `Unité ${position}, ${unit.title}`;
  const needed = Math.ceil(unit.requiredScore * questions.length);
  const done = progress.completedUnits.includes(unit.id);
  const best = progress.unitScores[unit.id];
  // Prerendered as a first visitor reads it, so that nothing moves when the page comes to life.
  const locked = !isUnitUnlocked(unit.id, unit, progress);
  const current = { id: progress.currentUnit, position: chapters.flatMap((c) => c.unitIds).indexOf(progress.currentUnit) + 1 };

  const tabs = [
    { id: "cours", label: "Cours" },
    ...(unit.vocabulary.length > 0 ? [{ id: "vocabulaire", label: "Vocabulaire" }] : []),
    { id: "exercices", label: "Exercices" },
  ];
  const view = tabs.find((tab) => tab.id === hash)?.id ?? "cours";

  const words: Cards = {
    words: unit.vocabulary,
    prefix: `course-${unit.id}`,
    lessonId: unit.id,
    reviewHref: langHref(lang, `/revision/${unit.id}`),
  };

  const scoreOf = (answers: Answer[]) => answers.filter((answer) => answer.right).length / questions.length;

  function grade(answers: Answer[]) {
    // Done again whole, it need not be asked again soon.
    if (done) markUnitRecalled(unit.id);
    const score = scoreOf(answers);
    if (score < unit.requiredScore) return;
    setProgress(completeUnit(unit.id, score, unit, chapters));
    const points = pointsFor(score);
    const gamification = getGamification();
    gamification.totalReviews += 1;
    recordXpEvent(gamification, {
      base: points,
      modeBonus: 0,
      streakMultiplier: 1,
      total: points,
      timestamp: new Date().toISOString(),
    });
    gamification.achievements.push(...checkAchievements(gamification));
    saveGamification(gamification);
  }

  if (hash === "questions") {
    const score = scoreOf(exercises.answers);
    return (
      <ExerciseSitting
        lang={lang}
        title={heading}
        exercises={exercises}
        exit={() => open("exercices")}
        above={
          <button type="button" onClick={() => open(null)} className={cn(UP, "text-left")}>
            <Inline>{heading}</Inline>
          </button>
        }
        sign={{ text: unit.icon, readings: [] }}
        note={
          !done
            ? `Il faut ${needed} bonnes réponses sur ${questions.length} pour valider l’unité ${position}.`
            : `L’unité ${position} est validée${next ? `, l’unité ${next.position} est ouverte` : ""}.`
        }
        words={words}
        figures={score >= unit.requiredScore ? [["Points", `+${pointsFor(score)}`]] : []}
        onward={(look) =>
          !done ? (
            <button type="button" onClick={() => open(null)} className={look}>
              Revoir le cours
            </button>
          ) : (
            <Link href={next ? langHref(lang, `/path/${next.id}`) : levelHref} className={look}>
              {next ? `Passer à l’unité\u00a0${next.position}` : `Retour au ${levelLabel}`}
            </Link>
          )
        }
      />
    );
  }

  const invitation = (
    <Invitation
      lang={lang}
      exercises={exercises}
      done={done ? "Unité validée" : undefined}
      note={
        !done
          ? `Avec ${needed} bonnes réponses sur ${questions.length}, l’unité est validée et la suivante s’ouvre.`
          : best !== undefined
            ? `Ta meilleure note\u00a0: ${Math.round(best * 100)} %`
            : undefined
      }
      locked={ready && locked}
      onOpen={() => open("questions")}
    >
      {done && next && (
        <Link href={langHref(lang, `/path/${next.id}`)} className="btn-primary">
          Passer à l’unité&nbsp;{next.position}
        </Link>
      )}
    </Invitation>
  );

  return (
    <>
      <PageHead
        lang={lang}
        title={unit.title}
        sign={{ text: unit.icon, readings: [] }}
        above={
          <>
            Unité {position},{" "}
            <IntentLink href={levelHref} className={UP}>
              {levelLabel}
            </IntentLink>
          </>
        }
        tabs={<Tabs items={tabs} value={view} onChange={(id) => open(id === "cours" ? null : id)} label="Contenu de l’unité" variant="head" />}
      >
        <p lang={language.contentLang} className="chinese text-xl">
          {unit.titleNative}
        </p>
        {/* On a phone it would push what the other views hold under the fold. */}
        <p className={cn("mt-2.5", view !== "cours" && "max-md:hidden")}>
          <Inline>{unit.description}</Inline>
        </p>
        {locked && prerequisite && (
          <div className={cn("mt-5 flex flex-wrap items-center gap-x-6 gap-y-3", !ready && "first-visit")}>
            <p>
              Cette unité s’ouvrira quand tu auras réussi l’unité {prerequisite.position}.
              {current.position !== prerequisite.position && ` Tu en es à l’unité ${current.position}.`}
            </p>
            <Link href={langHref(lang, `/path/${current.id}`)} className="btn-primary">
              Reprendre l’unité {current.position}
            </Link>
          </div>
        )}
      </PageHead>

      <div id={`panel-${view}`} role="tabpanel" aria-labelledby={`tab-${view}`} className="page">
        {view === "cours" && (
          <CourseContent sections={unit.sections} dialogue={unit.dialogue} keyPoints={unit.keyPoints}>
            {invitation}
          </CourseContent>
        )}

        {view === "vocabulaire" && <Vocabulary {...words} />}

        {view === "exercices" && (
          <ExerciseCover exercises={exercises} title={`${questions.length} questions`}>
            {invitation}
          </ExerciseCover>
        )}
      </div>
    </>
  );
}
