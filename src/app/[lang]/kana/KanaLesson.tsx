"use client";

import { useState } from "react";
import { resultsOf, type Quiz } from "@/components/signs/quiz";
import SignCopy from "@/components/signs/SignCopy";
import SignQuiz from "@/components/signs/SignQuiz";
import WordReader from "@/components/signs/WordReader";
import type { LanguageSegment } from "@/lib/language";
import type { KanaLesson as Lesson, KanaProgress } from "@/types/kana";
import { buildLessonQuiz, entryOf, knownThrough, signsOf, wordsWith, type KanaCourse } from "./kana-ui";
import KanaDiscover from "./KanaDiscover";

const WORDS = 6;

/** One lesson: its signs one by one, a quiz, the words they make readable, the copy. */
export default function KanaLesson({
  lang,
  lesson,
  number,
  course,
  progress,
  onAnswer,
  onClose,
  onNext,
}: {
  lang: LanguageSegment;
  lesson: Lesson;
  number: number;
  course: KanaCourse;
  progress: KanaProgress;
  onAnswer: (id: string, correct: boolean) => void;
  onClose: () => void;
  onNext?: () => void;
}) {
  const [step, setStep] = useState<"discover" | "quiz" | "read" | "done">("discover");
  const [sign, setSign] = useState(0);
  const [quiz, setQuiz] = useState<Quiz>({ items: [], marks: [] });
  const [words] = useState(() =>
    wordsWith(course, knownThrough(course.lessons, lesson), new Set(lesson.kana)).fresh.slice(0, WORDS)
  );
  const title = `Leçon ${number} : ${lesson.title}`;

  function startQuiz() {
    setQuiz({ items: buildLessonQuiz(lesson, course, progress, Math.random), marks: [] });
    setStep("quiz");
  }

  switch (step) {
    case "discover":
      return (
        <KanaDiscover
          title={title}
          lesson={lesson}
          kana={course.kana}
          index={sign}
          onIndex={setSign}
          onDone={startQuiz}
          onExit={onClose}
        />
      );
    case "quiz":
      return (
        <SignQuiz
          title={title}
          quiz={quiz}
          last={words.length > 0 ? "Lire de nouveaux mots" : "Voir ma copie"}
          onMark={(item, correct) => {
            onAnswer(item.id, correct);
            setQuiz({ ...quiz, marks: [...quiz.marks, correct] });
          }}
          onDone={() => setStep(words.length > 0 ? "read" : "done")}
          onExit={onClose}
        />
      );
    case "read":
      return <WordReader title={title} words={words} last="Voir ma copie" onDone={() => setStep("done")} onExit={onClose} />;
    case "done":
      return (
        <SignCopy
          lang={lang}
          title={`Leçon ${number} terminée`}
          head="kana"
          results={resultsOf(quiz)}
          signs={signsOf(course.kana, lesson.kana).map(entryOf)}
          progress={progress}
          note={<p className="max-w-[44ch]">Chaque bonne réponse d’affilée met un signe un peu plus à l’encre. À trois, il est acquis.</p>}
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
