"use client";

import { useState, type CSSProperties } from "react";
import AudioButton from "@/components/AudioButton";
import Mixed from "@/components/Mixed";
import PinyinDisplay from "@/components/PinyinDisplay";
import Question, { Thumb } from "@/components/Question";
import { Cross, Tick } from "@/components/RedPen";
import SittingHead from "@/components/SittingHead";
import Stage from "@/components/signs/Stage";
import { cn } from "@/lib/cn";
import { useDisplayMode } from "@/lib/display";
import { count } from "@/lib/french";
import type { GameWord } from "@/lib/game-data";
import { LANGUAGES, langHref, type LanguageSegment } from "@/lib/language";
import { stampDay } from "@/lib/storage";
import { useClientState } from "@/lib/use-client-state";
import GameCopy from "../GameCopy";
import ReadingSwitch from "../ReadingSwitch";
import { StrokeCount } from "../pieces";
import { COLUMNS, KEY_COUNT, MAX_ERRORS, ROUND_COUNT, drawRounds, errorsIn, type Round } from "./rounds";

/** Until the draw: a word of three empty squares, and a board with nothing on it. */
const NO_ROUND: Round = {
  word: { term: "", reading: "", romanization: "", french: "", from: "" },
  units: ["", "", ""],
  keys: Array.from({ length: KEY_COUNT }, () => ""),
};

// The word pool arrives as a prop: see ./page.tsx.
export default function HiddenWordContent({ lang, title, words }: { lang: LanguageSegment; title: string; words: GameWord[] }) {
  const { code, contentLang } = LANGUAGES[lang];
  const japanese = code === "ja";
  const mode = useDisplayMode();

  // The draw is random: it waits for the client.
  const [rounds, setRounds, ready] = useClientState(() => drawRounds(words, japanese), [NO_ROUND]);
  const [at, setAt] = useState(0);
  const { word, units, keys } = rounds[at];
  /** The signs pressed for this word. */
  const [tried, setTried] = useState<string[]>([]);
  const [results, setResults] = useState<{ found: boolean; errors: number }[]>([]);
  const [stamped, setStamped] = useState(false);
  const [finished, setFinished] = useState(false);
  // The rōmaji spells the kana out loud: the Japanese board starts without it. The pinyin gives away no character.
  const [showReading, setShowReading] = useState(!japanese);

  const errors = errorsIn(tried, units);
  const over = results.length > at;
  const found = over && results[at].found;

  function press(sign: string) {
    if (!ready || over || tried.includes(sign)) return;
    const next = [...tried, sign];
    setTried(next);
    const complete = units.every((unit) => next.includes(unit));
    const mistakes = errorsIn(next, units);
    if (!complete && mistakes < MAX_ERRORS) return;
    setResults([...results, { found: complete, errors: mistakes }]);
    if (at === rounds.length - 1) setStamped(stampDay());
  }

  function goOn() {
    if (at === rounds.length - 1) {
      setFinished(true);
      return;
    }
    setAt(at + 1);
    setTried([]);
  }

  function replay() {
    setRounds(drawRounds(words, japanese));
    setAt(0);
    setTried([]);
    setResults([]);
    setFinished(false);
  }

  if (finished) {
    return (
      <GameCopy
        lang={lang}
        game={title}
        right={results.filter((result) => result.found).length}
        total={rounds.length}
        stamped={stamped}
        figures={[
          ["Mots trouvés sans erreur", String(results.filter((result) => result.found && result.errors === 0).length)],
          ["Erreurs", String(results.reduce((sum, result) => sum + result.errors, 0))],
        ]}
        missed={rounds.filter((_, i) => !results[i].found).map((round) => round.word)}
        onReplay={replay}
      />
    );
  }

  const initial = (round: Round) => [...round.word.term][0];
  return (
    <>
      <SittingHead
        title={title}
        exit={langHref(lang, "/games")}
        written={rounds.slice(0, at).map((round, i) => (results[i].found ? initial(round) : undefined))}
        traced={rounds.slice(0, at).map(initial)}
        total={ROUND_COUNT}
        unit="Mot"
        lang={contentLang}
      />
      <Stage at={at}>
        <Question
          title={japanese ? "Comment se dit ce mot\u00a0?" : "Comment s’écrit ce mot\u00a0?"}
          answer={
            <>
              <div className="flex h-20 items-end md:h-26">
                <HiddenWord units={units} tried={tried} over={over} lang={contentLang} />
              </div>
              {over ? (
                <>
                  <div role="status">
                    <p className={cn("flex items-center gap-2.5 text-lg font-bold", found ? "text-ok" : "text-pen")}>
                      {found ? <Tick /> : <Cross />}
                      {found ? "Mot trouvé" : "Mot manqué"}
                    </p>
                    {!found && <p className="mt-1">Les signes en noir sont ceux qu’il te restait à trouver.</p>}
                  </div>
                  <Thumb>
                    <button type="button" data-next="" autoFocus onClick={goOn} className="btn-primary max-md:w-full">
                      {at === rounds.length - 1 ? "Voir ma note" : "Mot suivant"}
                    </button>
                  </Thumb>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-4">
                    <StrokeCount count={errors} max={MAX_ERRORS} size="3rem" />
                    <p role="status" className="leading-snug">
                      {errors === 0 ? "Aucune erreur" : count(errors, "erreur")}
                      <span className="block text-soft">Encore {count(MAX_ERRORS - errors, "essai")}</span>
                    </p>
                  </div>
                  <Board keys={keys} units={units} tried={tried} lang={contentLang} onPress={press} />
                </>
              )}
            </>
          }
        >
          {/* Two lines, whatever is in them: the board stays where the hand expects it. */}
          <p className="min-h-[2lh] text-2xl leading-tight font-bold wrap-break-word md:text-3xl">
            <Mixed>{word.french}</Mixed>
          </p>
          <div className="flex min-h-9 items-center justify-between gap-x-6">
            {over ? (
              <p className="flex flex-wrap items-center gap-x-3">
                <AudioButton text={word.term} className="-ml-1.5" />
                {/* The Mandarin board has just spelt it. */}
                {japanese && word.reading !== word.term && (
                  <span className="chinese text-2xl" lang={contentLang}>
                    {word.term}
                  </span>
                )}
                <PinyinDisplay romanization={word.romanization} reading={japanese ? undefined : word.reading} mode={japanese ? "romanization" : mode} size="lg" />
              </p>
            ) : (
              <>
                <p>{showReading && <PinyinDisplay romanization={word.romanization} reading={japanese ? undefined : word.reading} mode={japanese ? "romanization" : mode} size="lg" />}</p>
                <ReadingSwitch label={japanese ? "Afficher le rōmaji" : undefined} checked={showReading} onChange={setShowReading} />
              </>
            )}
          </div>
        </Question>
      </Stage>
    </>
  );
}

