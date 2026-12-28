import StampCard from "@/components/StampCard";
import { fullDate } from "@/lib/french";
import type { LanguageConfig } from "@/lib/language";
import { shiftedDayKey } from "@/lib/utils";
import type { UserProgress } from "@/types";

/** The days of study. Before the first one, empty squares would say nothing: the card grows to five weeks with it. */
export default function Attendance({
  days,
  progress,
  language,
  className,
}: {
  days: Set<string>;
  progress: UserProgress;
  language: LanguageConfig;
  className?: string;
}) {
  if (days.size === 0) return null;
  const weeks = 1 + [0, 1, 2, 3].filter((ago) => firstOf(days) < monday(ago)).length;
  const summary = summarize(progress, days);
  return (
    <section className={className}>
      <h2 className="mb-4 text-xl md:text-2xl">Carte de présence</h2>
      <StampCard studied={days} language={language} weeks={weeks} className="max-w-[28rem]" />
      {summary && <p className="mt-3 max-w-[28rem] text-sm text-soft">{summary}</p>}
    </section>
  );
}

const firstOf = (days: Set<string>) => [...days].sort()[0];

const monday = (weeksAgo: number) => shiftedDayKey(-weeksAgo * 7 - ((new Date().getDay() + 6) % 7));

/** Days leave traces for so long: past that, only their count is left. */
export const studyDays = ({ totalStudyDays }: UserProgress, days: Set<string>) => Math.max(days.size, totalStudyDays);

/** All the days, unless the title of the page counts them already, and the streak to beat. */
function summarize(progress: UserProgress, days: Set<string>): string {
  const { currentStreak, longestStreak } = progress;
  const all = studyDays(progress, days);
  return [
    currentStreak > 1 && `${all} jours d’étude ${all > days.size ? "en tout" : `depuis le ${fullDate(firstOf(days))}`}.`,
    longestStreak > Math.max(1, currentStreak) && `Ton record est de ${longestStreak} jours d’affilée.`,
  ]
    .filter(Boolean)
    .join(" ");
}
