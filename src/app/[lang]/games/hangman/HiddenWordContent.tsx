"use client";

import { useState, useCallback, type CSSProperties } from "react";
import { type GameWord } from "@/lib/game-data";
import AudioButton from "@/components/AudioButton";
import Mixed from "@/components/Mixed";
import Question, { Thumb } from "@/components/Question";
import { Stamp } from "@/components/RedPen";
import SittingHead from "@/components/SittingHead";
import { cn } from "@/lib/cn";
import { shuffleArray } from "@/lib/utils";
import { splitMora } from "@/lib/japanese";
import { LANGUAGES, langHref, type LanguageSegment } from "@/lib/language";
import { useClientState } from "@/lib/use-client-state";
import ReadingSwitch from "../ReadingSwitch";
import { StrokeCount } from "../pieces";

type Phase = "playing" | "won" | "lost";

const MAX_ERRORS = 6;
const CHOICE_COUNT = 20;

function buildChoices(
  target: GameWord,
  allWords: GameWord[],
  unitsOf: (word: GameWord) => string[]
): string[] {
  const pool = new Set<string>(unitsOf(target));

  const allUnits = allWords.flatMap(unitsOf);
  const shuffled = shuffleArray([...new Set(allUnits)].filter((c) => !pool.has(c)));

  const needed = CHOICE_COUNT - pool.size;
  for (let i = 0; i < needed && i < shuffled.length; i++) {
    pool.add(shuffled[i]);
  }

  return shuffleArray([...pool]);
}

interface Round {
  target: GameWord;
  choices: string[];
}

function drawRound(words: GameWord[], unitsOf: (word: GameWord) => string[]): Round | null {
  if (words.length === 0) return null;
  const target = words[Math.floor(Math.random() * words.length)];
  return { target, choices: buildChoices(target, words, unitsOf) };
}

const plural = (count: number, word: string) => `${count} ${word}${count > 1 ? "s" : ""}`;

/**
 * One game, two boards. Mandarin hides the characters of the word and the reader
 * guesses those; Japanese hides the mora of the reading: 今日 is read きょ・う,
 * and neither mora belongs to one of its characters. They come from the word's
 * kana `reading`, which every generated game word carries, so kanji words play
 * too; the written form is revealed once the round is over.
 *
 * The word pool arrives as a prop: see ./page.tsx.
 */
