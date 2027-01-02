"use client";

import Link from "next/link";
import ContentsRow from "@/components/ContentsRow";
import PageHead from "@/components/PageHead";
import { unitPosition } from "@/data/meta";
import { getStats, reviewMinutes } from "@/lib/cards";
import { cn } from "@/lib/cn";
import { DEFAULT_DAILY_NEW_CARDS, readSettings } from "@/lib/display";
import { count } from "@/lib/french";
import { LANGUAGES, langHref, type LanguageSegment } from "@/lib/language";
import { getPathProgress } from "@/lib/progress";
import { comingDays, composition, nextReturn, reviewTitle, returning } from "@/lib/schedule";
import { getCards, getProgress } from "@/lib/storage";
import { useStoredState } from "@/lib/use-client-state";
import type { SM2Card } from "@/types";
import { wordlessUnits } from "../unit-words";
import DeckList from "./DeckList";
import MissingWords from "./MissingWords";
import NextUnit from "./NextUnit";
import WeekAhead from "./WeekAhead";
import type { DeckLesson } from "./lessonRefs";

/** A sitting of this many minutes is no longer done in one go. */
const LONG = 20;

const NOTHING_STORED = {
  cards: [] as SM2Card[],
  dailyNewCards: DEFAULT_DAILY_NEW_CARDS,
  studiedToday: false,
  currentUnit: "",
  wordless: [] as string[],
};

function readStore(): typeof NOTHING_STORED {
  const cards = getCards();
  const path = getPathProgress();
  return {
    cards,
    dailyNewCards: readSettings().dailyNewCards,
    studiedToday: getProgress().todayReviewedCards > 0,
    currentUnit: path.currentUnit,
    wordless: wordlessUnits(path, cards),
  };
}

/**
 * What there is to review, and what it costs, in one sentence and one button.
 * The prerender is the page of someone who has no cards yet.
 */
export default function RevisionContent({ lang, lessons }: { lang: LanguageSegment; lessons: DeckLesson[] }) {
  const [{ cards, dailyNewCards, studiedToday, currentUnit, wordless }, , ready] = useStoredState(readStore, NOTHING_STORED);
  const wait = ready ? undefined : "until-ready";

  if (cards.length === 0) {
    const [passed] = wordless;
    return (
      <>
        {/* The heading too: it says how much there is to do. */}
        <div className={cn(wait && "[[data-returning]_&_h1]:invisible")}>
          <PageHead lang={lang} title="Pas encore de cartes" sign="revision">
            <div className={wait}>
              <p>Ajoute les mots que tu apprends&nbsp;: chacun revient juste avant que tu l’oublies, puis de plus en plus tard.</p>
              <Link href={langHref(lang, passed ? `/path/${passed}#vocabulaire` : "/path")} className="btn-primary mt-6">
                {passed ? `Voir les mots de l’unité ${unitPosition(LANGUAGES[lang].code, passed)}` : "Ouvrir le parcours"}
              </Link>
            </div>
          </PageHead>
        </div>
        <div className={cn("page", wait)}>
          <MissingWords lang={lang} unitIds={wordless} />
          <Sources lang={lang} />
        </div>
      </>
    );
  }

  const { due, rest } = getStats(cards, dailyNewCards);
  const days = comingDays(cards, dailyNewCards, 7);
  const [today] = days;
  // Due later today: on the pile of the day, not in the sitting.
  const back = due - today.fresh;
  const later = today.back - back - rest;
  const next = nextReturn(cards, dailyNewCards);
  const minutes = reviewMinutes(due, today.fresh);

  return (
    <>
      {due > 0 ? (
        <PageHead lang={lang} title={reviewTitle(minutes)} sign="revision">
          <p>
            {composition(back, today.fresh)}
            {rest > 0 && ` ${count(rest, "autre")} ${rest > 1 ? "attendent" : "attend"} la séance suivante.`}
            {later > 0 && ` ${later > 1 ? `${later} autres reviennent` : "Une autre revient"} plus tard dans la journée.`}
            {minutes > LONG && " Arrête-toi quand tu veux, chaque réponse est enregistrée."}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={langHref(lang, "/revision/all")} className="btn-primary">
              Réviser {count(due, "carte")}
            </Link>
            {minutes > LONG && (
              <a href="#paquets" className="btn-secondary">
                Choisir un paquet
              </a>
            )}
          </div>
        </PageHead>
      ) : (
        <PageHead lang={lang} title={later > 0 ? "Rien à revoir pour l’instant" : "Rien à revoir aujourd’hui"} sign="revision">
          {next && <p>{returning(next)}</p>}
          <div className="mt-6">
            <NextUnit lang={lang} unitId={currentUnit} />
          </div>
        </PageHead>
      )}
      <div className="page">
        <WeekAhead lang={lang} days={days} dailyNewCards={dailyNewCards} studiedToday={studiedToday} />
        <MissingWords lang={lang} unitIds={wordless} />
        <DeckList lang={lang} lessons={lessons} cards={cards} dailyNewCards={dailyNewCards} />
      </div>
    </>
  );
}

/** Where cards come from, for someone who has none. */
function Sources({ lang }: { lang: LanguageSegment }) {
  const { navGlyphs, signs, contentLang } = LANGUAGES[lang];
  const sources = [
    { path: "/path", glyph: navGlyphs.learn, title: "Une unité du parcours", note: "Un bouton ajoute tout son vocabulaire." },
    { path: "/lessons", glyph: signs.lessons.text[0], title: "Un thème", note: "Restaurant, transports, santé\u00a0: les mots d’une situation, tous ensemble." },
    { path: "/reading", glyph: signs.reading.text[0], title: "Un texte court", note: "Touche un mot inconnu pour voir son sens et l’ajouter." },
    { path: "/dictionary", glyph: navGlyphs.dictionary, title: "Le dictionnaire", note: "Le mot que tu cherchais, ajouté d’un geste." },
  ];
  return (
    <section className="grid gap-x-12 gap-y-4 not-first:mt-14 md:grid-cols-[17rem_1fr]">
      <h2 className="text-xl md:text-2xl">D’où viennent les cartes</h2>
      <ul className="ruled">
        {sources.map(({ path, glyph, title, note }) => (
          <li key={path}>
            <ContentsRow href={langHref(lang, path)} glyph={glyph} contentLang={contentLang} title={title} note={note} />
          </li>
        ))}
      </ul>
    </section>
  );
}
