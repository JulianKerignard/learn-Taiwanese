"use client";

import LessonRow from "@/components/signs/LessonRow";
import NextLesson from "@/components/signs/NextLesson";
import Tally from "@/components/Tally";
import { cn } from "@/lib/cn";
import { isLessonMastered, isMastered } from "@/lib/kanji";
import { LANGUAGES, levelName, type LanguageSegment } from "@/lib/language";
import { SKIP_OFFSCREEN } from "@/lib/offscreen";
import { useHashView } from "@/lib/use-hash-view";
import type { KanjiProgress } from "@/types/kanji";
import { lessonGroups, nextLesson, type KanjiCourse, type PageLesson } from "./kanji-ui";
import KanjiLesson from "./KanjiLesson";

/** Squares to a line in the list of lessons. */
const PER_LINE = 10;

const signsOf = (lesson: PageLesson) => lesson.kanji.map((char) => ({ id: char, text: char }));

/** The lesson to take now, then all of them, by level. An open one takes the page over. */
export default function KanjiPath({
  lang,
  course,
  currentUnit,
  progress,
  ready,
  onAnswer,
}: {
  lang: LanguageSegment;
  course: KanjiCourse;
  /** The number of the learner's unit on the course path; 0 before the first. */
  currentUnit: number;
  progress: KanjiProgress;
  ready: boolean;
  onAnswer: (char: string, correct: boolean) => void;
}) {
  const { lessons } = course;
  const language = LANGUAGES[lang];
  // In the URL: Back closes the lesson instead of leaving the page.
  const [openId, open] = useHashView();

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
  return (
    <div className="page grid gap-y-14 pt-8 md:gap-y-20 md:pt-12">
      {/* The prerender holds a first visit: see .until-ready. */}
      {next && (
        <NextLesson
          above={!next.path ? "Hors parcours" : `Unité ${next.unitNumber}${isCurrent(next) ? ", celle où tu en es" : ""}`}
          title={next.unitTitle}
          signs={signsOf(next)}
          noun={["kanji", "kanji"]}
          about={next.path ? "pour écrire ses mots" : "que le parcours n’écrit pas"}
          progress={progress}
          onOpen={() => open(next.unitId)}
          className={cn(!ready && "until-ready")}
        />
      )}
      <div className="grid gap-y-12">
        {lessonGroups(lessons).map((group) => {
          const chars = group.lessons.flatMap((lesson) => lesson.kanji);
          const mastered = chars.filter((char) => isMastered(progress[char])).length;
          return (
            // Two squares of the head, gap included: the titles need the room.
            <section key={group.level} className="grid gap-x-12 gap-y-5 md:grid-cols-[11rem_1fr]">
              <div className="md:sticky md:top-20 md:self-start">
                <h2 className="text-xl md:text-2xl">{group.level === null ? "Hors parcours" : levelName(language, group.level)}</h2>
                {group.level === null && <p className="mt-2">Ceux des thèmes et des lectures, que le parcours n’écrit pas.</p>}
                <Tally value={mastered} max={chars.length} className="mt-3" />
                <p className="mt-2 text-sm text-soft tabular-nums">
                  {mastered > 0 ? `${mastered} / ${chars.length} acquis` : `${chars.length} kanji`}
                </p>
              </div>
              <ol className="ruled">
                {group.lessons.map((lesson) => (
                  <LessonRow
                    key={lesson.unitId}
                    id={lesson.unitId}
                    number={lesson.path ? lesson.unitNumber : undefined}
                    title={lesson.unitTitle}
                    note={isCurrent(lesson) ? "Ton unité en cours" : undefined}
                    signs={signsOf(lesson)}
                    progress={progress}
                    perLine={PER_LINE}
                    done={ready && isLessonMastered(lesson, progress)}
                    language={language}
                    onOpen={() => open(lesson.unitId)}
                    className={cn(
                      SKIP_OFFSCREEN,
                      lesson.kanji.length > PER_LINE
                        ? "[--offscreen-size:10rem] lg:[--offscreen-size:7.7rem]"
                        : "[--offscreen-size:8rem] lg:[--offscreen-size:4.9rem]"
                    )}
                  />
                ))}
              </ol>
            </section>
          );
        })}
      </div>
    </div>
  );
}
