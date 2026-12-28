"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { type GameWord } from "@/lib/game-data";
import { KEYS, storageGet, storageSet } from "@/lib/storage";
import { Choice, Choices } from "@/components/Choices";
import Mixed from "@/components/Mixed";
import Question, { Thumb } from "@/components/Question";
import { ScoreMark, Stamp } from "@/components/RedPen";
import SittingHead from "@/components/SittingHead";
import Squares from "@/components/Squares";
import { LANGUAGES, langHref, type LanguageCode, type LanguageSegment, type Sign } from "@/lib/language";
import { useClientState } from "@/lib/use-client-state";
import { shuffleArray } from "@/lib/utils";
import GameCopy from "../GameCopy";
import ReadingSwitch from "../ReadingSwitch";
import { Countdown } from "../pieces";

type Phase = "ready" | "playing" | "result";

interface Round {
  word: GameWord;
  options: string[];
  correctIndex: number;
}

function generateQuestion(allWords: GameWord[], usedSet: Set<string>): Round | null {
  const available = allWords.filter((w) => !usedSet.has(w.term));
  if (available.length === 0) return null;

  const word = available[Math.floor(Math.random() * available.length)];
  // Distinct translations only: 紅 and 紅色 are both « Rouge », and of two
  // identical options only the first counted as right.
  const others = new Set(allWords.map((w) => w.french).filter((french) => french !== word.french));
  const distractors = shuffleArray([...others]).slice(0, 3);

  const options = shuffleArray([...distractors, word.french]);
  const correctIndex = options.indexOf(word.french);

  return { word, options, correctIndex };
}

const DURATION = 60;
/** "Sixty seconds", in the squares where the first word will be. */
const SIXTY_SECONDS: Record<LanguageCode, Sign> = {
  zh: { text: "六十秒", readings: ["ㄌㄧㄡˋ", "ㄕˊ", "ㄇㄧㄠˇ"] },
  ja: { text: "六十秒", readings: ["ろく", "じゅう", "びょう"] },
};
// The key is scoped per edition by storageKey(): a Japanese record never
// overwrites a Mandarin one.
const STORAGE_KEY = KEYS.speedRecord;

