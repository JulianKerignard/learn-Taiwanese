"use client";

import { useEffect } from "react";
import AudioButton from "@/components/AudioButton";
import { Choice, Choices, type ChoiceState } from "@/components/Choices";
import { useContentLang } from "@/components/ContentLanguage";
import Mixed from "@/components/Mixed";
import Question from "@/components/Question";
import SittingHead from "@/components/SittingHead";
import type { TonePair, TonePairWord } from "@/data/zh/tone-pairs";
import { cn } from "@/lib/cn";
import type { LanguageSegment } from "@/lib/language";
import { prefetchSpeech } from "@/lib/tts";
import { DrawnChoice, Listen, MarkedCopy, Next, Stage, useSitting, type Answer } from "./ear";
import SungWord from "./SungWord";
import ToneStaff from "./ToneStaff";
import { isAcquired, pairName, pairTones, type ToneProgress, type ToneQuestion } from "./tones";

/** Slower than elsewhere: it is the melody that has to be followed. */
const RATE = 0.7;

const sung = (pair: TonePair, word: TonePairWord) => ({ text: word.native, reading: word.reading, tones: pairTones(pair) });

/** Ten words, by ear or from their melody. Each answer is saved as it is given. */
export default function ToneSitting({
  lang,
  draw,
  progress,
  pairs,
  focus,
  onAnswer,
  onExit,
}: {
  lang: LanguageSegment;
  draw: () => ToneQuestion[];
  progress: ToneProgress;
  pairs: TonePair[];
  /** The pair the learner chose to work on, if one was. */
  focus?: TonePair;
  onAnswer: (pairId: string, right: boolean) => void;
  onExit: () => void;
}) {
  const contentLang = useContentLang();
  const sitting = useSitting(draw);
  const { index, total, question, upcoming, answers } = sitting;

  useEffect(() => {
    prefetchSpeech([question, upcoming].flatMap((q) => q?.word.native ?? []), RATE);
  }, [question, upcoming]);

  if (!question) {
    const count = (find: ToneQuestion["find"]) => {
      const asked = answers.filter((a) => a.question.find === find);
      return `${asked.filter((a) => a.right).length} / ${asked.length}`;
    };
    return (
      <MarkedCopy
        lang={lang}
        right={answers.filter((a) => a.right).length}
        total={total}
        figures={[
          ["Du son à la mélodie", count("melody")],
          ["De la mélodie au mot", count("word")],
          ...(focus ? [[pairName(focus), isAcquired(progress[focus.id]) ? "acquise" : "à revoir"] as [string, string]] : []),
          ["Paires acquises", `${pairs.filter((p) => isAcquired(progress[p.id])).length} / ${pairs.length}`],
        ]}
        onAgain={sitting.again}
        exit={
          <button type="button" onClick={onExit} className="link">
            {focus ? "Revenir à la paire" : "Revenir aux tons"}
          </button>
        }
      >
        {answers
          .filter((a) => !a.right)
          .map((a, i) => (
            <Missed key={i} answer={a} pairs={pairs} />
          ))}
      </MarkedCopy>
    );
  }

  return (
    <>
      <SittingHead
        title={focus ? pairName(focus) : "Les tons à l’oreille"}
        exit={onExit}
        written={answers.slice(0, index).map((a) => a.question.word.native[0])}
        total={total}
        lang={contentLang}
      />
      <Stage key={index}>
        <Ask
          question={question}
          answer={sitting.answer}
          last={index === total - 1}
          onPick={(id) => {
            const right = id === question.pair.id;
            sitting.pick(id, right);
            onAnswer(question.pair.id, right);
          }}
          onNext={sitting.next}
        />
      </Stage>
    </>
  );
}

function Ask({
  question: { find, pair, word, options },
  answer,
  last,
  onPick,
  onNext,
}: {
  question: ToneQuestion;
  answer?: Answer<ToneQuestion>;
  last: boolean;
  onPick: (pairId: string) => void;
  onNext: () => void;
}) {
  const contentLang = useContentLang();
  const byEar = find === "melody";
  const stateOf = (id: string): ChoiceState =>
    !answer ? "idle" : id === pair.id ? "right" : id === answer.picked ? "wrong" : "rest";

  return (
    <Question
      title={byEar ? "Quelle mélodie entends-tu ?" : "Quel mot suit cette mélodie ?"}
      answer={
        <>
          <p role="status" className="sr-only">
            {answer &&
              `${answer.right ? "Bonne réponse" : "Mauvaise réponse"} : ${word.native}, ${word.romanization}, ${pairName(pair)}`}
          </p>
          <Choices className="grid-cols-2">
            {options.map((option, i) => {
              const { id } = option.pair;
              const choice = { digit: i + 1, disabled: !!answer, state: stateOf(id), onClick: () => onPick(id) };
              return byEar ? (
                <DrawnChoice key={id} {...choice}>
                  <ToneStaff tones={pairTones(option.pair)} across={3.5} weight={4} className="max-w-32" />
                  <span className="sr-only">{pairName(option.pair)}</span>
                </DrawnChoice>
              ) : (
                <Choice
                  key={id}
                  {...choice}
                  lang={contentLang}
                  aside={<AudioButton text={option.word.native} className="mr-1 md:mr-2" />}
                  // Word, mark and speaker hold on one line at 360 px.
                  className="whitespace-nowrap max-md:*:data-choice:px-3"
                >
                  {option.word.native}
                </Choice>
              );
            })}
          </Choices>
          {answer && <Next last={last} onClick={onNext} />}
        </>
      }
    >
      {/* The sound beside the melody, the reading and the meaning beside the word.
          Everything the answer brings has its place from the start: it moves nothing. */}
      <div className="flex gap-4 md:gap-6">
        <div className={cn("w-28 shrink-0 md:w-36", !byEar && "order-last")}>
          {byEar && <Listen text={word.native} rate={RATE} spelt={word.romanization} />}
          {answer && (
            <p className="mt-2 leading-snug">
              <strong className="block text-lg leading-snug">{word.romanization}</strong>
              <Mixed>{word.french}</Mixed>
            </p>
          )}
        </div>
        <SungWord {...sung(pair, word)} blankMelody={byEar && !answer} blankWord={!answer} fresh={byEar} />
      </div>
    </Question>
  );
}

function Missed({ answer: { question, picked }, pairs }: { answer: Answer<ToneQuestion>; pairs: TonePair[] }) {
  const { pair, word } = question;
  const chosen = pairs.find((p) => p.id === picked);
  return (
    <li className="flex items-center gap-4 py-4">
      <SungWord {...sung(pair, word)} className="w-28 shrink-0 md:w-32" />
      <div className="min-w-0 flex-1">
        <p className="text-lg font-bold">{word.romanization}</p>
        <p>
          <Mixed>{word.french}</Mixed>
        </p>
        <p className="mt-1 text-sm text-pretty text-soft">
          {pairName(pair)}
          {chosen && `, et non ${pairName(chosen)}`}
        </p>
      </div>
      <AudioButton text={word.native} rate={RATE} />
    </li>
  );
}