export default function HiddenWordContent({
  lang,
  title,
  words,
}: {
  lang: LanguageSegment;
  title: string;
  words: GameWord[];
}) {
  const language = LANGUAGES[lang];
  const { contentLang } = language;
  const isJapanese = language.code === "ja";

  const unitsOf = useCallback(
    // Letters only: 你從哪裡來？ asked for its question mark too.
    (word: GameWord) => (isJapanese ? splitMora(word.reading) : [...word.term].filter((c) => /\p{L}/u.test(c))),
    [isJapanese]
  );

  // The first word is drawn at random, which the prerender cannot do without
  // the server and the client disagreeing: draw it once hydration is over.
  const [round, setRound] = useClientState<Round | null>(() => drawRound(words, unitsOf), null);
  const target = round?.target ?? null;
  const [guessed, setGuessed] = useState<Set<string>>(new Set());
  const [errors, setErrors] = useState(0);
  // The rōmaji spells the kana out loud, so it would hand over the answer: the
  // Japanese board starts with it hidden. The pinyin gives away no character.
  const [showRomanization, setShowRomanization] = useState(!isJapanese);
  const [phase, setPhase] = useState<Phase>("playing");
  /** Words found and words played since the page was opened. */
  const [tally, setTally] = useState({ found: 0, played: 0 });

  function initGame() {
    setRound(drawRound(words, unitsOf));
    setGuessed(new Set());
    setErrors(0);
    setPhase("playing");
  }

  function finish(outcome: "won" | "lost") {
    setPhase(outcome);
    setTally(({ found, played }) => ({ found: found + (outcome === "won" ? 1 : 0), played: played + 1 }));
  }

  function handleChoice(unit: string) {
    if (phase !== "playing" || !target || guessed.has(unit)) return;

    const newGuessed = new Set(guessed);
    newGuessed.add(unit);
    setGuessed(newGuessed);

    const targetUnits = unitsOf(target);

    if (targetUnits.includes(unit)) {
      if (targetUnits.every((c) => newGuessed.has(c))) finish("won");
    } else {
      const newErrors = errors + 1;
      setErrors(newErrors);
      if (newErrors >= MAX_ERRORS) finish("lost");
    }
  }

  // Until the draw: a word of three empty squares, and a keyboard with nothing on it.
  const units = target ? unitsOf(target) : ["", "", ""];
  const choices = round?.choices ?? Array.from({ length: CHOICE_COUNT }, () => "");
  const over = phase !== "playing";

  return (
    <>
      <SittingHead title={title} exit={langHref(lang, "/games")} lang={contentLang}>
        {null}
      </SittingHead>
      <div className="page max-md:pt-6 max-md:pb-8">
        <Question
          title={<Mixed>{target ? `Comment dit-on « ${target.french} » ?` : "\u00a0"}</Mixed>}
          answer={
            <>
              <div className="flex items-center gap-4">
                <StrokeCount count={errors} max={MAX_ERRORS} size="3.5rem" />
                <p role="status">
                  {errors === 0 ? "Aucune erreur" : plural(errors, "erreur")}
                  {!over && <span className="block text-soft">Encore {plural(MAX_ERRORS - errors, "essai")}</span>}
                </p>
              </div>

              {!over && (
                <div className="squares-fit">
                  <div className="squares flex-wrap" lang={contentLang} style={{ "--n": 5, "--size": "5.5rem", width: "calc(var(--cell) * 5 + 1px)" } as CSSProperties}>
                    {choices.map((unit, i) => {
                      const tried = guessed.has(unit);
                      const inWord = units.includes(unit);
                      return (
                        <button
                          key={unit || i}
                          type="button"
                          onClick={() => handleChoice(unit)}
                          aria-disabled={tried}
                          aria-label={tried ? `${unit}, ${inWord ? "dans le mot" : "pas dans le mot"}` : undefined}
                          className={cn("transition-colors", tried ? "text-rule" : "cursor-pointer hover:bg-wash hover:text-spot")}
                          style={unitSize(unit)}
                        >
                          {unit}
                          {tried && !inWord && <Strike />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {over && target && (
                <div role="status" className="flex flex-col items-start gap-6">
                  {phase === "won" ? (
                    <div className="flex items-center gap-4">
                      <Stamp char={language.marks.stamp} lang={contentLang} size="3.5rem" fresh />
                      <p>
                        <strong className="block">Mot trouvé</strong>
                        {tally.played > 1 && `${tally.found} sur ${tally.played} depuis le début`}
                      </p>
                    </div>
                  ) : (
                    <p>
                      <strong className="block text-pen">Mot manqué</strong>
                      Les signes en rouge sont ceux qu’il te restait à trouver.
                    </p>
                  )}
                  <Thumb className="w-full">
                    <button type="button" autoFocus onClick={initGame} className="btn-primary max-md:w-full">
                      Mot suivant
                    </button>
                  </Thumb>
                </div>
              )}
            </>
          }
        >
          <span className="squares-fit">
            <span className="sr-only">
              {units.map((unit) => (guessed.has(unit) || over ? unit : "case vide")).join(", ")}
            </span>
            <span
              aria-hidden="true"
              lang={contentLang}
              className="squares flex-wrap"
              style={
                {
                  "--n": units.length > 7 ? Math.ceil(units.length / 2) : units.length,
                  "--size": "7rem",
                  width: "calc(var(--cell) * var(--n) + 1px)",
                } as CSSProperties
              }
            >
              {units.map((unit, i) => (
                <span key={i} className={cn(over && !guessed.has(unit) && "text-pen")} style={unitSize(unit)}>
                  {(guessed.has(unit) || over) && unit}
                </span>
              ))}
            </span>
          </span>
          {over && target ? (
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <AudioButton text={target.term} />
              {/* The Mandarin board has just spelt it. */}
              {isJapanese && target.reading !== target.term && (
                <span className="chinese text-3xl" lang={contentLang}>
                  {target.term}
                </span>
              )}
              <span className="text-lg text-soft">{target.romanization}</span>
            </p>
          ) : (
            <div className="flex min-h-7 flex-wrap items-center justify-between gap-x-6 gap-y-2">
              <p className="text-lg text-soft">{showRomanization && target?.romanization}</p>
              <ReadingSwitch reading={language.copy.readingPrimary} checked={showRomanization} onChange={setShowRomanization} />
            </div>
          )}
        </Question>
      </div>
    </>
  );
}

/** A mora can be two kana (きょ): both fit in its square. */
const unitSize = (unit: string) => ([...unit].length > 1 ? { fontSize: "calc(var(--cell) * 0.46)" } : undefined);

/** A sign that is not in the word, crossed out. */
function Strike() {
  return (
    <svg viewBox="0 0 100 100" className="absolute inset-0 size-full text-pen" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" aria-hidden="true">
      <path d="M22 76C40 58 60 40 79 25" pathLength={1} className="drawn [animation-duration:300ms]" />
    </svg>
  );
}
