import { Stamp } from "@/components/RedPen";
import { cn } from "@/lib/cn";
import type { LanguageConfig } from "@/lib/language";
import { localDayKey, shiftedDayKey } from "@/lib/utils";

const WEEKDAYS = ["lun", "mar", "mer", "jeu", "ven", "sam", "dim"];
const MONTHS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

/**
 * One square per day, stamped when the learner studied: the attendance card a
 * Japanese or Taiwanese pupil brings home. Whole weeks, Monday first, the
 * current one last. `studied` is null in the prerender, which cannot know the
 * date either: the squares are drawn empty, at their final size.
 */
export default function StampCard({
  studied,
  language,
  weeks = 4,
  className,
}: {
  studied: Set<string> | null;
  language: LanguageConfig;
  weeks?: number;
  className?: string;
}) {
  const now = studied ? new Date() : null;
  const today = now ? localDayKey(now) : "";
  const weekday = now ? (now.getDay() + 6) % 7 : 0;
  return (
    <table className={cn("w-full table-fixed border-collapse", className)}>
      <caption className="sr-only">Jours d’étude des {weeks} dernières semaines</caption>
      <thead>
        <tr>
          {WEEKDAYS.map((day) => (
            <th key={day} scope="col" className="pb-1.5 text-xs font-normal text-soft">
              {day}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: weeks }, (_, week) => (
          <tr key={week}>
            {WEEKDAYS.map((_, i) => {
              const offset = (week - weeks + 1) * 7 + i - weekday;
              const day = now ? shiftedDayKey(offset, now) : "";
              const done = studied?.has(day);
              return (
                <td
                  key={i}
                  aria-current={day && day === today ? "date" : undefined}
                  className={cn(
                    "border border-rule p-0 text-sm text-soft tabular-nums",
                    day && day === today && "outline-2 -outline-offset-2 outline-spot"
                  )}
                >
                  <span className="grid aspect-square place-items-center">
                    {done ? (
                      <>
                        {/* Tilted by the date, so that a stamp never moves. */}
                        <Stamp char={language.marks.stamp} lang={language.contentLang} tilt={((Number(day.slice(8)) * 7) % 23) - 13} />
                        <span className="sr-only">{Number(day.slice(8))}, étudié</span>
                      </>
                    ) : (
                      day && (
                        <span className="text-center leading-tight">
                          {Number(day.slice(8))}
                          {/* Where the card begins, and where a month does. */}
                          {((week === 0 && i === 0) || day.endsWith("-01")) && (
                            <span className="block text-xs">{MONTHS[Number(day.slice(5, 7)) - 1]}</span>
                          )}
                        </span>
                      )
                    )}
                  </span>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
