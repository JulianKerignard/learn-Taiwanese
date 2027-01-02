"use client";

import { useEffect } from "react";
import Listen from "@/components/Listen";
import AudioButton from "@/components/AudioButton";
import { Choices, verdict } from "@/components/Choices";
import { useContentLang } from "@/components/ContentLanguage";
import Mixed from "@/components/Mixed";
import Question from "@/components/Question";
import SittingHead from "@/components/SittingHead";
import type { AccentGroup, AccentWord } from "@/data/ja/pitch-accent";
import { cn } from "@/lib/cn";
import { recordTry } from "@/lib/drills";
import { splitMora } from "@/lib/japanese";
import type { LanguageSegment } from "@/lib/language";
import { KEYS } from "@/lib/storage";
import { prefetchSpeech } from "@/lib/tts";
import { PARTICLE, PATTERNS, askAgain, drawMixed, melody, patternOf, spell, type AccentQuestion } from "./accent";
import { DrawnChoice, EarCopy, Next, SOUNDLESS, Stage, Struck, scoreOn, useSitting, type Answer } from "./ear";
import PatternName from "./PatternName";
import PitchWord from "./PitchWord";

const TITLE = "L’accent à l’oreille";

/** Ten words heard alone: where does the voice fall? Each answer is saved as it is given. */
export default function AccentSitting({ lang, groups, onExit }: { lang: LanguageSegment; groups: AccentGroup[]; onExit: () => void }) {
  const contentLang = useContentLang();
  const draw = () => drawMixed(groups.flatMap((group) => group.words));
  const sitting = useSitting(draw);
  const { index, total, question, upcoming, answers } = sitting;

  useEffect(() => {
    prefetchSpeech([question, upcoming].flatMap((q) => q?.word.term ?? []));
  }, [question, upcoming]);

  if (!question) {
    return (
      <EarCopy
        lang={lang}
        above={TITLE}
        sitting={sitting}
        retry={askAgain}
        draw={draw}
        figures={PATTERNS.flatMap((pattern) => {
          const asked = answers.filter((a) => patternOf(a.question.word) === pattern);
          return asked.length
            ? [[<PatternName key={pattern} pattern={pattern} />, scoreOn(asked)]]
            : [];
        })}
        exit={{ label: "Retour à l’accent", onClick: onExit }}
      >
        {(answer) => <Missed key={answer.question.word.term} answer={answer} />}
      </EarCopy>
    );
  }

  return (
    <>
      <SittingHead
        title={TITLE}
        exit={onExit}
        written={answers.slice(0, index).map((a) => a.question.word.term[0])}
        total={total}
        lang={contentLang}
      />
      <Stage key={index}>
        <Ask
          question={question}
          lesson={groups.find((group) => group.id === patternOf(question.word))!.description}
          answer={sitting.answer}
          last={index === total - 1}
          onPick={(place) => {
            const right = place === question.heard;
            sitting.pick(String(place), right);
            recordTry(KEYS.accentDrillProgress, question.word.term, right);
          }}
          onNext={sitting.next}
        />
      </Stage>
    </>
  );
}

function Ask({
  question: { word, heard, options },
  lesson,
  answer,
  last,
  onPick,
  onNext,
}: {
  question: AccentQuestion;
  /** What the voice does in this pattern, once the particle is there. */
  lesson: string;
  answer?: Answer<AccentQuestion>;
  last: boolean;
  onPick: (place: number) => void;
  onNext: () => void;
}) {
  const contentLang = useContentLang();
  const alone = { reading: word.reading, downstep: heard };

  return (
    <Question
      title={<Mixed>Où la voix chute-t-elle&nbsp;?</Mixed>}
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
                state={verdict(String(place), String(heard), answer?.picked)}
                onClick={() => onPick(place)}
              >
                <PitchWord reading={word.reading} downstep={place} plain className="[--cell:min(2.25rem,25cqw)]" />
              </DrawnChoice>
            ))}
          </Choices>
          {answer && (
            <>
              <p className="max-w-[48ch] max-md:-mt-2">
                <strong className="block">
                  <PatternName pattern={patternOf(word)} />
                </strong>
                <Mixed>{lesson}</Mixed>
              </p>
              <Next last={last} onClick={onNext} />
            </>
          )}
        </>
      }
    >
      <div className={cn("grid grid-cols-[auto_1fr] gap-x-4 md:gap-x-6", SOUNDLESS)}>
        <Listen text={word.term} spelt={spell(alone)} />
        <div className="col-start-2 row-start-1 [container-type:inline-size]">
          {/* As if every word had four morae: the squares keep their size from one to the next. */}
          <PitchWord
            {...word}
            after={answer ? PARTICLE : ""}
            blank={!answer}
            ruled
            fresh
            className="[--cell:min(4.5rem,calc((100cqw-1px)/5))]"
          />
          {/* In its place from the start: the answers do not move. */}
          <p className={cn("mt-1 leading-snug", !answer && "invisible")}>
            <span className="chinese block text-2xl leading-tight" lang={contentLang}>
              {word.term}
            </span>
            <Mixed>{word.french}</Mixed>
          </p>
        </div>
      </div>
    </Question>
  );
}

/** Where a word heard alone falls, in words. */
const placeOf = (word: AccentWord, mora: number) => (mora ? `après ${splitMora(word.reading)[mora - 1]}` : "nulle part");

function Missed({ answer: { question, picked } }: { answer: Answer<AccentQuestion> }) {
  const lang = useContentLang();
  const { word, heard } = question;
  // Its fall shows on the drawing, which has the particle, and was not to be heard.
  const later = heard === 0 && word.downstep > 0;
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4">
      <span className="w-[calc(var(--cell)*5+1px)] shrink-0 [--cell:2.25rem] lg:[--cell:2.75rem]">
        <PitchWord {...word} after={PARTICLE} />
      </span>
      <p className="min-w-0 flex-1 leading-snug">
        <span className="chinese block text-xl leading-tight" lang={lang}>
          {word.term}
        </span>
        <Mixed>{word.french}</Mixed>
      </p>
      <AudioButton text={word.term} />
      <p className="w-full">
        Chute{" "}
        <Struck>
          <Mixed>{placeOf(word, Number(picked))}</Mixed>
        </Struck>{" "}
        <Mixed>{placeOf(word, heard) + (later ? ` avant ${PARTICLE}` : "")}</Mixed>
      </p>
    </li>
  );
}
