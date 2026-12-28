"use client";

import { useEffect } from "react";
import Listen from "@/components/Listen";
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
import { DrawnChoice, EarCopy, Next, SOUNDLESS, Stage, Struck, useSitting, type Answer } from "./ear";
import SungWord from "./SungWord";
import ToneStaff from "./ToneStaff";
import { askAgain, isAcquired, pairName, pairTones, type ToneProgress, type ToneQuestion } from "./tones";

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
  const title = focus ? pairName(focus) : "Les tons à l’oreille";

  useEffect(() => {
    prefetchSpeech([question, upcoming].flatMap((q) => q?.word.native ?? []), RATE);
  }, [question, upcoming]);

  if (!question) {
    const count = (find: ToneQuestion["find"]) => {
      const asked = answers.filter((a) => a.question.find === find);
      return `${asked.filter((a) => a.right).length} / ${asked.length}`;
    };
    const asked = (find: ToneQuestion["find"]) => answers.some((a) => a.question.find === find);
    return (
      <EarCopy
        lang={lang}
        above={title}
        sitting={sitting}
        retry={askAgain}
        draw={draw}
        figures={[
          ...(asked("melody") ? [["Du son à la mélodie", count("melody")] as [string, string]] : []),
          ...(asked("word") ? [["De la mélodie au mot", count("word")] as [string, string]] : []),
          ...(focus ? [["Cette paire", isAcquired(progress[focus.id]) ? "acquise" : "en cours"] as [string, string]] : []),
          ["Paires acquises", `${pairs.filter((p) => isAcquired(progress[p.id])).length} / ${pairs.length}`],
        ]}
        exit={{ label: focus ? "Retour à la paire" : "Retour aux tons", onClick: onExit }}
      >
        {(answer) => <Missed key={answer.question.word.native} answer={answer} />}
      </EarCopy>
    );
  }

  return (
    <>
      <SittingHead
        title={title}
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
      title={<Mixed>{byEar ? "Quelle mélodie entends-tu\u00a0?" : "Quel mot suit cette mélodie\u00a0?"}</Mixed>}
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
                  <ToneStaff tones={pairTones(option.pair)} weight={4} plain={!!answer} className="max-w-32" />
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
      {/* The columns of the answers, on a phone. What the answer brings has its
          place from the start: it moves nothing. */}
      <div
        className={cn(
          "grid grid-cols-2 grid-rows-[auto_1fr] gap-x-2.5 md:gap-x-6",
          byEar ? "md:grid-cols-[9rem_minmax(0,14rem)]" : "md:grid-cols-[minmax(0,14rem)_1fr]",
          SOUNDLESS
        )}
      >
        {byEar && <Listen text={word.native} rate={RATE} spelt={word.romanization} />}
        <p className={cn("mt-2 leading-snug", byEar ? "row-start-2" : "col-start-2", !answer && "invisible")}>
          <strong className="block text-lg leading-snug">{word.romanization}</strong>
          <Mixed>{word.french}</Mixed>
        </p>
        <SungWord
          {...sung(pair, word)}
          blankMelody={byEar && !answer}
          blankWord={!answer}
          plain={!!answer}
          fresh={byEar}
          className={cn("row-span-2 row-start-1", byEar ? "col-start-2" : "col-start-1")}
        />
      </div>
    </Question>
  );
}

function Missed({ answer: { question, picked } }: { answer: Answer<ToneQuestion> }) {
  const { find, pair, word, options } = question;
  const chosen = options.find((option) => option.pair.id === picked)!;
  return (
    <li className="flex items-center gap-4 py-4">
      <SungWord {...sung(pair, word)} plain className="w-28 shrink-0 md:w-32" />
      <div className="min-w-0 flex-1 leading-snug">
        <p className="text-lg leading-tight">
          {find === "word" && (
            <>
              <Struck>{chosen.word.romanization}</Struck>{" "}
            </>
          )}
          <strong>{word.romanization}</strong>
        </p>
        <p>
          <Mixed>{word.french}</Mixed>
        </p>
        <p className="mt-1.5 text-sm">
          {find === "melody" && <Struck>{pairName(chosen.pair)}</Struck>}
          <span className="block">{pairName(pair)}</span>
        </p>
      </div>
      <AudioButton text={word.native} rate={RATE} />
    </li>
  );
}
