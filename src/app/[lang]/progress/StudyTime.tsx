import Piles, { squareWorth, type Pile } from "@/components/Piles";
import { count, duration, longDay, shortWeekday } from "@/lib/french";
import type { LanguageConfig } from "@/lib/language";
import { shiftedDayKey } from "@/lib/utils";

/** Minutes a day over the last week. Only drawn once the reader's clock is known. */
export default function StudyTime({ studyTime, language }: { studyTime: Record<string, number>; language: LanguageConfig }) {
  const now = new Date();
  const piles = Array.from({ length: 7 }, (_, i): Pile => {
    const day = shiftedDayKey(i - 6, now);
    const value = Math.round(studyTime[day] ?? 0);
    const today = i === 6;
    return {
      id: day,
      label: `${today ? "auj." : shortWeekday(day)} ${Number(day.slice(8))}`,
      text: `${today ? "Aujourd’hui" : longDay(day)} : ${count(value, "minute")}.`,
      value,
      current: today,
    };
  });
  const sum = (days: [string, number][]) => Math.round(days.reduce((total, [, minutes]) => total + minutes, 0));
  const all = Object.entries(studyTime);
  // The week starts on Monday, in the reader's own days.
  const monday = shiftedDayKey(-((now.getDay() + 6) % 7), now);
  const week = sum(all.filter(([day]) => day >= monday));
  const worth = squareWorth(piles);
  return (
    <div className="max-w-[28rem]">
      <h3 className="text-lg">Temps d’étude</h3>
      <p className="mt-1 mb-5 text-sm text-soft">
        {duration(week)} cette semaine, {duration(sum(all))} en tout. Compté dans les unités
        {language.readingCourse && ` et les séances de ${language.readingCourse.label.toLowerCase()}`}, pas en révision.
      </p>
      <Piles piles={piles} />
      <p className="mt-3 text-sm text-soft">Une case vaut {count(worth, "minute")}.</p>
    </div>
  );
}
