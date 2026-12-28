"use client";

import { useId, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/** One of a few settings, each with the round mark of a choice that rules out the others. */
export default function Pick<T extends string | number>({
  legend,
  hideLegend,
  options,
  value,
  onChange,
  className,
}: {
  legend: string;
  /** Said to screen readers only: a heading already asks the question. */
  hideLegend?: boolean;
  options: { id: T; label: ReactNode; note?: ReactNode; disabled?: boolean }[];
  value: T;
  onChange: (id: T) => void;
  /** Lays the options out: a grid by default, one under the other. */
  className?: string;
}) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className={hideLegend ? "sr-only" : "mb-2 font-semibold"}>{legend}</legend>
      <div className={cn("grid gap-2.5", className)}>
        {options.map(({ id, label, note, disabled }) => (
          <label
            key={id}
            className={cn(
              "@container relative flex min-h-12 items-center rounded-md border-[1.5px] border-soft/50 px-3.5 py-2 leading-snug font-semibold transition-colors",
              "has-checked:border-spot has-checked:bg-wash has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-spot",
              disabled ? "opacity-40" : "cursor-pointer hover:border-spot"
            )}
          >
            <input
              type="radio"
              name={name}
              checked={id === value}
              disabled={disabled}
              onChange={() => onChange(id)}
              className="peer sr-only"
            />
            {/* Left out where the label needs the room. */}
            <span aria-hidden="true" className="mr-3 hidden size-4.5 shrink-0 rounded-full border-[1.5px] border-soft peer-checked:border-[5.5px] peer-checked:border-spot @min-[8rem]:block" />
            <span className="min-w-0">
              {label}
              {note !== undefined && <span className="block text-sm font-normal text-soft">{note}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
