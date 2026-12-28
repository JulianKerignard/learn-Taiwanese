"use client";

import { useState } from "react";
import Discover from "@/components/signs/Discover";
import { resultsOf, type Quiz } from "@/components/signs/quiz";
import SignCopy from "@/components/signs/SignCopy";
import SignQuiz from "@/components/signs/SignQuiz";
import { LANGUAGES, type LanguageSegment } from "@/lib/language";
import type { KanjiProgress } from "@/types/kanji";
import { buildLessonQuiz, cardsOf, entryOf, lessonTitle, type KanjiCourse, type PageLesson } from "./kanji-ui";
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
  onAnswer: (char: string, correct: boolean) => void;
  onClose: () => void;
  onNext?: () => void;
}) {
  const [step, setStep] = useState<"discover" | "quiz" | "done">("discover");
  const [index, setIndex] = useState(0);
  const [quiz, setQuiz] = useState<Quiz>({ items: [], marks: [] });
  const title = lessonTitle(lesson);
  const cards = cardsOf(course.kanji, lesson.kanji);

  function startQuiz() {
    setQuiz({ items: buildLessonQuiz(lesson, course, progress, Math.random), marks: [] });
    setStep("quiz");
  }

  switch (step) {
    case "discover":
      return (
        <Discover
          title={title}
          signs={lesson.kanji}
          index={index}
          unit="Kanji"
          onIndex={setIndex}
          onDone={startQuiz}
          onExit={onClose}
        >
          <Meaning card={cards[index]} language={LANGUAGES[lang]} className="text-4xl md:text-[4rem]" />
          <KanjiNotes card={cards[index]} words={course.words} />
        </Discover>
      );
    case "quiz":
      return (
        <SignQuiz
          title={title}
          quiz={quiz}
          last="Voir ma copie"
          onMark={(item, correct) => {
            onAnswer(item.id, correct);
            setQuiz({ ...quiz, marks: [...quiz.marks, correct] });
          }}
          onDone={() => setStep("done")}
          onExit={onClose}
        />
      );
    case "done": {
      const asked = new Set([...lesson.kanji, ...quiz.items.map(({ id }) => id)]);
      return (
        <SignCopy
          lang={lang}
          title="Leçon terminée"
          head="kanji"
          results={resultsOf(quiz)}
          signs={cardsOf(course.kanji, asked).map((card) => entryOf(card, course.words))}
          progress={progress}
          note={<p className="max-w-[44ch]">Chaque bonne réponse d’affilée met un kanji un peu plus à l’encre. À trois, il est acquis.</p>}
          actions={
            <>
              <button type="button" data-next="" onClick={onNext ?? onClose} className="btn-primary">
                {onNext ? "Leçon suivante" : "Toutes les leçons"}
              </button>
              <button type="button" onClick={startQuiz} className="link tap-target">
                Refaire le quiz
              </button>
              {onNext && (
                <button type="button" onClick={onClose} className="link tap-target">
                  Toutes les leçons
                </button>
              )}
            </>
          }
        />
      );
    }
  }
}
