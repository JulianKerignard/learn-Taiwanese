"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Choice, Choices, verdict } from "@/components/Choices";
import Mixed from "@/components/Mixed";
import PageHead from "@/components/PageHead";
import Question from "@/components/Question";
import { ScoreMark } from "@/components/RedPen";
import Rules from "@/components/Rules";
import SittingHead from "@/components/SittingHead";
import Squares from "@/components/Squares";
import { cn } from "@/lib/cn";
import { practiceOrder, type GameWord } from "@/lib/game-data";
import { LANGUAGES, langHref, type LanguageSegment } from "@/lib/language";
import { KEYS, stampDay, storageGet, storageSet } from "@/lib/storage";
import { useClientState } from "@/lib/use-client-state";
import GameCopy from "../GameCopy";
import ReadingSwitch from "../ReadingSwitch";
import WordReading from "../WordReading";
import { Countdown } from "../pieces";
import { NOTHING, ask, count, type Round } from "./score";

const DURATION = 60;
/** A translation past this many letters would run over two lines at the size of the others. */
const LONG = 46;

const RULES = [
  "Une bonne réponse vaut 10\u00a0points.",
  "Toutes les trois bonnes réponses d’affilée, chacune vaut 10\u00a0points de plus, jusqu’à 50.",
  "Une erreur ne retire rien, mais la série repart de zéro.",
];

/** Called from event handlers and the timer only; a module function keeps the render pure. */
const clock = () => Date.now();

// The word pool arrives as a prop: see ./page.tsx.
export default function SpeedQuizContent({ lang, title, words }: { lang: LanguageSegment; title: string; words: GameWord[] }) {
  const { contentLang } = LANGUAGES[lang];

  const [phase, setPhase] = useState<"ready" | "playing" | "over">("ready");
  const [round, setRound] = useState<Round | null>(null);
  /** The option pressed: the round shows its answer. */
  const [picked, setPicked] = useState<string>();
  const [tally, setTally] = useState(NOTHING);
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const [stamped, setStamped] = useState(false);
  const [showReading, setShowReading] = useState(true);
  /** The best before the game under way. Scoped per edition by storageKey(). */
  const [record, setRecord] = useClientState(() => storageGet<number>(KEYS.speedRecord, 0), 0);

  /** Words still to come: none is asked twice before all have been. */
  const deck = useRef<GameWord[]>([]);
  const endsAt = useRef(0);
  const pause = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(pause.current), []);

  function next() {
    if (deck.current.length === 0) deck.current = practiceOrder(words);
    setRound(ask(deck.current.shift()!, words));
    setPicked(undefined);
  }

  function start() {
    setRecord(Math.max(record, tally.points));
    setTally(NOTHING);
    setTimeLeft(DURATION);
    setPhase("playing");
    deck.current = [];
    endsAt.current = clock() + DURATION * 1000;
    next();
    window.scrollTo(0, 0);
  }

  function answer(option: string) {
    if (!round || picked !== undefined) return;
    const right = option === round.word.french;
    setPicked(option);
    setTally(count(tally, round.word, right));
    // A mistake stays long enough to read the right answer: that is what it costs.
    pause.current = setTimeout(next, right ? 250 : 900);
  }

  // Wall clock, not ticks: a background tab only ticks once a minute.
  const tick = useEffectEvent(() => {
    if (endsAt.current === 0) return;
    const left = Math.max(0, Math.ceil((endsAt.current - clock()) / 1000));
    setTimeLeft(left);
    if (left > 0) return;
    endsAt.current = 0;
    clearTimeout(pause.current);
    if (tally.points > storageGet<number>(KEYS.speedRecord, 0)) storageSet(KEYS.speedRecord, tally.points);
    setStamped(tally.right + tally.missed.length > 0 && stampDay());
    setPhase("over");
  });
  useEffect(() => {
    if (phase !== "playing") return;
    const timer = setInterval(() => tick(), 200);
    return () => clearInterval(timer);
  }, [phase]);

  if (phase === "ready") {
    return (
      <>
        <PageHead lang={lang} title={title} sign="games">
          {record > 0 ? `Ton record\u00a0: ${record}\u00a0points.` : "Le plus de mots possible en 60\u00a0secondes."}
        </PageHead>
        <div className="page grid gap-x-16 gap-y-5 max-md:pt-5 md:grid-cols-2">
          <Rules rules={RULES} />
          <div className="flex flex-col items-start gap-5">
            <ReadingSwitch checked={showReading} onChange={setShowReading} />
            <button type="button" onClick={start} className="btn-primary max-md:w-full">
              Lancer le chronomètre
            </button>
          </div>
        </div>
      </>
    );
  }

  if (phase === "over") {
    const { points, right, missed } = tally;
    return (
      <GameCopy
        lang={lang}
        game={title}
        right={right}
        total={right + missed.length}
        mark={<ScoreMark value={points} lang={contentLang} />}
        stamped={stamped}
        note={
          // The first game sets the record, it does not beat it.
          record > 0 &&
          points > record && (
            <p>
              <strong>Nouveau record.</strong> L’ancien était de {record}&nbsp;points.
            </p>
          )
        }
        figures={[
          ["Bonnes réponses", String(right)],
          ["Erreurs", String(missed.length)],
          ["Ton record", `${Math.max(record, points)}\u00a0points`],
        ]}
        missed={missed}
        onReplay={start}
      />
    );
  }

  return (
    <>
      <SittingHead
        title={title}
        exit={langHref(lang, "/games")}
        lang={contentLang}
        aside={<p className="shrink-0 font-bold tabular-nums">{tally.points} points</p>}
      >
        <Countdown left={timeLeft} total={DURATION} className="mt-3" />
      </SittingHead>
      <div className="page max-md:py-5">
        {round && (
          <Question
            title="Que veut dire ce mot&nbsp;?"
            answer={
              // Rows of two lines, whatever is in them: the answers stay where the hand expects them.
              <Choices className="grid-rows-[repeat(4,4.25rem)]">
                {round.options.map((option, i) => (
                  <Choice
                    key={i}
                    digit={i + 1}
                    className="items-stretch"
                    state={verdict(option, round.word.french, picked)}
                    onClick={() => answer(option)}
                  >
                    <span className={cn(option.length > LONG && "block text-sm leading-snug")}>
                      <Mixed>{option}</Mixed>
                    </span>
                  </Choice>
                ))}
              </Choices>
            }
          >
            {/* The same height for one character as for eleven. */}
            <div className="flex h-28 items-end [--word:7rem] md:h-40 md:[--word:10rem]">
              <Squares text={round.word.term} lang={contentLang} size="var(--word)" />
            </div>
            <p className="h-7">
              {showReading && <WordReading word={round.word} size="lg" />}
            </p>
          </Question>
        )}
      </div>
    </>
  );
}
