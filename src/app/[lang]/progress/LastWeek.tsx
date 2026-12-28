import Piles, { DayLabel, squareWorth, type Pile } from "@/components/Piles";
import { count, duration, longDay } from "@/lib/french";
import type { LanguageConfig } from "@/lib/language";
import { localDayKey, shiftedDayKey } from "@/lib/utils";
import type { XPEvent } from "@/types";

/** A passed unit is worth 50 points or more, before any bonus; a card 15 at most. */
const isCard = (event: XPEvent) => event.base < 50;

const sum = (values: (number | undefined)[]): number => Math.round(values.reduce<number>((total, value) => total + (value ?? 0), 0));

function cardsByDay(history: XPEvent[]): Record<string, number> {
  const days: Record<string, number> = {};
  for (const event of history) {
    if (!isCard(event)) continue;
    const day = localDayKey(new Date(event.timestamp));
    days[day] = (days[day] ?? 0) + 1;
  }
  return days;
}

/**
 * How much was done each day: cards, and minutes. Two charts, since reviews are
 * not timed: a learner who only reviews has cards and no minutes. Drawn once the
 * reader's clock is known.
 */
export default function LastWeek({
  history,
  studyTime,
  language,
}: {
  history: XPEvent[];
  studyTime: Record<string, number>;
  language: LanguageConfig;
}) {
  const now = new Date();
  const days = Array.from({ length: 7 }, (_, i) => shiftedDayKey(i - 6, now));
  const cards = cardsByDay(history);
  const allCards = sum(days.map((day) => cards[day]));
  const minutes = sum(days.map((day) => studyTime[day]));
  const allMinutes = sum(Object.values(studyTime));

  return (
    <>
      <h2 className="mb-4 text-xl md:text-2xl">Les sept derniers jours</h2>
      <div className="flex max-w-[28rem] flex-col gap-10">
        <Chart title="Cartes révisées" unit="carte" days={days} values={cards}>
          {allCards > 0 && `${count(allCards, "carte")} en sept jours.`}
        </Chart>
        <Chart title="Minutes d’étude" unit="minute" days={days} values={studyTime}>
          {minutes > 0 && `${duration(minutes)} en sept jours${allMinutes > minutes ? `, ${duration(allMinutes)} depuis le début` : ""}. `}
          Le temps est compté dans les unités
          {language.readingCourse && ` et les séances de ${language.readingCourse.label.toLowerCase()}`}, pas pendant les révisions.
        </Chart>
      </div>
    </>
  );
}

function Chart({
  title,
  unit,
  days,
  values,
  children,
}: {
  title: string;
  /** "carte". */
  unit: string;
  days: string[];
  values: Record<string, number>;
  children?: React.ReactNode;
}) {
  const piles = days.map((day, i): Pile => {
    const value = Math.round(values[day] ?? 0);
    const today = i === days.length - 1;
    return {
      id: day,
      label: <DayLabel day={day} today={today} />,
      text: `${today ? "Aujourd’hui" : longDay(day)} : ${count(value, unit)}.`,
      value,
      current: today,
    };
  });
  const worth = squareWorth(piles);
  return (
    <section>
      <h3 className="mb-4 text-lg">{title}</h3>
      <Piles piles={piles} />
      <p className="mt-3 text-sm text-soft">
        {worth > 1 && `Une case vaut ${worth} ${unit}s. `}
        {children}
      </p>
    </section>
  );
}
