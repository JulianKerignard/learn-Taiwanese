"use client";

import { useState } from "react";
import Discover from "@/components/signs/Discover";
import { resultsOf, type QuizItem } from "@/components/signs/quiz";
import SignCopy from "@/components/signs/SignCopy";
import SignQuiz from "@/components/signs/SignQuiz";
import { useQuiz } from "@/components/signs/useQuiz";
import { LANGUAGES, type LanguageSegment } from "@/lib/language";
import type { SignAnswer } from "@/lib/mastery";
import type { KanjiProgress } from "@/types/kanji";
import { NOUN, buildLessonQuiz, cardsOf, entryOf, lessonTitle, oneMore, redoQuestions, type KanjiCourse, type PageLesson } from "./kanji-ui";
import KanjiNotes, { Meaning } from "./KanjiNotes";

/** One lesson: its kanji one by one, a quiz, the copy. */
export default function KanjiLesson({
  lang,
  lesson,
  course,
  progress,
  onAnswer,
  onClose,
  onNext,
}: {
  lang: LanguageSegment;
  lesson: PageLesson;
  course: KanjiCourse;
  progress: KanjiProgress;
  onAnswer: (answer: SignAnswer) => void;
  onClose: () => void;
  onNext?: () => void;
}) {
  const [step, setStep] = useState<"discover" | "quiz" | "done">("discover");
  const [index, setIndex] = useState(0);
  const { quiz, stamped, start, change } = useQuiz(onAnswer);
  const title = lessonTitle(lesson);
  const cards = cardsOf(course.kanji, lesson.kanji);

  function ask(items: QuizItem[]) {
    start(items);
    setStep("quiz");
  }
  const askLesson = () => ask(buildLessonQuiz(lesson, course, progress, Math.random));

  switch (step) {
    case "discover":
      return (
        <Discover
          title={title}
          signs={lesson.kanji}
          index={index}
          unit="Kanji"
          heading={<Meaning card={cards[index]} language={LANGUAGES[lang]} className="[--size:2.5rem] md:[--size:4rem]" />}
          onIndex={setIndex}
          onDone={askLesson}
          onExit={onClose}
        >
          <KanjiNotes card={cards[index]} words={course.words} />
        </Discover>
      );
    case "quiz":
      return (
        <SignQuiz
          title={title}
          quiz={quiz}
          last="Voir ma copie"
          ask={(id) => oneMore(id, course, progress, Math.random)}
          onChange={change}
          onDone={() => setStep("done")}
          onExit={onClose}
        />
      );
    case "done": {
      const again = { label: "Refaire le quiz", onClick: askLesson };
      const next = onNext ? { label: "Leçon suivante", onClick: onNext } : { label: "Toutes les leçons", onClick: onClose };
      return (
        <SignCopy
          lang={lang}
          title={`Leçon ${lesson.number} terminée`}
          head="kanji"
          noun={NOUN}
          results={resultsOf(quiz)}
          signs={course.kanji.map((card) => entryOf(card, course.words))}
          progress={progress}
          stamped={stamped}
          actions={(passed) => (passed ? [next, again] : [again, next])}
          onRedo={(ids) => ask(redoQuestions(ids, course, progress, Math.random))}
          onLessons={onClose}
        />
      );
    }
  }
}
