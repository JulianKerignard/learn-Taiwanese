"use client";

import Link from "next/link";
import ContentsRow from "@/components/ContentsRow";
import PageHead from "@/components/PageHead";
import { getUnitMetaById, unitPosition } from "@/data/meta";
import { getStats } from "@/lib/cards";
import { cn } from "@/lib/cn";
import { DEFAULT_DAILY_NEW_CARDS, readSettings } from "@/lib/display";
import { count, duration, longDay } from "@/lib/french";
import { LANGUAGES, langHref, type LanguageSegment } from "@/lib/language";
import { getPathProgress } from "@/lib/progress";
import { getCards, getProgress } from "@/lib/storage";
import { useStoredState } from "@/lib/use-client-state";
import { localDayKey, shiftedDayKey } from "@/lib/utils";
import type { SM2Card } from "@/types";
import DeckList from "./DeckList";
import WeekAhead from "./WeekAhead";
import type { DeckLesson } from "./lessonRefs";
import { comingDays, nextReturn } from "./schedule";

/** What one flashcard takes, answer and grade included. */
const SECONDS_PER_CARD = 14;
/** A sitting of this many minutes is no longer done in one go. */
const LONG = 20;

const NOTHING_STORED = {
  cards: [] as SM2Card[],
  dailyNewCards: DEFAULT_DAILY_NEW_CARDS,
  studiedToday: false,
  currentUnit: "",
};

/**
 * What there is to review, and what it costs, in one sentence and one button.
 * The prerender is the page of someone who has no cards yet.
 */
export default function RevisionContent({ lang, lessons }: { lang: LanguageSegment; lessons: DeckLesson[] }) {
  const [{ cards, dailyNewCards, studiedToday, currentUnit }, , ready] = useStoredState(
    () => ({
      cards: getCards(),
      dailyNewCards: readSettings().dailyNewCards,
      studiedToday: getProgress().todayReviewedCards > 0,
      currentUnit: getPathProgress().currentUnit,
    }),
    NOTHING_STORED
  );
  const wait = ready ? undefined : "until-ready";

  if (cards.length === 0) {
    return (
      <>
        {/* The heading too: it says how much there is to do. */}
        <div className={cn(wait && "[[data-returning]_&_h1]:invisible")}>
          <PageHead lang={lang} title="Pas encore de cartes" sign="revision">
            <div className={wait}>
              <p>Ajoute les mots que tu apprends : chacun revient juste avant que tu l’oublies, puis de plus en plus tard.</p>
              <Link href={langHref(lang, "/path")} className="btn-primary mt-6">
                Ouvrir le parcours
              </Link>
            </div>
          </PageHead>
        </div>
        <Sources lang={lang} className={wait} />
      </>
    );
  }

  const { due } = getStats(cards, dailyNewCards);
  const days = comingDays(cards, dailyNewCards, 7);
  const [today] = days;
  // Due later today: on the pile of the day, not in the sitting.
  const back = due - today.fresh;
  const later = today.back - back;
  const next = nextReturn(cards, dailyNewCards);
  const minutes = Math.max(1, Math.round((due * SECONDS_PER_CARD) / 60));

  return (
    <>
      {due > 0 ? (
        <PageHead lang={lang} title={`${minutes < 60 ? count(minutes, "minute") : duration(minutes)} de révision`} sign="revision">
          <p>
            {composition(back, today.fresh)}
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
          <NextUnit lang={lang} unitId={currentUnit} />
        </PageHead>
      )}
      <div className="page">
        <WeekAhead lang={lang} days={days} dailyNewCards={dailyNewCards} studiedToday={studiedToday} />
        <DeckList lang={lang} lessons={lessons} cards={cards} dailyNewCards={dailyNewCards} />
      </div>
    </>
  );
}

/** What the sitting is made of. The button below gives the total. */
function composition(back: number, fresh: number): string {
  if (fresh === 0) return "Des mots que tu allais oublier.";
  if (back === 0) return "Des mots que tu n’as encore jamais vus en révision.";
  return `${count(back, "carte")} que tu allais oublier et ${count(fresh, "nouvelle")}.`;
}

function returning({ at, cards }: { at: Date; cards: number }): string {
  const day = localDayKey(at);
  const some = count(cards, "carte");
  if (day === localDayKey(new Date())) {
    const time = at.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
    return cards > 1 ? `${some} reviennent aujourd’hui à partir de ${time}.` : `${some} revient aujourd’hui à ${time}.`;
  }
  return `${some} ${cards > 1 ? "t’attendent" : "t’attend"} ${day === shiftedDayKey(1) ? "demain" : longDay(day)}.`;
}

/** Reviews done, the next thing to do is to learn new words. */
function NextUnit({ lang, unitId }: { lang: LanguageSegment; unitId: string }) {
  const { code } = LANGUAGES[lang];
  const unit = getUnitMetaById(code, unitId);
  return (
    <Link href={langHref(lang, unit ? `/path/${unit.id}` : "/path")} className="btn-primary mt-6">
      {unit ? `Continuer l’unité ${unitPosition(code, unit.id)}` : "Ouvrir le parcours"}
    </Link>
  );
}

/** Where cards come from, for someone who has none. */
function Sources({ lang, className }: { lang: LanguageSegment; className?: string }) {
  const { navGlyphs, signs, contentLang } = LANGUAGES[lang];
  const sources = [
    { path: "/path", glyph: navGlyphs.learn, title: "Une unité du parcours", note: "Un bouton ajoute tout son vocabulaire." },
    { path: "/lessons", glyph: signs.lessons.text[0], title: "Un thème", note: "Restaurant, transports, santé : les mots d’une situation, tous ensemble." },
    { path: "/reading", glyph: signs.reading.text[0], title: "Un texte court", note: "Touche un mot inconnu pour voir son sens et l’ajouter." },
    { path: "/dictionary", glyph: navGlyphs.dictionary, title: "Le dictionnaire", note: "Le mot que tu cherchais, ajouté d’un geste." },
  ];
  return (
    <div className={cn("page", className)}>
      <section className="grid gap-x-12 gap-y-4 md:grid-cols-[17rem_1fr]">
        <h2 className="text-xl md:text-2xl">D’où viennent les cartes</h2>
        <ul className="ruled">
          {sources.map(({ path, glyph, title, note }) => (
            <li key={path}>
              <ContentsRow href={langHref(lang, path)} glyph={glyph} contentLang={contentLang} title={title} note={note} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