/** A mora can be two kana (きょ): both fit in its square. */
const unitSize = (unit: string) => ([...unit].length > 1 ? { fontSize: "calc(var(--cell) * 0.46)" } : undefined);

/** The signs found so far, in the colour of the edition; once it is over, the missing ones in black. */
function HiddenWord({ units, tried, over, lang }: { units: string[]; tried: string[]; over: boolean; lang: string }) {
  const shown = (unit: string) => over || tried.includes(unit);
  return (
    <span className="squares-fit">
      <span className="sr-only">{units.map((unit) => (shown(unit) ? unit : "case vide")).join(", ")}</span>
      <span
        aria-hidden="true"
        lang={lang}
        className="squares [--size:5rem] md:[--size:6.5rem]"
        style={{ "--n": units.length } as CSSProperties}
      >
        {units.map((unit, i) => (
          <span key={i} className={cn(tried.includes(unit) && "text-spot")} style={unitSize(unit)}>
            {shown(unit) && unit}
          </span>
        ))}
      </span>
    </span>
  );
}

function Board({ keys, units, tried, lang, onPress }: { keys: string[]; units: string[]; tried: string[]; lang: string; onPress: (sign: string) => void }) {
  return (
    <div className="squares-fit">
      <div
        lang={lang}
        className="squares flex-wrap [--size:4.5rem]"
        style={{ "--n": COLUMNS, width: `calc(var(--cell) * ${COLUMNS} + 1px)` } as CSSProperties}
      >
        {keys.map((sign, i) => {
          const pressed = tried.includes(sign);
          const inWord = units.includes(sign);
          return (
            <button
              key={sign || i}
              type="button"
              onClick={() => onPress(sign)}
              aria-disabled={pressed}
              aria-label={pressed ? `${sign}, ${inWord ? "dans le mot" : "pas dans le mot"}` : undefined}
              className={cn("transition-colors", pressed ? "text-rule" : "cursor-pointer hover:bg-wash hover:text-spot")}
              style={unitSize(sign)}
            >
              {sign}
              {pressed && !inWord && <Strike />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** A sign that is not in the word, crossed out. */
function Strike() {
  return (
    <svg viewBox="0 0 100 100" className="absolute inset-0 size-full text-pen" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" aria-hidden="true">
      <path d="M22 76C40 58 60 40 79 25" pathLength={1} className="drawn [animation-duration:300ms]" />
    </svg>
  );
}
