"use client";

import { useState, useEffect, useCallback, useRef, type CSSProperties } from "react";
import Link from "next/link";
import { type GameWord } from "@/lib/game-data";
import { KEYS, storageGet, storageSet } from "@/lib/storage";
import { LANGUAGES, langHref, type LanguageSegment } from "@/lib/language";
import { useClientState } from "@/lib/use-client-state";
import { shuffleArray } from "@/lib/utils";

type Phase = "ready" | "playing" | "result";

interface Question {
  word: GameWord;
  options: string[];
  correctIndex: number;
}

function generateQuestion(allWords: GameWord[], usedSet: Set<string>): Question | null {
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

  const [phase, setPhase] = useState<Phase>("ready");
  const [question, setQuestion] = useState<Question | null>(null);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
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
    setWrong(0);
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

  function handleAnswer(index: number) {
    if (!question || feedback !== null) return;

    setFeedback(index);
    if (index === question.correctIndex) {
      const multiplier = Math.min(Math.floor(combo / 3) + 1, 5);
      setScore((s) => s + 10 * multiplier);
      setCombo((c) => c + 1);
      setCorrect((c) => c + 1);
    } else {
      setScore((s) => Math.max(0, s - 5));
      setCombo(0);
      setWrong((w) => w + 1);
    }

    // A mistake stays long enough to read the right answer; its cost is the clock.
    setTimeout(nextQuestion, index === question.correctIndex ? 150 : 900);
  }

  const multiplier = Math.min(Math.floor(combo / 3) + 1, 5);
  const timerPercent = (timeLeft / DURATION) * 100;

  if (phase === "ready") {
    return (
      <div className="w-full mx-auto max-w-xl py-4 text-center">
        <Link
          href={langHref(lang, "/games")}
          className="tap-target mb-8 inline-block text-sm text-stone-400 hover:text-stone-600 transition-colors"
        >
          &larr; Retour aux jeux
        </Link>
        <h1 className="text-display font-bold mb-4 text-stone-900">{title}</h1>
        <p className="mb-8 text-stone-500">
          Traduis le plus de mots possible en {DURATION} secondes !
        </p>
        <label className="mb-6 flex items-center justify-center gap-2 text-sm text-stone-600">
          <input
            type="checkbox"
            checked={showRomanization}
            onChange={(e) => setShowRomanization(e.target.checked)}
            className="rounded"
          />
          Afficher le {language.copy.readingPrimary}
        </label>
        <button
          onClick={startGame}
          disabled={allWords.length === 0}
          className="rounded-2xl bg-gradient-to-r from-amber-700 to-orange-700 px-10 py-4 text-lg font-bold text-white shadow-lg transition-transform hover:scale-105 disabled:opacity-50"
        >
          Commencer
        </button>
      </div>
    );
  }

  if (phase === "result") {
    const isNewRecord = score > record;
    return (
      <div className="w-full mx-auto max-w-xl py-4 text-center">
        <div role="status" className="rounded-2xl border border-amber-200 bg-amber-50 p-8">
          <div className="mb-2 text-4xl" aria-hidden>&#9201;</div>
          <h2 className="text-title font-bold mb-4 text-amber-700">Temps écoulé !</h2>
          <div className="mb-6 text-5xl font-bold text-stone-900">{score} pts</div>
          {isNewRecord && (
            <p className="mb-4 text-lg font-bold text-amber-700">Nouveau record !</p>
          )}
          <div className="mb-6 flex justify-center gap-8 text-sm text-stone-600">
            <div>
              <div className="text-2xl font-bold text-emerald-600">{correct}</div>
              Bonnes réponses
            </div>
            <div>
              <div className="text-2xl font-bold text-red-500">{wrong}</div>
              Mauvaises réponses
            </div>
          </div>
          <p className="mb-6 text-sm text-stone-400">
            Record : <strong>{bestRecord}</strong> pts
          </p>
          <button
            onClick={startGame}
            className="rounded-xl bg-gradient-to-r from-amber-700 to-orange-700 px-8 py-3 font-medium text-white transition-transform hover:scale-105"
          >
            Rejouer
          </button>
          <Link
            href={langHref(lang, "/games")}
            className="mt-4 block text-sm text-stone-500 transition-colors hover:text-stone-700"
          >
            &larr; Retour aux jeux
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full mx-auto max-w-xl">
      <div className="mb-4 flex items-center justify-between">
        <div className="text-2xl font-bold text-stone-900">{score} pts</div>
        {combo >= 3 && (
          <div className="rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-700">
            x{multiplier}
          </div>
        )}
        <div className="text-2xl font-bold text-stone-700">{timeLeft}s</div>
      </div>

      {/* Timer bar */}
      <div className="mb-8 h-2 overflow-hidden rounded-full bg-stone-200">
        <div
          className={`h-full rounded-full transition-all duration-1000 ease-linear ${
            timeLeft > 20 ? "bg-emerald-500" : timeLeft > 10 ? "bg-amber-500" : "bg-red-500"
          }`}
          style={{ width: `${timerPercent}%` }}
        />
      </div>

      {question && (
        <>
          <div className="@container mb-8 text-center">
            <span
              className="term-display text-stone-900"
              style={{ "--term-length": [...question.word.term].length } as CSSProperties}
              lang={language.contentLang}
            >
              {question.word.term}
            </span>
            {showRomanization && (
              <p className="mt-2 text-sm text-stone-500 italic">{question.word.romanization}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {question.options.map((option, i) => {
              let cls =
                "rounded-xl border-2 border-stone-200 bg-white px-3 py-4 text-center font-medium min-w-0 wrap-break-word hyphens-auto sm:px-4 text-stone-700 transition-all hover:border-primary hover:bg-primary/5";
              if (feedback !== null) {
                if (i === question.correctIndex) {
                  cls =
                    "rounded-xl border-2 border-emerald-400 bg-emerald-50 px-3 py-4 text-center font-medium min-w-0 wrap-break-word hyphens-auto sm:px-4 text-emerald-700";
                } else if (i === feedback && i !== question.correctIndex) {
                  cls =
                    "rounded-xl border-2 border-red-400 bg-red-50 px-3 py-4 text-center font-medium min-w-0 wrap-break-word hyphens-auto sm:px-4 text-red-700";
                }
              }
              return (
                <button key={i} onClick={() => handleAnswer(i)} className={cls}>
                  {option}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
