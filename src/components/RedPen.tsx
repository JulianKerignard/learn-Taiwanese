import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { count } from "@/lib/french";
import type { LanguageConfig } from "@/lib/language";

/* The teacher's marks. Red appears nowhere else in the app. */

/** The seal of a finished day. `tilt` in degrees: no two stamps land straight. */
export function Stamp({
  char,
  lang,
  tilt = -8,
  size = "2.25rem",
  fresh,
  className,
}: {
  char: string;
  lang: string;
  tilt?: number;
  size?: string;
  /** Just earned: it lands. */
  fresh?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      lang={lang}
      className={cn("chinese grid place-items-center rounded-full border-2 border-pen leading-none text-pen", className)}
      style={
        {
          "--tilt": `${tilt}deg`,
          width: size,
          height: size,
          fontSize: `calc(${size} * 0.56)`,
          transform: "rotate(var(--tilt))",
          animation: fresh ? "stamp 260ms cubic-bezier(0.3, 0, 0.6, 1) backwards" : undefined,
        } as CSSProperties
      }
    >
      {char}
    </span>
  );
}

const PETALS = 8;
const at = (angle: number, radius: number) =>
  `${(60 + radius * Math.cos(angle)).toFixed(1)} ${(60 + radius * Math.sin(angle)).toFixed(1)}`;

/** A spiral, then petals around it, in one stroke each: はなまる. */
const SPIRAL = `M${Array.from({ length: 46 }, (_, i) => at(-1.2 + i * 0.31, 3 + i * 0.62)).join("L")}`;
const FLOWER = Array.from({ length: PETALS }, (_, i) => {
  const from = (i / PETALS) * 2 * Math.PI - 1.4;
  const step = (2 * Math.PI) / PETALS;
  return `${i ? "" : `M${at(from, 37)}`}C${at(from - 0.12, 60)} ${at(from + step + 0.12, 60)} ${at(from + step, i === PETALS - 1 ? 35 : 37)}`;
}).join("");

/** The mark of a faultless copy, as the country's teachers write it. */
export function TopMark({ language, className }: { language: LanguageConfig; className?: string }) {
  const { top, topMeaning } = language.marks;
  return (
    <figure className={cn("w-fit text-pen", className)}>
      {top === "hanamaru" ? (
        <svg viewBox="0 0 120 120" className="size-32" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d={SPIRAL} pathLength={1} className="drawn" />
          <path d={FLOWER} pathLength={1} className="drawn" style={{ animationDelay: "750ms" }} />
        </svg>
      ) : (
        <span
          aria-hidden="true"
          lang={language.contentLang}
          className="chinese block text-[5.5rem] leading-none"
          style={{ "--tilt": "-6deg", transform: "rotate(var(--tilt))", animation: "stamp 300ms ease-in backwards" } as CSSProperties}
        >
          {top}
        </span>
      )}
      <figcaption className="mt-3 max-w-60 text-sm text-soft">
        <span className="sr-only">Sans faute. </span>
        {capitalize(topMeaning)}.
      </figcaption>
    </figure>
  );
}

/**
 * A grade, handwritten: underlined twice when it is good, once when it will do.
 * Without a `total`, a number of points.
 */
export function ScoreMark({ value, total, lang, className }: { value: number; total?: number; lang: string; className?: string }) {
  const share = total ? value / total : Number(value > 0);
  return (
    <p className={cn("w-fit text-pen", className)} style={{ transform: "rotate(-3deg)" }}>
      <span className="sr-only">{total === undefined ? count(value, "point") : `${count(value, "bonne réponse", "bonnes réponses")} sur ${total}`}</span>
      <span aria-hidden="true" lang={lang} className="chinese block text-[4.5rem] leading-none tabular-nums">
        {value}
        <span className="text-[0.62em]">{total === undefined ? (value > 1 ? " points" : " point") : ` / ${total}`}</span>
      </span>
      <svg viewBox="0 0 200 16" preserveAspectRatio="none" className="mt-1 h-4 w-full" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
        {/* No non-scaling-stroke: it measures the dash of `.drawn` before the stretch, and cuts a long underline short. */}
        {share >= 0.5 && <path d="M4 6C60 2 130 3 196 5" pathLength={1} className="drawn" />}
        {share >= 0.8 && <path d="M14 13C70 9 130 10 184 11" pathLength={1} className="drawn" style={{ animationDelay: "350ms" }} />}
      </svg>
    </p>
  );
}

/** The verdict on one answer. Colour comes from the text around it. */
export function Tick({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-6 shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 13.5C6 15 7.500 17 9 20C11.500 13 15 8 20.500 4" />
    </svg>
  );
}

export function Cross({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-6 shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
      <path d="M5 5C9 9 14 15 19.500 19.500M19 4.500C14 9 9 14 4.500 19.500" />
    </svg>
  );
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
