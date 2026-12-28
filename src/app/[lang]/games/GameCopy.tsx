"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import Link from "next/link";
import AudioButton from "@/components/AudioButton";
import MarkedCopy from "@/components/MarkedCopy";
import Mixed from "@/components/Mixed";
import PinyinDisplay from "@/components/PinyinDisplay";
import { Tick } from "@/components/RedPen";
import { isDue, isNewCard } from "@/lib/cards";
import { useDisplayMode } from "@/lib/display";
import { count } from "@/lib/french";
import { gameCard, type GameWord } from "@/lib/game-data";
import { LANGUAGES, langHref, type LanguageSegment } from "@/lib/language";
import { when } from "@/lib/schedule";
import { addNewCards, getCards } from "@/lib/storage";
import type { SM2Card } from "@/types";

/** A finished game, handed back: the mark, and the words missed, one press away from the cards. */
export default function GameCopy({
  lang,
  game,
  missed,
  onReplay,
  ...copy
}: {
  lang: LanguageSegment;
  /** Its name, over the title. */
  game: string;
  right: number;
  total: number;
  /** In place of the grade: a number of points. */
  mark?: ReactNode;
  stamped: boolean;
  note?: ReactNode;
  figures: [label: string, value: string][];
  missed: GameWord[];
  onReplay: () => void;
}) {
  return (
    <MarkedCopy
      lang={lang}
      title="Partie terminée"
      above={game}
      sign="games"
      {...copy}
      actions={
        <>
          <button type="button" onClick={onReplay} className="btn-primary">
            Rejouer
          </button>
          <Link href={langHref(lang, "/games")} className="btn-secondary whitespace-nowrap max-md:px-2">
            Retour aux jeux
          </Link>
        </>
      }
    >
      {missed.length > 0 && (
        <section>
          <h2 className="text-xl md:text-2xl">{count(missed.length, "mot à reprendre", "mots à reprendre")}</h2>
          <ToCards words={missed} />
          <ul className="ruled mt-4">
            {missed.map((word) => (
              <MissedWord key={word.term} word={word} contentLang={LANGUAGES[lang].contentLang} />
            ))}
          </ul>
        </section>
      )}
    </MarkedCopy>
  );
}

/** The words that are not in the cards yet join them; the others are there, and it says when they come back. */
function ToCards({ words }: { words: GameWord[] }) {
  const [cards] = useState(() => getCards().filter((card) => words.some(({ term }) => term === card.front)));
  const [added, setAdded] = useState(false);
  const fresh = words.filter(({ term }) => !cards.some(({ front }) => front === term));
  const known = words.length - fresh.length;

  function add() {
    addNewCards(fresh.map(gameCard));
    setAdded(true);
  }

  return (
    <div className="mt-3 flex flex-col items-start gap-2">
      {/* Kept as a button once pressed: it holds the focus. */}
      {fresh.length > 0 && (
        <button
          type="button"
          aria-disabled={added}
          onClick={() => !added && add()}
          className={added ? "flex min-h-12 items-center gap-2 font-semibold" : "btn-secondary"}
        >
          {added && <Tick />}
          {added
            ? `${fresh.length > 1 ? "Ajoutés" : "Ajouté"} à tes cartes`
            : `Ajouter ${known > 0 ? count(fresh.length, "mot") : fresh.length > 1 ? `ces ${count(fresh.length, "mot")}` : "ce mot"} à tes cartes`}
        </button>
      )}
      {known > 0 && <p>{whereabouts(cards, known, fresh.length > 0)}</p>}
    </div>
  );
}

/** "Ils sont déjà dans tes cartes : le premier revient demain." `rest`: next to the ones just added. */
function whereabouts(cards: SM2Card[], words: number, rest: boolean): string {
  const many = words > 1;
  const who = rest ? (many ? `Les ${words} autres y sont déjà` : "L’autre y est déjà") : many ? "Ils sont déjà dans tes cartes" : "Il est déjà dans tes cartes";
  const met = cards.filter((card) => !isNewCard(card)).sort((a, b) => Date.parse(a.nextReview) - Date.parse(b.nextReview));
  if (met.length === 0) return `${who}, parmi les mots à voir.`;
  const back = isDue(met[0]) ? "à ta prochaine révision" : when(new Date(met[0].nextReview));
  return many ? `${who}\u00a0: le premier revient ${back}.` : `${who} et revient ${back}.`;
}

function MissedWord({ word, contentLang }: { word: GameWord; contentLang: string }) {
  const mode = useDisplayMode();
  return (
    <li className="flex items-center gap-3 py-3">
      <AudioButton text={word.term} className="-ml-1.5" />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-baseline gap-x-4">
          <span className="chinese text-2xl" lang={contentLang}>
            {word.term}
          </span>
          {/* A word written in kana is its own reading. */}
          <PinyinDisplay romanization={word.romanization} reading={word.reading === word.term ? undefined : word.reading} mode={mode} size="lg" />
        </span>
        <span className="block">
          <Mixed>{word.full ?? word.french}</Mixed>
        </span>
      </span>
    </li>
  );
}
