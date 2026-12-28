"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import AudioButton from "@/components/AudioButton";
import Mixed from "@/components/Mixed";
import PinyinDisplay from "@/components/PinyinDisplay";
import SittingHead from "@/components/SittingHead";
import { cn } from "@/lib/cn";
import { useDisplayMode } from "@/lib/display";
import { count } from "@/lib/french";
import { getRandomWords, type GameWord } from "@/lib/game-data";
import { LANGUAGES, langHref, type LanguageSegment } from "@/lib/language";
import { stampDay } from "@/lib/storage";
import { useClientState } from "@/lib/use-client-state";
import { formatDuration, shuffleArray } from "@/lib/utils";
import GameCopy from "../GameCopy";
import ReadingSwitch from "../ReadingSwitch";
import { Dot, LinkBoard, linkCell, type Pair } from "../pieces";
import { opposite, useStroke, type End } from "./useStroke";

const PAIR_COUNT = 6;
/** Longer, and the six rows run past a phone's screen: a stroke has to see both its ends. */
const LONGEST_WORD = 5;
const LONGEST_TRANSLATION = 36;

interface Game {
  /** The left column, top to bottom. */
  words: GameWord[];
  /** The right column: the word that each row translates. */
  order: number[];
  startedAt: number;
}

/** Until the draw: empty squares where the words will be. */
const NO_GAME: Game = {
  words: Array.from({ length: PAIR_COUNT }, () => ({ term: "\u3000\u3000", reading: "", romanization: "", french: "", from: "" })),
  order: Array.from({ length: PAIR_COUNT }, (_, i) => i),
  startedAt: 0,
};

function newGame(pool: GameWord[]): Game {
  const short = pool.filter(({ term, french }) => [...term].length <= LONGEST_WORD && french.length <= LONGEST_TRANSLATION);
  const words = getRandomWords(short, PAIR_COUNT);
  return { words, order: shuffleArray(words.map((_, i) => i)), startedAt: Date.now() };
}

/** Called from event handlers only; a module function keeps the render pure. */
const secondsSince = (start: number) => Math.round((Date.now() - start) / 1000);

// The word pool arrives as a prop: see ./page.tsx.
export default function MatchingContent({ lang, title, words: pool }: { lang: LanguageSegment; title: string; words: GameWord[] }) {
  const { contentLang } = LANGUAGES[lang];
  const mode = useDisplayMode();

  // The draw is random and the clock starts now: both wait for the client.
  const [game, setGame] = useClientState(() => newGame(pool), NO_GAME);
  const { words, order, startedAt } = game;
  /** The dot the pen starts from, after a tap. */
  const [picked, setPicked] = useState<End | null>(null);
  const [links, setLinks] = useState<Pair[]>([]);
  /** The stroke just drawn wrong. */
  const [wrong, setWrong] = useState<Pair | null>(null);
  const [errors, setErrors] = useState(0);
  /** The words a wrong stroke started from, by row. */
  const [missed, setMissed] = useState<number[]>([]);
  /** Set by the last link: the board gives way to the copy. */
  const [copy, setCopy] = useState<{ seconds: number; stamped: boolean } | null>(null);
  const [showReading, setShowReading] = useState(true);

  const isLinked = ({ side, row }: End) => links.some(({ from, to }) => (side === "left" ? from : to) === row);
  const isFree = (end: End) => !wrong && !isLinked(end);
  const { pen, board } = useStroke(PAIR_COUNT, isFree, (from, row) => {
    setPicked(null);
    if (row !== null) link(from, { side: opposite(from.side), row }, true);
  });

  function link(from: End, to: End, traced: boolean) {
    const [left, right] = from.side === "left" ? [from.row, to.row] : [to.row, from.row];
    const pair: Pair = { from: left, to: right, traced };
    if (order[right] !== left) {
      const word = from.side === "left" ? left : order[right];
      setErrors(errors + 1);
      setMissed(missed.includes(word) ? missed : [...missed, word]);
      setWrong({ ...pair, wrong: true });
      setTimeout(() => {
        setWrong(null);
        setPicked(null);
      }, 1000);
      return;
    }
    setPicked(null);
    setLinks([...links, pair]);
    if (links.length + 1 === PAIR_COUNT) {
      const end = { seconds: secondsSince(startedAt), stamped: stampDay() };
      setTimeout(() => setCopy(end), 700);
    }
  }

  function pick(end: End) {
    if (!isFree(end)) return;
    if (picked?.side === opposite(end.side)) link(picked, end, false);
    else setPicked(picked?.row === end.row ? null : end);
  }

  function replay() {
    setGame(newGame(pool));
    setPicked(null);
    setLinks([]);
    setWrong(null);
    setErrors(0);
    setMissed([]);
    setCopy(null);
    window.scrollTo(0, 0);
  }

  if (copy) {
    const right = PAIR_COUNT - missed.length;
    return (
      <GameCopy
        lang={lang}
        game={title}
        right={right}
        total={PAIR_COUNT}
        stamped={copy.stamped}
        note={<p>{right ? `${count(right, "mot relié", "mots reliés")} du premier coup.` : "Aucun mot relié du premier coup."}</p>}
        figures={[
          ["Erreurs", String(errors)],
          ["Temps", formatDuration(copy.seconds)],
        ]}
        missed={missed.map((word) => words[word])}
        onReplay={replay}
      />
    );
  }

  const from = pen ?? picked;
  function stateOf(end: End): CellState {
    if (isLinked(end)) return "linked";
    if (wrong && (end.side === "left" ? wrong.from : wrong.to) === end.row) return "wrong";
    const held = from?.side === end.side && from.row === end.row;
    return held || (pen?.side === opposite(end.side) && pen.to === end.row) ? "held" : "idle";
  }
  const last = links.at(-1);

  return (
    <>
      <SittingHead
        title={title}
        exit={langHref(lang, "/games")}
        written={links.map(({ from: row }) => words[row].term)}
        total={PAIR_COUNT}
        unit="Mot"
        lang={contentLang}
      >
        {null}
      </SittingHead>
      <div className="page grid items-center gap-y-2 max-md:pt-4 max-md:pb-3 md:grid-cols-[1fr_auto] md:gap-y-6">
        <h2 className="text-lg md:text-xl">Relie chaque mot à sa traduction.</h2>
        <div className="max-md:order-last">
          <ReadingSwitch checked={showReading} onChange={setShowReading} />
        </div>
        <p role="status" className="sr-only">
          {wrong
            ? `Non\u00a0: «\u00a0${words[wrong.from].term}\u00a0» ne veut pas dire «\u00a0${words[order[wrong.to]].french} ».`
            : last && `Oui\u00a0: «\u00a0${words[last.from].french} ».`}
        </p>

        <LinkBoard
          rows={PAIR_COUNT}
          pairs={wrong ? [...links, wrong] : links}
          pen={pen}
          className="grid-cols-[minmax(0,1.15fr)_3.25rem_minmax(0,1fr)] select-none md:col-span-2 md:grid-cols-[minmax(0,1.3fr)_minmax(6rem,1fr)_minmax(0,1.1fr)]"
          {...board}
        >
          {words.map((word, row) => (
            <Cell key={row} end={{ side: "left", row }} state={stateOf({ side: "left", row })} label={word.term} lang={contentLang} onPick={pick}>
              <Term text={word.term} lang={contentLang} />
              <span className="flex min-h-6 items-center gap-1 md:gap-1.5">
                {word.romanization && <AudioButton text={word.term} size="sm" className="pointer-events-auto z-10 -my-1 -ml-1" />}
                {showReading && (
                  <PinyinDisplay
                    romanization={word.romanization}
                    reading={word.reading === word.term ? undefined : word.reading}
                    mode={mode === "reading" ? "reading" : "romanization"}
                    className="leading-tight"
                  />
                )}
              </span>
            </Cell>
          ))}
          {order.map((word, row) => (
            <Cell key={row} end={{ side: "right", row }} state={stateOf({ side: "right", row })} label={words[word].french} onPick={pick}>
              <span className="min-w-0 text-sm leading-snug font-semibold wrap-break-word hyphens-auto md:text-lg">
                <Mixed>{words[word].french}</Mixed>
              </span>
            </Cell>
          ))}
        </LinkBoard>
      </div>
    </>
  );
}

