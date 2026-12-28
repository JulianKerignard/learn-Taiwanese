import Piles, { squareWorth, type Pile } from "@/components/Piles";
import IntentLink from "@/components/IntentLink";
import { Stamp } from "@/components/RedPen";
import { count, longDay, shortWeekday } from "@/lib/french";
import { LANGUAGES, langHref, type LanguageSegment } from "@/lib/language";
import type { ComingDay } from "./schedule";

/** How many cards come back each day of the week: what missing a day costs. */
export default function WeekAhead({
  lang,
  days,
  dailyNewCards,
  studiedToday,
}: {
  lang: LanguageSegment;
  days: ComingDay[];
  dailyNewCards: number;
  studiedToday: boolean;
}) {
  const language = LANGUAGES[lang];
  const piles = days.map(({ day, back, fresh }, i): Pile => {
    const value = back + fresh;
    const today = i === 0;
    return {
      id: day,
      label: (
        <>
          {today ? "auj." : shortWeekday(day)} {Number(day.slice(8))}
        </>
      ),
      text: `${today ? "Aujourd’hui" : longDay(day)} : ${count(value, "carte")}${fresh > 0 ? `, dont ${count(fresh, "nouvelle")}` : ""}.`,
      value,
      open: fresh,
      current: today,
      mark: today && value === 0 && studiedToday && (
        <Stamp char={language.marks.stamp} lang={language.contentLang} size="3rem" className="mb-2" />
      ),
    };
  });
  const worth = squareWorth(piles);
  const fresh = days.some((day) => day.fresh > 0);
  return (
    <section className="grid gap-x-12 gap-y-6 md:grid-cols-[17rem_1fr]">
      <div>
        <h2 className="text-xl md:text-2xl">La semaine à venir</h2>
        <p className="mt-2 text-sm text-soft">Chaque carte révisée reçoit une nouvelle date : les piles changent à chaque séance.</p>
      </div>
      <div className="min-w-0">
        <Piles piles={piles} />
        <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-soft">
          {worth > 1 && <span>Une case vaut {worth} cartes.</span>}
          {fresh && (
            <>
              <Key filled>carte qui revient</Key>
              <Key>carte nouvelle</Key>
              <span>
                {count(dailyNewCards, "nouvelle")} par jour au plus, c’est un{" "}
                <IntentLink href={`${langHref(lang, "/progress")}#reglages`} className="link tap-target">
                  réglage
                </IntentLink>
              </span>
            </>
          )}
        </p>
      </div>
    </section>
  );
}

function Key({ filled, children }: { filled?: boolean; children: string }) {
  return (
    <span className="flex items-center gap-2">
      <span aria-hidden="true" className={`size-3 border border-spot ${filled ? "bg-spot" : ""}`} />
      {children}
    </span>
  );
}
