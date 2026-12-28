"use client";

import { useState, type CSSProperties } from "react";
import ContentsRow from "@/components/ContentsRow";
import Tabs from "@/components/Tabs";
import Tally from "@/components/Tally";
import { getStats } from "@/lib/cards";
import { cn } from "@/lib/cn";
import { count } from "@/lib/french";
import { LANGUAGES, langHref, type LanguageSegment } from "@/lib/language";
import { SKIP_OFFSCREEN } from "@/lib/offscreen";
import type { SM2Card } from "@/types";
import { NUMBERED, listDecks, type Deck, type DeckView } from "./decks";
import type { DeckLesson } from "./lessonRefs";

const VIEWS: { id: DeckView; label: string }[] = [
  { id: "first", label: "À revoir" },
  { id: "level", label: "Niveaux" },
  { id: "chapter", label: "Chapitres" },
  { id: "unit", label: "Unités" },
];

/** Every card the learner has, by deck: to review one thing rather than everything. */
export default function DeckList({
  lang,
  lessons,
  cards,
  dailyNewCards,
}: {
  lang: LanguageSegment;
  lessons: DeckLesson[];
  cards: SM2Card[];
  dailyNewCards: number;
}) {
  const [view, setView] = useState<DeckView>("first");
  const decks = listDecks(LANGUAGES[lang], lessons, cards, dailyNewCards, view);
  const { total, mature, newCards } = getStats(cards, dailyNewCards);
  const states = [
    mature > 0 && count(mature, "acquise"),
    total > mature + newCards && `${total - mature - newCards} en cours`,
    newCards > 0 && count(newCards, "jamais vue", "jamais vues"),
  ].filter(Boolean);
  return (
    <section id="paquets" className="mt-14 grid scroll-mt-20 gap-x-12 gap-y-4 md:grid-cols-[17rem_1fr]">
      <div className="md:sticky md:top-20 md:self-start">
        <h2 className="text-xl md:text-2xl">Choisir un paquet</h2>
        <p className="mt-2 text-sm text-soft">
          {count(total, "carte")}{" "}en tout&nbsp;:{" "}{states.join(", ")}. Une carte est acquise quand elle attend trois semaines ou plus
          avant de revenir.
        </p>
      </div>
      <div className="min-w-0">
        <Tabs items={VIEWS} value={view} onChange={setView} label="Ranger les cartes" className="gap-3" />
        <div role="tabpanel" id={`panel-${view}`} aria-labelledby={`tab-${view}`}>
          {decks.length > 0 ? (
            <ul className="ruled [&>:first-child]:border-t-0">
              {decks.map((deck) => (
                <li key={deck.id} className={SKIP_OFFSCREEN} style={{ "--offscreen-size": "6.5rem" } as CSSProperties}>
                  <DeckRow lang={lang} deck={deck} numbered={NUMBERED.has(view)} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6">Tous tes paquets sont à jour.</p>
          )}
        </div>
      </div>
    </section>
  );
}

function DeckRow({ lang, deck, numbered }: { lang: LanguageSegment; deck: Deck; numbered: boolean }) {
  const { contentLang } = LANGUAGES[lang];
  const { id, glyph, title, native, number, total, due, mature, unseen } = deck;
  return (
    <ContentsRow
      href={langHref(lang, `/revision/${id}`)}
      number={numbered ? number : undefined}
      // Under the squares of the numbered rows.
      className={cn(numbered && number === undefined && "md:pl-10")}
      glyph={glyph}
      contentLang={contentLang}
      title={title}
      native={native}
      note={
        <span className="flex flex-wrap items-center gap-x-3">
          <span aria-hidden="true" className="max-md:hidden">
            <Tally value={mature} max={total} className={total > 60 ? "w-72" : undefined} />
          </span>
          {unseen === total ? count(total, "carte jamais vue", "cartes jamais vues") : `${count(mature, "acquise")} sur ${total}`}
          {unseen > 0 && unseen < total && `, ${count(unseen, "jamais vue", "jamais vues")}`}
        </span>
      }
      aside={
        due > 0 ? (
          <>
            <b className="block text-xl leading-none text-ink">{due}</b> à revoir
          </>
        ) : (
          "à jour"
        )
      }
      tone={due > 0 ? "open" : "done"}
    />
  );
}
