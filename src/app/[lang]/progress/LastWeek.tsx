import Piles, { DayLabel, squareWorth } from "@/components/Piles";
import { count, duration, list, longDay } from "@/lib/french";
import { localDayKey, shiftedDayKey } from "@/lib/utils";
import type { XPEvent } from "@/types";

/** A passed unit is worth 50 points or more, before any bonus; the answer to a card 15 at most. */
const isAnswer = (event: XPEvent) => event.base < 50;

/** Answers, not cards: one that was forgotten is asked again in the same sitting. */
function answersByDay(history: XPEvent[]): Record<string, number> {
  const days: Record<string, number> = {};
  for (const event of history) {
    if (!isAnswer(event)) continue;
    const day = localDayKey(new Date(event.timestamp));
    days[day] = (days[day] ?? 0) + 1;
  }
  return days;
}

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

/** An answer takes longer than this, in minutes. Reviews have not always been timed. */
const LEAST = 0.05;

/**
 * What was done day after day: answers, or minutes for who reviews no card. A
 * single day has nothing to be compared with, and its stamp already shows.
 */
export default function LastWeek({
  history,
  studyTime,
  passed,
  className,
}: {
  history: XPEvent[];
  /** Minutes, not always whole. */
  studyTime: Record<string, number>;
  /** The days a unit was passed, one for each unit. */
  passed: string[];
  className?: string;
}) {
  const now = new Date();
  const days = Array.from({ length: 7 }, (_, i) => shiftedDayKey(i - 6, now));
  const answers = answersByDay(history);

  const chart = [
    { unit: "réponse", values: days.map((day) => answers[day] ?? 0) },
    { unit: "minute", values: days.map((day) => Math.round(studyTime[day] ?? 0)) },
  ].find(({ values }) => values.filter((value) => value > 0).length > 1);
  if (!chart) return null;

  const { unit, values } = chart;
  const piles = days.map((day, i) => {
    const today = i === days.length - 1;
    return {
      id: day,
      label: <DayLabel day={day} today={today} />,
      text: `${today ? "Aujourd’hui" : longDay(day)} : ${count(values[i], unit)}.`,
      value: values[i],
      current: today,
    };
  });
  const worth = squareWorth(piles);
  const units = passed.filter((day) => days.includes(day)).length;
  const answered = sum(days.map((day) => answers[day] ?? 0));
  const studied = Math.round(sum(days.map((day) => studyTime[day] ?? 0)));
  const totals = [
    units > 0 && count(units, "unité réussie", "unités réussies"),
    answered > 0 && count(answered, "réponse en révision", "réponses en révision"),
    studied > answered * LEAST && `${duration(studied)} d’étude`,
  ].filter((total) => total !== false);

  return (
    <section className={className}>
      <h2 className="mb-4 text-xl md:text-2xl">Les sept derniers jours</h2>
      <Piles piles={piles} className="max-w-[28rem]" />
      <p className="mt-3 text-sm text-soft">
        {list(totals)}. Une case vaut {worth > 1 ? `${worth} ${unit}s` : `une ${unit}`}.
      </p>
    </section>
  );
}