type CellState = "idle" | "held" | "linked" | "wrong";

const LOOK: Record<CellState, string> = {
  idle: "hover:bg-wash",
  held: "bg-wash text-spot ring-[1.5px] ring-spot ring-inset",
  linked: "text-soft",
  wrong: "bg-pen-wash text-pen",
};

function Cell({
  end,
  state,
  label,
  lang,
  onPick,
  children,
}: {
  end: End;
  state: CellState;
  label: string;
  lang?: string;
  onPick: (end: End) => void;
  children: ReactNode;
}) {
  const left = end.side === "left";
  return (
    <div
      data-side={end.side}
      data-row={end.row}
      className={cn(
        "relative my-0.5 flex rounded-md py-1 transition-colors md:my-1 md:py-2",
        // A stroke must not scroll the page, unless the board is taller than the screen.
        "touch-pan-y [@media(min-height:600px)]:touch-none",
        left ? "-ml-2 flex-col justify-center pr-5 pl-2 lg:flex-row lg:items-center lg:justify-start lg:gap-4" : "-mr-2 items-center pr-2 pl-5",
        LOOK[state]
      )}
      style={linkCell(end.side, end.row)}
    >
      {/* Under the word, not around it: the speaker is a button too. */}
      <button
        type="button"
        onClick={() => onPick(end)}
        aria-label={label}
        aria-pressed={state === "held"}
        aria-disabled={state === "linked"}
        lang={lang}
        className="absolute inset-0 cursor-pointer rounded-md aria-disabled:cursor-default"
      />
      <span className="pointer-events-none contents">{children}</span>
      <Dot side={end.side} className={cn("pointer-events-none", state === "idle" ? "bg-white" : "bg-current", state === "linked" && "text-spot")} />
    </div>
  );
}

function Term({ text, lang }: { text: string; lang: string }) {
  const chars = [...text];
  return (
    <span aria-hidden="true" lang={lang} className="squares-fit pointer-events-none block lg:w-60">
      <span className="squares [--size:2.625rem] md:[--size:3.25rem]" style={{ "--n": chars.length } as CSSProperties}>
        {chars.map((char, i) => (
          <span key={i}>{char}</span>
        ))}
      </span>
    </span>
  );
}
