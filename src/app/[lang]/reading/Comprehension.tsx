"use client";

import { useEffect, useRef, useState } from "react";
import AudioButton from "@/components/AudioButton";
import { Choice, Choices } from "@/components/Choices";
import Mixed from "@/components/Mixed";
import Question, { Thumb } from "@/components/Question";
import { ScoreMark, Stamp, TopMark } from "@/components/RedPen";
import { cn } from "@/lib/cn";
import type { LanguageConfig } from "@/lib/language";
import { shuffleArray } from "@/lib/utils";
import type { GradedText, ReadingSentence } from "./text";

const QUESTIONS = 4;
const OPTIONS = 4;

interface Asked {
  sentence: ReadingSentence;
  options: string[];
}

/** Sentences of the text to match with their meaning, in the order they were read. */
function questionsOn({ sentences }: GradedText): Asked[] {
  const asked = new Set(shuffleArray(sentences).slice(0, QUESTIONS));
  const meanings = [...new Set(sentences.map(({ french }) => french))];
  return sentences
    .filter((sentence) => asked.has(sentence))
    .map((sentence) => {
      const others = shuffleArray(meanings.filter((french) => french !== sentence.french));
      return { sentence, options: shuffleArray([sentence.french, ...others.slice(0, OPTIONS - 1)]) };
    });
}

/** The end of a text: what was understood of it, its stamp, and the next one. */
export default function Comprehension({
  language,
  text,
  isRead,
  onRead,
  next,
  onOpen,
  onClose,
}: {
  language: LanguageConfig;
  text: GradedText;
  isRead: boolean;
  onRead: (read: boolean) => void;
  next?: GradedText;
  onOpen: (id: string) => void;
  onClose: () => void;
}) {
  const [questions, setQuestions] = useState<Asked[] | null>(null);
  const [answers, setAnswers] = useState<string[]>([]);
  /** The answer picked for the question on screen, until the next one. */
  const [picked, setPicked] = useState<string | null>(null);
  /** The stamp falls on the page under the reader's eyes. Found there on coming back, it is still. */
  const [stamped, setStamped] = useState(false);
  const stage = useRef<HTMLElement>(null);
  const { contentLang, marks } = language;

  const at = answers.length;
  const question = questions?.[at];
  const missed = questions?.filter(({ sentence }, i) => i < at && answers[i] !== sentence.french) ?? [];
  const finished = questions !== null && !question;

  // The button just pressed leaves with its question. The next one, or the mark,
  // takes its place at the top of the screen.
  useEffect(() => {
    if (!questions) return;
    stage.current?.focus({ preventScroll: true });
    stage.current?.scrollIntoView({ block: "start" });
  }, [questions, at]);

  /** The button pressed gives way to another: its section keeps the focus. */
  function mark(read: boolean) {
    setStamped(read);
    if (!read) setQuestions(null);
    onRead(read);
    stage.current?.focus({ preventScroll: true });
  }

  function start() {
    setQuestions(questionsOn(text));
    setAnswers([]);
    setPicked(null);
  }

  function carryOn() {
    if (!questions || picked === null) return;
    if (at + 1 === questions.length) mark(true);
    setAnswers([...answers, picked]);
    setPicked(null);
  }

  return (
    <section
      ref={stage}
      tabIndex={-1}
      aria-labelledby="comprehension"
      className={cn(
        "mt-12 border-t border-rule pt-8 focus-visible:outline-none md:mt-14 lg:scroll-mt-14",
        // One screen to itself, with the text still above for whoever wants it back.
        questions && "min-h-[calc(100svh-var(--bar))] lg:min-h-[calc(100svh-3.5rem)]"
      )}
    >
      {question ? (
        <Question
          title={
            <>
              <span className="mb-1 block text-sm font-normal text-soft [font-stretch:100%]">
                Question {at + 1} / {questions.length}
              </span>
              <span id="comprehension">Que veut dire cette phrase ?</span>
            </>
          }
          answer={
            <>
              <p role="status" className="sr-only">
                {picked !== null &&
                  (picked === question.sentence.french ? "Bonne réponse" : `Mauvaise réponse. La bonne réponse était : ${question.sentence.french}`)}
              </p>
              <Choices>
                {question.options.map((option, i) => (
                  <Choice
                    key={option}
                    digit={i + 1}
                    disabled={picked !== null}
                    state={picked === null ? "idle" : option === question.sentence.french ? "right" : option === picked ? "wrong" : "rest"}
                    onClick={() => setPicked(option)}
                  >
                    <Mixed>{option}</Mixed>
                  </Choice>
                ))}
              </Choices>
              {picked !== null && (
                <Thumb>
                  <button type="button" autoFocus onClick={carryOn} className="btn-primary max-md:w-full">
                    {at + 1 < questions.length ? "Question suivante" : "Voir la note"}
                  </button>
                </Thumb>
              )}
            </>
          }
        >
          <p className="chinese text-2xl leading-normal md:text-3xl" lang={contentLang}>
            {question.sentence.native}
          </p>
          <AudioButton text={question.sentence.native} rate={0.75} className="-ml-1.5" />
        </Question>
      ) : (
        <div className="grid gap-x-16 gap-y-10 md:grid-cols-2">
          <div className="flex flex-col items-start gap-6">
            <h2 id="comprehension" className="text-xl md:text-2xl">
              {isRead ? "Texte lu" : "As-tu compris ?"}
            </h2>
            <div className="flex items-center gap-10 empty:hidden">
              {finished &&
                (missed.length === 0 ? (
                  <TopMark language={language} />
                ) : (
                  <ScoreMark value={questions.length - missed.length} total={questions.length} lang={contentLang} />
                ))}
              {isRead && <Stamp char={marks.stamp} lang={contentLang} size="4.5rem" fresh={stamped} className="shrink-0" />}
            </div>
            {!isRead && <p>Quatre phrases du texte à comprendre sans aide.</p>}
            <div className="flex flex-wrap gap-3">
              {isRead && (
                <button type="button" onClick={() => (next ? onOpen(next.id) : onClose())} className="btn-primary">
                  {next ? <Mixed>{`Lire « ${next.titleFr} »`}</Mixed> : "Revenir aux textes"}
                </button>
              )}
              <button type="button" onClick={start} className={isRead ? "btn-secondary" : "btn-primary"}>
                {finished ? "Refaire les questions" : "Répondre aux questions"}
              </button>
              {!isRead && (
                <button type="button" onClick={() => mark(true)} className="btn-secondary">
                  Marquer comme lu
                </button>
              )}
            </div>
            {isRead && (
              <button type="button" onClick={() => mark(false)} className="link tap-target text-sm">
                Marquer comme non lu
              </button>
            )}
          </div>
          {missed.length > 0 && finished && (
            <div>
              <h3 className="mb-3 text-lg">{missed.length > 1 ? "Les phrases à relire" : "La phrase à relire"}</h3>
              <ul className="ruled">
                {missed.map(({ sentence }) => (
                  <li key={sentence.native} className="flex items-start gap-2 py-3">
                    <AudioButton text={sentence.native} rate={0.75} className="-ml-1.5" />
                    <span>
                      <span className="chinese block text-xl leading-normal" lang={contentLang}>
                        {sentence.native}
                      </span>
                      <span className="mt-1 block">
                        <Mixed>{sentence.french}</Mixed>
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
