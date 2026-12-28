import Tally from "@/components/Tally";
import { cn } from "@/lib/cn";
import { count } from "@/lib/french";
import { isMastered } from "@/lib/kana";
import type { SignProgress } from "./quiz";

/** How many of these signs are in ink: "31 / 46 acquis", under as many squares filled in with `squares`. */
export default function InkCount({
  ids,
  noun,
  progress,
  squares,
  className,
}: {
  ids: string[];
  /** What the signs are called: one, several. */
  noun: [one: string, many: string];
  progress: SignProgress;
  squares?: boolean;
  className?: string;
}) {
  const mastered = ids.filter((id) => isMastered(progress[id])).length;
  return (
    <div className={cn("text-sm text-soft tabular-nums", className)}>
      {squares && <Tally value={mastered} max={ids.length} className="mb-2" />}
      {mastered > 0 ? `${mastered} / ${ids.length} acquis` : count(ids.length, ...noun)}
    </div>
  );
}
