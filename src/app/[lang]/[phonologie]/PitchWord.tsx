import { useContentLang } from "@/components/ContentLanguage";
import { cn } from "@/lib/cn";
import { splitMora } from "@/lib/japanese";
import { kanaToRomaji } from "@/lib/kana";
import { melody, type Accent } from "./accent";

/* The notation of the Japanese accent dictionaries: a line over the morae that
   are said high, falling where the voice does. A square is ten units wide. */

const HEIGHT = 6;
const HIGH = 2.2;
const LOW = 5.6;

/** `followed`: something is said after the word, and the voice goes on to it. */
function voice(morae: number, downstep: number, followed: boolean): string {
  const from = downstep === 1 ? 1 : 11;
  if (downstep && (downstep < morae || followed)) {
    const x = downstep * 10;
    return `M${from} ${HIGH}H${x - 1}Q${x} ${HIGH} ${x} ${HIGH + 1}V${LOW}`;
  }
  return `M${from} ${HIGH}H${(morae + (followed ? 1 : 0)) * 10 - 1}`;
}

/** A word in its squares, one per mora, under the line of the voice. */
export default function PitchWord({
  reading,
  downstep,
  after,
  blank,
  plain,
  ruled,
  fresh,
  className,
}: Accent & {
  /** The particle that follows, in its own square; "" keeps the square, empty. */
  after?: string;
  /** Without the line, which keeps its place. */
  blank?: boolean;
  /** No squares, and the colour of the text around it. */
  plain?: boolean;
  /** One row of a sheet: the squares go up to the row above. */
  ruled?: boolean;
  /** The line draws itself. */
  fresh?: boolean;
  /** Sets --cell, the side of a square. */
  className?: string;
}) {
  const lang = useContentLang();
  const morae = splitMora(reading);
  const squares = morae.length + (after === undefined ? 0 : 1);
  return (
    <span
      role="img"
      aria-label={`${kanaToRomaji(reading)} : ${blank ? "mélodie à trouver" : melody({ reading, downstep }, !!after)}`}
      className={cn("inline-flex shrink-0 flex-col", className)}
    >
      <span className={cn("relative block", ruled && "border-t border-r border-rule")}>
        {ruled && (
          <span className="absolute inset-0 flex">
            {Array.from({ length: squares }, (_, i) => (
              <span key={i} className={cn("w-(--cell) border-l border-rule", i === morae.length && "bg-wash")} />
            ))}
          </span>
        )}
        <svg
          viewBox={`0 0 ${squares * 10} ${HEIGHT}`}
          style={{ width: `calc(var(--cell) * ${squares})` }}
          className={cn("relative block", plain ? "stroke-current" : "stroke-spot")}
          fill="none"
          strokeWidth={0.7}
          strokeLinecap="round"
        >
          {!blank && (
            <path d={voice(morae.length, downstep, !!after)} pathLength={1} className={cn(fresh && "drawn [stroke-dasharray:1_2]!")} />
          )}
        </svg>
      </span>
      <span lang={lang} className={cn("squares [--cell:inherit]", plain && "squares-bare")}>
        {morae.map((mora, i) => (
          <span key={i} className={cn([...mora].length > 1 && "text-[length:calc(var(--cell)*0.48)]!")}>
            {mora}
          </span>
        ))}
        {after !== undefined && <span className="bg-wash text-soft">{after}</span>}
      </span>
    </span>
  );
}
