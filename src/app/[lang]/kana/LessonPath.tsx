"use client";

import Mixed from "@/components/Mixed";
import InkCount from "@/components/signs/InkCount";
import LessonRow from "@/components/signs/LessonRow";
import NextLesson from "@/components/signs/NextLesson";
import { cn } from "@/lib/cn";
import { upcomingLessons } from "@/lib/kana";
import { LANGUAGES, type LanguageSegment } from "@/lib/language";
import { allMastered, type SignAnswer } from "@/lib/mastery";
import { useHashView } from "@/lib/use-hash-view";
import type { KanaLesson as Lesson, KanaProgress, KanaScript } from "@/types/kana";
import { GROUP_TEXTS, NOUN, lessonGroups, lessonsOf, signsOf, type KanaCourse } from "./kana-ui";
import KanaLesson from "./KanaLesson";

/** The lessons of one script, by kind of sign. An open one takes the page over. */
export default function LessonPath({
  lang,
  script,
  course,
  progress,
  ready,
  onAnswer,
}: {
  lang: LanguageSegment;
  script: KanaScript;
  course: KanaCourse;
  progress: KanaProgress;
  ready: boolean;
  onAnswer: (answer: SignAnswer) => void;
}) {
  const { kana, lessons } = course;
  // In the URL: Back closes the lesson instead of leaving the page.
  const [openId, open] = useHashView();
  const numberOf = (lesson: Lesson) => lessonsOf(lessons, lesson.script).indexOf(lesson) + 1;

  const at = lessons.findIndex((lesson) => lesson.id === openId);
  if (at >= 0) {
    // The katakana follow the hiragana: after the last lesson of one, the first of the other.
    const following = lessons[at + 1];
    return (
      <KanaLesson
        key={lessons[at].id}
        lang={lang}
        lesson={lessons[at]}
        number={numberOf(lessons[at])}
        course={course}
        progress={progress}
        onAnswer={onAnswer}
        onClose={() => open(null)}
        onNext={following && (() => open(following.id))}
      />
    );
  }

  const own = lessonsOf(lessons, script);
  const entriesOf = (lesson: Lesson) => signsOf(kana, lesson.kana).map(({ id, char }) => ({ id, text: char }));
  const next = upcomingLessons(own, progress).at(0);
  return (
    <div className="page grid gap-y-12 pt-8 md:pt-12">
      {/* The prerender holds a first visit: see .until-ready. */}
      {next && (
        <NextLesson
          above={`Leçon ${numberOf(next)}`}
          title={next.title}
          signs={entriesOf(next)}
          noun={NOUN}
          about="à tracer, puis à reconnaître"
          progress={progress}
          onOpen={() => open(next.id)}
          className={cn("md:mb-8", !ready && "until-ready")}
        />
      )}
      {lessonGroups(own, kana).map(({ group, lessons: groupLessons }) => (
        <section key={group} className="grid gap-x-12 gap-y-4 md:grid-cols-[17rem_1fr]">
          <div className="md:sticky md:top-20 md:self-start">
            <h2 className="text-xl md:text-2xl">{GROUP_TEXTS[group].title}</h2>
            <p className="mt-2">
              <Mixed>{GROUP_TEXTS[group].text}</Mixed>
            </p>
            <InkCount
              ids={groupLessons.flatMap((lesson) => lesson.kana)}
              noun={NOUN}
              progress={progress}
              squares
              className="mt-3"
            />
          </div>
          <ol className="ruled">
            {groupLessons.map((lesson) => (
              <LessonRow
                key={lesson.id}
                id={lesson.id}
                number={numberOf(lesson)}
                title={lesson.title}
                signs={entriesOf(lesson)}
                progress={progress}
                perLine={6}
                done={ready && allMastered(lesson.kana, progress)}
                language={LANGUAGES[lang]}
                onOpen={() => open(lesson.id)}
              />
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
