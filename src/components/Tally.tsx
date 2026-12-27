import { cn } from "@/lib/cn";

/** Past this many, squares can no longer be counted at a glance. */
const COUNTABLE = 60;

/**
 * Progress as squares filled in, one per thing to do: five units out of twenty
 * are five squares out of twenty. A longer count becomes a plain gauge.
 */
export default function Tally({
  value,
  max,
  label,
  className,
}: {
  value: number;
  max: number;
  /** "5 unités sur 20", read aloud. Leave it out where the same figures are printed beside the squares. */
  label?: string;
  className?: string;
}) {
  const named = label ? ({ role: "img", "aria-label": label } as const) : ({ "aria-hidden": true } as const);
  if (max > COUNTABLE) {
    return (
      <span {...named} className={cn("block h-2.5 w-full border border-rule", className)}>
        <span className="block h-full bg-spot" style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
      </span>
    );
  }
  return (
    <span {...named} className={cn("flex flex-wrap gap-[3px]", className)}>
      {Array.from({ length: max }, (_, i) => (
        <span key={i} className={cn("size-2.5 border", i < value ? "border-spot bg-spot" : "border-rule")} />
      ))}
    </span>
  );
}
