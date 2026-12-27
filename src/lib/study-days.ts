import { getGamification, getProgress, getStudyTime, storageGet, KEYS } from "@/lib/storage";
import { localDayKey, shiftedDayKey } from "@/lib/utils";
import type { KanaDaily } from "@/types/kana";

/**
 * The local days the learner studied, from every trace an activity leaves: the
 * minutes, the points, the kana sessions, and the streak itself, which counts
 * days that left none of the others.
 */
export function readStudyDays(): Set<string> {
  const days = new Set<string>();
  for (const [day, minutes] of Object.entries(getStudyTime())) if (minutes > 0) days.add(day);
  for (const event of getGamification().xpHistory) {
    const at = new Date(event.timestamp);
    if (!Number.isNaN(at.getTime())) days.add(localDayKey(at));
  }
  const daily = storageGet<Partial<KanaDaily>>(KEYS.kanaDaily, {});
  for (const [day, session] of Object.entries(daily.days ?? {})) if (session.answers > 0) days.add(day);

  const { currentStreak, lastStudyDate } = getProgress();
  const last = lastStudyDate === shiftedDayKey(-1) ? -1 : 0;
  for (let i = 0; i < currentStreak; i++) days.add(shiftedDayKey(last - i));
  return days;
}
