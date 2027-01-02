"use client";

import { useState } from "react";
import { resultsOf, type QuizItem } from "@/components/signs/quiz";
import SignCopy from "@/components/signs/SignCopy";
import SignQuiz from "@/components/signs/SignQuiz";
import { useQuiz } from "@/components/signs/useQuiz";
import WordReader from "@/components/signs/WordReader";
import type { LanguageSegment } from "@/lib/language";
import type { SignAnswer } from "@/lib/mastery";
import type { KanaLesson as Lesson, KanaProgress } from "@/types/kana";
import { NOUN, buildLessonQuiz, entryOf, knownThrough, oneMore, redoQuestions, wordsWith, type KanaCourse } from "./kana-ui";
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
  onAnswer: (answer: SignAnswer) => void;
  onClose: () => void;
  onNext?: () => void;
}) {
  const [step, setStep] = useState<"discover" | "quiz" | "read" | "done">("discover");
  const [sign, setSign] = useState(0);
  const [words] = useState(() =>
    wordsWith(course, knownThrough(course.lessons, lesson), new Set(lesson.kana)).fresh.slice(0, WORDS)
  );
  const [word, setWord] = useState(0);
  // Once, whatever is done again after it.
  const toRead = word < words.length;
  const { quiz, stamped, start, change } = useQuiz(onAnswer);
  const title = `Leçon ${number} : ${lesson.title}`;

  function ask(items: QuizItem[]) {
    start(items);
    setStep("quiz");
  }
  const askLesson = () => ask(buildLessonQuiz(lesson, course, progress, Math.random));

  switch (step) {
    case "discover":
      return (
        <KanaDiscover
          title={title}
          lesson={lesson}
          kana={course.kana}
          index={sign}
          onIndex={setSign}
          onDone={askLesson}
          onExit={onClose}
        />
      );
    case "quiz":
      return (
        <SignQuiz
          title={title}
          quiz={quiz}
          last={toRead ? "Lire de nouveaux mots" : "Voir ma copie"}
          ask={(id) => oneMore(id, course, progress, Math.random)}
          onChange={change}
          onDone={() => setStep(toRead ? "read" : "done")}
          onExit={onClose}
        />
      );
    case "read":
      return (
        <WordReader
          title={title}
          words={words}
          index={word}
          last="Voir ma copie"
          onIndex={setWord}
          onDone={() => {
            setWord(words.length);
            setStep("done");
          }}
          onExit={onClose}
        />
      );
    case "done": {
      const again = { label: "Refaire le quiz", onClick: askLesson };
      const next = onNext ? { label: "Leçon suivante", onClick: onNext } : { label: "Toutes les leçons", onClick: onClose };
      return (
        <SignCopy
          lang={lang}
          title={`Leçon ${number} terminée`}
          head="kana"
          noun={NOUN}
          results={resultsOf(quiz)}
          signs={course.kana.map(entryOf)}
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