// The word pool arrives as a prop: see ./page.tsx.
export default function SpeedQuizContent({
  lang,
  title,
  words: allWords,
}: {
  lang: LanguageSegment;
  title: string;
  words: GameWord[];
}) {
  const language = LANGUAGES[lang];
  const { contentLang } = language;

  const [phase, setPhase] = useState<Phase>("ready");
  const [question, setQuestion] = useState<Round | null>(null);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [missed, setMissed] = useState<GameWord[]>([]);
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const [feedback, setFeedback] = useState<number | null>(null);
  const [showRomanization, setShowRomanization] = useState(true);
  const usedRef = useRef(new Set<string>());
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // localStorage is invisible to the prerender: read the record after hydration.
  // It holds the record as of the last game start; the game in progress or just
  // finished is folded in by `bestRecord` rather than written back in an effect.
  const [record, setRecord] = useClientState(() => storageGet<number>(STORAGE_KEY, 0), 0);
  const bestRecord = phase === "result" ? Math.max(record, score) : record;

  const nextQuestion = useCallback(() => {
    if (allWords.length === 0) return;
    const q = generateQuestion(allWords, usedRef.current);
    if (q) {
      usedRef.current.add(q.word.term);
      setQuestion(q);
    } else {
      // Reset pool if exhausted
      usedRef.current.clear();
      const q2 = generateQuestion(allWords, usedRef.current);
      if (q2) {
        usedRef.current.add(q2.word.term);
        setQuestion(q2);
      }
    }
    setFeedback(null);
  }, [allWords]);

  function startGame() {
    setRecord(bestRecord);
    setPhase("playing");
    setScore(0);
    setCombo(0);
    setCorrect(0);
    setMissed([]);
    setTimeLeft(DURATION);
    usedRef.current.clear();
    nextQuestion();

    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          timerRef.current = null;
          setPhase("result");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }

  // Save record when game ends
  useEffect(() => {
    if (phase === "result" && score > storageGet<number>(STORAGE_KEY, 0)) {
      storageSet(STORAGE_KEY, score);
    }
  }, [phase, score]);

  // Cleanup timer on unmount only
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const multiplier = Math.min(Math.floor(combo / 3) + 1, 5);

  function handleAnswer(index: number) {
    if (!question || feedback !== null) return;

    setFeedback(index);
    if (index === question.correctIndex) {
      setScore((s) => s + 10 * multiplier);
      setCombo((c) => c + 1);
      setCorrect((c) => c + 1);
    } else {
      setScore((s) => Math.max(0, s - 5));
      setCombo(0);
      setMissed((m) => [...m, question.word]);
    }

    // A mistake stays long enough to read the right answer; its cost is the clock.
    setTimeout(nextQuestion, index === question.correctIndex ? 150 : 900);
  }

  if (phase === "result") {
    return (
      <GameCopy
        lang={lang}
        game={title}
        figures={[
          ["Bonnes réponses", String(correct)],
          ["Erreurs", String(missed.length)],
          ["Ton record", `${bestRecord} points`],
        ]}
        missed={missed}
        onReplay={startGame}
      >
        <ScoreMark value={score} lang={contentLang} />
        {score > record && (
          <div className="flex items-center gap-4">
            <Stamp char="新" lang={contentLang} size="3.5rem" fresh />
            <p>
              <strong className="block">Nouveau record</strong>
              {record > 0 && `L’ancien était de ${record} points.`}
            </p>
          </div>
        )}
      </GameCopy>
    );
  }

  const readingSwitch = (
    <ReadingSwitch reading={language.copy.readingPrimary} checked={showRomanization} onChange={setShowRomanization} />
  );
  return (
    <>
      <SittingHead
        title={title}
        exit={langHref(lang, "/games")}
        lang={contentLang}
        aside={
          phase === "playing" && (
            <p className="shrink-0 font-bold tabular-nums">
              {score} points{multiplier > 1 && <span className="font-normal"> × {multiplier}</span>}
            </p>
          )
        }
      >
        <div className="mt-3 flex items-center gap-3 md:gap-4">
          <Countdown left={timeLeft} total={DURATION} className="flex-1" />
          <p className="w-10 shrink-0 text-right tabular-nums">{timeLeft} s</p>
        </div>
      </SittingHead>

      <div className="page max-md:pt-6 max-md:pb-8">
        {phase === "ready" ? (
          <Question
            title="Traduis le plus de mots possible avant la fin du temps."
            answer={
              <>
                <ul className="ruled">
                  <li className="py-3">Une bonne réponse rapporte 10 points.</li>
                  <li className="py-3">Trois de suite, et la suivante en vaut 20, puis 30, jusqu’à 50.</li>
                  <li className="py-3">Une erreur en retire 5 et casse la série.</li>
                  {record > 0 && <li className="py-3 font-semibold">Ton record : {record} points.</li>}
                </ul>
                {readingSwitch}
                <Thumb>
                  <button type="button" onClick={startGame} disabled={allWords.length === 0} className="btn-primary w-full md:w-auto">
                    Lancer le chronomètre
                  </button>
                </Thumb>
              </>
            }
          >
            <Squares text={SIXTY_SECONDS[language.code].text} readings={SIXTY_SECONDS[language.code].readings} lang={contentLang} size="10rem" />
          </Question>
        ) : (
          question && (
            <Question
              title="Que veut dire ce mot ?"
              answer={
                <Choices>
                  {question.options.map((option, i) => (
                    <Choice
                      key={i}
                      digit={i + 1}
                      state={
                        feedback === null
                          ? "idle"
                          : i === question.correctIndex
                            ? "right"
                            : i === feedback
                              ? "wrong"
                              : "rest"
                      }
                      onClick={() => handleAnswer(i)}
                    >
                      <span>
                        <Mixed>{option}</Mixed>
                      </span>
                    </Choice>
                  ))}
                </Choices>
              }
            >
              <Squares text={question.word.term} lang={contentLang} size="11rem" />
              <div className="flex min-h-7 flex-wrap items-center justify-between gap-x-6 gap-y-2">
                <p className="text-lg text-soft">{showRomanization && question.word.romanization}</p>
                {readingSwitch}
              </div>
            </Question>
          )
        )}
      </div>
    </>
  );
}
