import StampCard from "@/components/StampCard";
import { cn } from "@/lib/cn";
import type { LanguageConfig } from "@/lib/language";
import { shiftedDayKey } from "@/lib/utils";

const FEWEST_WEEKS = 4;
const MOST_WEEKS = 12;
const WEEKS_ON_PHONE = 5;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

const mondayOf = (date: Date): string => shiftedDayKey(-((date.getDay() + 6) % 7), date);

/** Every week since the first day of study, within what a card can hold. */
function weeksSince(days: Set<string> | null): number {
  const first = days && [...days].sort()[0];
  if (!first) return FEWEST_WEEKS;
  const weeks = (Date.parse(mondayOf(new Date())) - Date.parse(mondayOf(new Date(`${first}T12:00:00`)))) / WEEK_MS + 1;
  return Math.min(MOST_WEEKS, Math.max(FEWEST_WEEKS, weeks || 0));
}

/** The attendance card at its largest. `days` is null in the prerender, which knows no date. */
export default function Attendance({ days, language }: { days: Set<string> | null; language: LanguageConfig }) {
  const weeks = weeksSince(days);
  const card = (shown: number, className?: string) => (
    <div className={cn("grid max-w-[28rem] grid-cols-[2.5rem_1fr]", className)}>
      {/* As tall as the card: one label per row, under the names of the days. */}
      <span aria-hidden="true" className="grid auto-rows-fr pt-6 text-xs text-soft">
        {monthLabels(days ? new Date() : null, shown).map((month, week) => (
          <span key={week} className="pt-1">
            {month}
          </span>
        ))}
      </span>
      <StampCard studied={days} language={language} weeks={shown} />
    </div>
  );
  if (weeks <= WEEKS_ON_PHONE) return card(weeks);
  return (
    <>
      {card(WEEKS_ON_PHONE, "md:hidden")}
      {card(weeks, "max-md:hidden")}
    </>
  );
}

/** The month of each Monday, where it changes. */
function monthLabels(now: Date | null, weeks: number): string[] {
  const months = Array.from({ length: weeks }, (_, week) => {
    if (!now) return "";
    const monday = shiftedDayKey((week - weeks + 1) * 7 - ((now.getDay() + 6) % 7), now);
    return new Date(`${monday}T12:00:00`).toLocaleDateString("fr-FR", { month: "short" });
  });
  return months.map((month, week) => (month === months[week - 1] ? "" : month));
}
