"use client";

import type { ReactNode } from "react";
import InkCount from "@/components/signs/InkCount";
import LessonRow from "@/components/signs/LessonRow";
import NextLesson from "@/components/signs/NextLesson";
import { useQuiz } from "@/components/signs/useQuiz";
import { cn } from "@/lib/cn";
import { LANGUAGES, levelName, type LanguageSegment } from "@/lib/language";
import { allMastered, dueSigns, type SignAnswer } from "@/lib/mastery";
import { SKIP_OFFSCREEN } from "@/lib/offscreen";
import { useClientState } from "@/lib/use-client-state";
import { useHashView } from "@/lib/use-hash-view";
import type { KanjiProgress } from "@/types/kanji";
import { NOUN, lessonGroups, nextLesson, type KanjiCourse, type PageLesson } from "./kanji-ui";
import KanjiLesson from "./KanjiLesson";
import KanjiReview, { REVIEW_VIEW } from "./KanjiReview";

/** Squares to a line in the list of lessons. */
const PER_LINE = 10;

const clock = () => Date.now();

const signsOf = (lesson: PageLesson) => lesson.kanji.map((char) => ({ id: char, text: char }));

/** The kanji to review, the lesson to take now or what comes `before` it, then all of them, by level. An open one takes the page over. */
export default function KanjiPath({
  lang,
  course,
  currentUnit,
  progress,
  ready,
  before,
  onAnswer,
}: {
  lang: LanguageSegment;
  course: KanjiCourse;
  /** The number of the learner's unit on the course path; 0 before the first. */
  currentUnit: number;
  progress: KanjiProgress;
  ready: boolean;
  before: ReactNode;
  onAnswer: (answer: SignAnswer) => void;
}) {
  const { lessons } = course;
  const language = LANGUAGES[lang];
  // In the URL: Back closes the lesson instead of leaving the page.
  const [openId, open] = useHashView();
  const [now] = useClientState(clock, 0);
  const review = useQuiz(onAnswer);

  const at = lessons.findIndex((lesson) => lesson.unitId === openId);
  if (at >= 0) {
    const following = lessons[at + 1];
    return (
      <KanjiLesson
        key={lessons[at].unitId}
        lang={lang}
        lesson={lessons[at]}
        course={course}
        progress={progress}
        onAnswer={onAnswer}
        onClose={() => open(null)}
        onNext={following && (() => open(following.unitId))}
      />
    );
  }

  const isCurrent = (lesson: PageLesson) => lesson.path && lesson.unitNumber === currentUnit;
  const next = nextLesson(lessons, progress, currentUnit);
  const taught = new Set(lessons.flatMap((lesson) => lesson.kanji));
  const due = dueSigns(progress, now).filter((char) => taught.has(char));
  const reviewing = openId === REVIEW_VIEW && review.quiz.items.length > 0;
  const toReview = (reviewing || due.length > 0) && (
    <KanjiReview {...{ lang, course, progress, due, next, open }} sitting={review} onStage={reviewing} />
  );
  if (reviewing) return toReview;
  return (
    <div className="page grid gap-y-14 pt-8 md:gap-y-20 md:pt-12">
      {/* The prerender holds a first visit: see .until-ready. */}
      {toReview ||
        before ||
        (next && (
          <NextLesson
            above={`Leçon ${next.number}`}
            title={next.unitTitle}
            signs={signsOf(next)}
            noun={NOUN}
            about={!next.path ? "que le parcours n’écrit pas" : `pour écrire les mots de l’unité ${next.unitNumber}${isCurrent(next) ? ", celle où tu en es" : ""}`}
            progress={progress}
            onOpen={() => open(next.unitId)}
            className={cn(!ready && "until-ready")}
          />
        ))}
      <div className="grid gap-y-12">
        {/* Headings two squares of the head wide, gap included: the titles need the room. */}
        {lessonGroups(lessons).map((group) => (
          <section key={group.level} className="grid gap-x-12 gap-y-5 md:grid-cols-[11rem_1fr]">
            <div className="md:sticky md:top-20 md:self-start">
              <h2 className="text-xl md:text-2xl">{group.level === null ? "Hors parcours" : levelName(language, group.level)}</h2>
              {group.level === null && <p className="mt-2">Ceux des thèmes et des lectures, que le parcours n’écrit pas.</p>}
              <InkCount
                ids={group.lessons.flatMap((lesson) => lesson.kanji)}
                noun={NOUN}
                progress={progress}
                squares
                className="mt-3"
              />
            </div>
            <ol className="ruled">
              {group.lessons.map((lesson) => (
                <LessonRow
                  key={lesson.unitId}
                  id={lesson.unitId}
                  number={lesson.number}
                  title={lesson.unitTitle}
                  note={lesson.path ? `Unité ${lesson.unitNumber}${isCurrent(lesson) ? ", celle où tu en es" : ""}` : undefined}
                  signs={signsOf(lesson)}
                  progress={progress}
                  perLine={PER_LINE}
                  done={ready && allMastered(lesson.kanji, progress)}
                  language={language}
                  onOpen={() => open(lesson.unitId)}
                  className={cn(
                    SKIP_OFFSCREEN,
                    lesson.kanji.length > PER_LINE
                      ? "[--offscreen-size:11rem] lg:[--offscreen-size:7.7rem]"
                      : "[--offscreen-size:9rem] lg:[--offscreen-size:5.5rem]"
                  )}
                />
              ))}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}
