"use client";

import { useState, useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { getRandomWords, type GameWord } from "@/lib/game-data";
import AudioButton from "@/components/AudioButton";
import Mixed from "@/components/Mixed";
import { ScoreMark, TopMark } from "@/components/RedPen";
import SittingHead from "@/components/SittingHead";
import { cn } from "@/lib/cn";
import { LANGUAGES, langHref, type LanguageSegment } from "@/lib/language";
import { useClientState } from "@/lib/use-client-state";
import { formatClock, formatDuration, shuffleArray } from "@/lib/utils";
import GameCopy from "../GameCopy";
import ReadingSwitch from "../ReadingSwitch";
import { Dot, LinkBoard, linkCell } from "../pieces";

const PAIR_COUNT = 6;

interface Game {
  /** The left column, top to bottom. */
  words: GameWord[];
  /** The right column: the word that each row translates. */
  order: number[];
  startTime: number;
}

/** Until the draw: empty squares where the words will be. */
const NO_GAME: Game = {
  words: Array.from({ length: PAIR_COUNT }, () => ({ term: "\u3000\u3000", reading: "", romanization: "", french: "" })),
  order: Array.from({ length: PAIR_COUNT }, (_, i) => i),
  startTime: 0,
};

function newGame(pool: GameWord[]): Game {
  const words = getRandomWords(pool, PAIR_COUNT);
  return { words, order: shuffleArray(words.map((_, i) => i)), startTime: Date.now() };
}

type Side = "left" | "right";

// The word pool arrives as a prop: see ./page.tsx.
export default function MatchingContent({
  lang,
  title,
  words: pool,
}: {
  lang: LanguageSegment;
  title: string;
  words: GameWord[];
}) {
  const language = LANGUAGES[lang];
  const { contentLang } = language;

  // The draw is random and the clock starts now: both wait for the client.
  const [game, setGame] = useClientState(() => newGame(pool), NO_GAME);
  const { words, order, startTime } = game;
  /** The dot the pen starts from. */
  const [picked, setPicked] = useState<{ side: Side; word: number } | null>(null);
  const [found, setFound] = useState<number[]>([]);
  /** The stroke just drawn wrong: a word, and the one whose translation it reached. */
  const [wrong, setWrong] = useState<{ left: number; right: number } | null>(null);
  const [missed, setMissed] = useState<number[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [finished, setFinished] = useState(false);
  const [showRomanization, setShowRomanization] = useState(true);
  const locked = useRef(false);

  function initGame() {
    setGame(newGame(pool));
    setPicked(null);
    setFound([]);
    setWrong(null);
    setMissed([]);
    setAttempts(0);
    setElapsed(0);
    setFinished(false);
    locked.current = false;
  }

  useEffect(() => {
    if (finished || startTime === 0) return;
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [startTime, finished]);

  function handlePick(side: Side, word: number) {
    if (locked.current || found.includes(word)) return;
    if (picked?.side !== (side === "left" ? "right" : "left")) {
      setPicked(picked?.word === word ? null : { side, word });
      return;
    }

    setAttempts((a) => a + 1);
    if (picked.word === word) {
      setPicked(null);
      setFound([...found, word]);
      if (found.length + 1 === PAIR_COUNT) {
        locked.current = true;
        setTimeout(() => setFinished(true), 700);
      }
    } else {
      locked.current = true;
      setWrong(side === "left" ? { left: word, right: picked.word } : { left: picked.word, right: word });
      setMissed((m) => (m.includes(picked.word) ? m : [...m, picked.word]));
      setTimeout(() => {
        setWrong(null);
        setPicked(null);
        locked.current = false;
      }, 1000);
    }
  }

  if (finished) {
    return (
      <GameCopy
        lang={lang}
        game={title}
        figures={[
          ["Essais", String(attempts)],
          ["Erreurs", String(attempts - PAIR_COUNT)],
          ["Temps", formatDuration(elapsed)],
        ]}
        missed={missed.map((word) => words[word])}
        onReplay={initGame}
      >
        {attempts === PAIR_COUNT ? (
          <TopMark language={language} />
        ) : (
          <ScoreMark value={PAIR_COUNT} total={attempts} lang={contentLang} />
        )}
      </GameCopy>
    );
  }

  const stateOf = (side: Side, word: number): CellState =>
    found.includes(word)
      ? "found"
      : wrong?.[side] === word
        ? "wrong"
        : picked?.side === side && picked.word === word
          ? "picked"
          : "idle";
  const pairs = found.map((word) => ({ from: word, to: order.indexOf(word), wrong: false }));
  if (wrong) pairs.push({ from: wrong.left, to: order.indexOf(wrong.right), wrong: true });

  return (
    <>
      <SittingHead
        title={title}
        exit={langHref(lang, "/games")}
        written={found.map((word) => [...words[word].term][0])}
        total={PAIR_COUNT}
        lang={contentLang}
        aside={
          <p className="shrink-0 tabular-nums">
            {attempts > 0 && <span className="max-sm:hidden">{attempts > 1 ? `${attempts} essais, ` : "1 essai, "}</span>}
            {formatClock(elapsed)}
          </p>
        }
      />
      <div className="page grid items-center gap-y-3 max-md:pt-5 max-md:pb-8 md:grid-cols-[1fr_auto] md:gap-y-6">
        <h2 className="text-lg md:text-xl">Relie chaque mot à sa traduction.</h2>
        <div className="max-md:order-last max-md:mt-2">
          <ReadingSwitch reading={language.copy.readingPrimary} checked={showRomanization} onChange={setShowRomanization} />
        </div>
        <p role="status" className="sr-only">
          {wrong
            ? `Non : « ${words[wrong.left].term} » ne veut pas dire « ${words[wrong.right].french} ».`
            : found.length > 0 && `Oui : « ${words[found[found.length - 1]].french} ».`}
        </p>

        <LinkBoard rows={PAIR_COUNT} pairs={pairs} className="grid-cols-[minmax(0,1.15fr)_3.25rem_minmax(0,1fr)] md:col-span-2 md:grid-cols-[26rem_1fr_26rem]">
          {words.map((word, row) => (
            <Cell key={row} side="left" row={row} state={stateOf("left", row)} label={word.term} lang={contentLang} onPick={() => handlePick("left", row)}>
              <Term text={word.term} lang={contentLang} />
              <span className="flex min-h-7 items-center gap-1.5 text-sm text-soft">
                {word.romanization && <AudioButton text={word.term} size="sm" className="pointer-events-auto z-10 -ml-1" />}
                {showRomanization && <span className="leading-tight">{word.romanization}</span>}
              </span>
            </Cell>
          ))}
          {order.map((word, row) => (
            <Cell key={row} side="right" row={row} state={stateOf("right", word)} label={words[word].french} onPick={() => handlePick("right", word)}>
              <span className={cn("min-w-0 text-sm leading-snug font-semibold wrap-break-word hyphens-auto md:text-lg", words[word].french.length > 36 && "max-md:text-xs")}>
                <Mixed>{words[word].french}</Mixed>
              </span>
            </Cell>
          ))}
        </LinkBoard>
      </div>
    </>
  );
}

type CellState = "idle" | "picked" | "found" | "wrong";

const LOOK: Record<CellState, string> = {
  idle: "hover:bg-wash",
  picked: "bg-wash text-spot ring-[1.5px] ring-spot ring-inset",
  found: "text-soft",
  wrong: "bg-pen-wash text-pen",
};

function Cell({
  side,
  row,
  state,
  label,
  lang,
  onPick,
  children,
}: {
  side: Side;
  row: number;
  state: CellState;
  label: string;
  lang?: string;
  onPick: () => void;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "relative my-0.5 flex rounded-md py-1.5 transition-colors md:my-1 md:py-2",
        side === "left" ? "flex-col justify-center gap-0.5 pr-5 pl-2 max-md:-ml-2 md:flex-row md:items-center md:justify-start md:gap-4" : "items-center pr-2 pl-5",
        LOOK[state]
      )}
      style={linkCell(side, row)}
    >
      {/* Under the word, not around it: the speaker is a button too. */}
      <button
        type="button"
        onClick={onPick}
        aria-label={label}
        aria-pressed={state === "picked"}
        aria-disabled={state === "found"}
        lang={lang}
        className="absolute inset-0 cursor-pointer rounded-md aria-disabled:cursor-default"
      />
      <span className="pointer-events-none contents">{children}</span>
      <Dot side={side} className={cn("pointer-events-none", state === "idle" ? "bg-white" : "bg-current", state === "found" && "text-spot")} />
    </div>
  );
}

/** Written on one line up to four characters, on two beyond. */
function Term({ text, lang }: { text: string; lang: string }) {
  const chars = [...text];
  const long = chars.length > 4;
  return (
    <span aria-hidden="true" lang={lang} className="squares-fit pointer-events-none block md:w-60">
      <span
        className={cn("squares flex-wrap", long ? "[--size:2.25rem]" : "[--size:2.75rem] md:[--size:3.25rem]")}
        style={
          {
            "--n": long ? Math.ceil(chars.length / 2) : chars.length,
            width: "calc(var(--cell) * var(--n) + 1px)",
          } as CSSProperties
        }
      >
        {chars.map((char, i) => (
          <span key={i}>{char}</span>
        ))}
      </span>
    </span>
  );
}
