"use client";

import { useEffect } from "react";
import AudioButton from "@/components/AudioButton";
import { Choices, type ChoiceState } from "@/components/Choices";
import { useContentLang } from "@/components/ContentLanguage";
import Mixed from "@/components/Mixed";
import Question from "@/components/Question";
import SittingHead from "@/components/SittingHead";
import type { AccentWord } from "@/data/ja/pitch-accent";
import { PITCH_LABELS, splitMora, type PitchPattern } from "@/lib/japanese";
import type { LanguageSegment } from "@/lib/language";
import { prefetchSpeech } from "@/lib/tts";
import { PARTICLE, PATTERNS, drawAccent, melody, patternOf, spell, type AccentQuestion } from "./accent";
import { DrawnChoice, Listen, MarkedCopy, Next, Stage, useSitting, type Answer } from "./ear";
import PitchWord from "./PitchWord";

/** What the particle adds to a word heard alone. */
const LESSON: Record<PitchPattern, string> = {
  atamadaka: "La voix tombe tout de suite après la première more.",
  nakadaka: "La voix tombe à l’intérieur du mot.",
  odaka: `Seul, ce mot ne chute pas. Suivi de ${PARTICLE}, si : la voix tombe sur la particule.`,
  heiban: "La voix reste haute, même sur la particule.",
};

/** Ten words heard alone: where does the voice fall ? */
export default function AccentSitting({ lang, words, onExit }: { lang: LanguageSegment; words: AccentWord[]; onExit: () => void }) {
  const contentLang = useContentLang();
  const sitting = useSitting(() => drawAccent(words));
  const { index, total, question, upcoming, answers } = sitting;

  useEffect(() => {
    prefetchSpeech([question, upcoming].flatMap((q) => q?.word.term ?? []));
  }, [question, upcoming]);

  if (!question) {
    const right = answers.filter((a) => a.right).length;
    return (
      <MarkedCopy
        lang={lang}
        right={right}
        total={total}
        figures={PATTERNS.flatMap((pattern) => {
          const asked = answers.filter((a) => patternOf(a.question.word) === pattern);
          return asked.length
            ? [[<PatternName key={pattern} pattern={pattern} />, `${asked.filter((a) => a.right).length} / ${asked.length}`]]
            : [];
        })}
        advice={
          right / total >= 0.7
            ? "Ton oreille situe déjà la chute. Passe aux paires : là, c’est elle qui donne le sens."
            : "Guette le moment où la voix chute plutôt que toute la mélodie, et réécoute chaque mot deux fois."
        }
        onAgain={sitting.again}
        exit={
          <button type="button" onClick={onExit} className="link">
            Revenir à l’accent
          </button>
        }
      >
        {answers
          .filter((a) => !a.right)
          .map((a) => (
            <Missed key={a.question.word.term} answer={a} />
          ))}
      </MarkedCopy>
    );
  }

  return (
    <>
      <SittingHead
        title="L’accent à l’oreille"
        exit={onExit}
        written={answers.slice(0, index).map((a) => a.question.word.term[0])}
        total={total}
        lang={contentLang}
      />
      <Stage key={index}>
        <Ask
          question={question}
          answer={sitting.answer}
          last={index === total - 1}
          onPick={(place) => sitting.pick(String(place), place === question.heard)}
          onNext={sitting.next}
        />
      </Stage>
    </>
  );
}

function Ask({
  question: { word, heard, options },
  answer,
  last,
  onPick,
  onNext,
}: {
  question: AccentQuestion;
  answer?: Answer<AccentQuestion>;
  last: boolean;
  onPick: (place: number) => void;
  onNext: () => void;
}) {
  const contentLang = useContentLang();
  const alone = { reading: word.reading, downstep: heard };
  const pattern = patternOf(word);
  const stateOf = (place: number): ChoiceState =>
    !answer ? "idle" : place === heard ? "right" : String(place) === answer.picked ? "wrong" : "rest";

  return (
    <Question
      title="Où la voix chute-t-elle ?"
      answer={
        <>
          <p role="status" className="sr-only">
            {answer && `${answer.right ? "Bonne réponse" : "Mauvaise réponse"} : ${word.romanization}, ${melody(alone, false)}`}
          </p>
          <Choices className="grid-cols-2">
            {options.map((place, i) => (
              <DrawnChoice
                key={place}
                digit={i + 1}
                disabled={!!answer}
                state={stateOf(place)}
                onClick={() => onPick(place)}
              >
                <PitchWord reading={word.reading} downstep={place} plain className="[--cell:min(2.25rem,25cqw)]" />
              </DrawnChoice>
            ))}
          </Choices>
          {answer && (
            <>
              <p className="max-w-[48ch]">
                <strong>
                  <PatternName pattern={pattern} />
                </strong>
                <br />
                <Mixed>{LESSON[pattern]}</Mixed>
              </p>
              <Next last={last} onClick={onNext} />
            </>
          )}
        </>
      }
    >
      {/* Everything the answer brings has its place from the start: it moves nothing. */}
      <div className="flex gap-4 max-md:min-h-38 md:gap-6">
        <div className="shrink-0">
          <Listen text={word.term} spelt={spell(alone)} />
        </div>
        <div className="min-w-0 flex-1 [container-type:inline-size]">
          {/* As if every word had four morae: the squares keep their size from one to the next. */}
          <PitchWord
            {...word}
            after={answer ? PARTICLE : ""}
            blank={!answer}
            ruled
            fresh
            className="[--cell:min(4.5rem,calc((100cqw-1px)/5))]"
          />
          {answer && (
            <p className="mt-1 leading-snug">
              <span className="chinese block text-2xl leading-tight" lang={contentLang}>
                {word.term}
              </span>
              <Mixed>{word.french}</Mixed>
            </p>
          )}
        </div>
      </div>
    </Question>
  );
}

function PatternName({ pattern }: { pattern: PitchPattern }) {
  const lang = useContentLang();
  return (
    <>
      <span className="chinese" lang={lang}>
        {PITCH_LABELS[pattern].ja}
      </span>{" "}
      {PITCH_LABELS[pattern].fr.toLowerCase()}
    </>
  );
}

function Missed({ answer: { question, picked } }: { answer: Answer<AccentQuestion> }) {
  const lang = useContentLang();
  const { word } = question;
  const mora = splitMora(word.reading)[Number(picked) - 1];
  return (
    <li className="flex items-center gap-4 py-4">
      <span className="w-[calc(var(--cell)*5+1px)] shrink-0 [--cell:2.25rem] md:[--cell:2.75rem]">
        <PitchWord {...word} after={PARTICLE} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="chinese text-xl leading-tight" lang={lang}>
          {word.term}
        </p>
        <p>
          <Mixed>{word.french}</Mixed>
        </p>
        <p className="mt-1 text-sm text-soft">
          <Mixed>{mora ? `Tu avais mis la chute après ${mora}` : "Tu n’avais pas entendu de chute"}</Mixed>
        </p>
      </div>
      <AudioButton text={word.term} />
    </li>
  );
}
