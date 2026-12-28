import { Fragment, type CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { toneName } from "./tones";

/* Tones drawn on the five levels of the textbooks, 5 the top of the voice and 1
   the bottom. One level is ten units, with half a level above and under. */

const STEP = 10;
const HEIGHT = 5 * STEP;
const y = (level: number) => (5.5 - level) * STEP;

const STROKES = ["stroke-tone-neutral", "stroke-tone-1", "stroke-tone-2", "stroke-tone-3", "stroke-tone-4"];

/** Before another third tone, a third tone is said as a second. */
const rises = (tones: number[], i: number) => tones[i] === 3 && tones[i + 1] === 3;

/** Where a neutral syllable falls: it takes its height from the tone before it. */
const NEUTRAL_AFTER: Record<number, number> = { 1: 2, 2: 3, 3: 4, 4: 1 };

/** The stroke of one tone in a column `w` wide. `low`: a third tone with a syllable after it does not come back up. */
function contour(tone: number, w: number, low: boolean): string {
  const at = (x: number, level: number) => `${(w * (0.14 + 0.72 * x)).toFixed(1)} ${y(level).toFixed(1)}`;
  switch (tone) {
    case 1:
      return `M${at(0, 5)}L${at(1, 5)}`;
    case 2:
      return `M${at(0, 3)}C${at(0.35, 3.05)} ${at(0.7, 3.7)} ${at(1, 5)}`;
    case 3:
      return low
        ? `M${at(0, 2.1)}C${at(0.25, 1.2)} ${at(0.5, 0.95)} ${at(1, 1.15)}`
        : `M${at(0, 2.2)}C${at(0.12, 1.3)} ${at(0.28, 1)} ${at(0.42, 1)}C${at(0.66, 1)} ${at(0.86, 2.4)} ${at(1, 4)}`;
    case 4:
      return `M${at(0, 5)}C${at(0.35, 4.5)} ${at(0.72, 2.9)} ${at(1, 1)}`;
    default:
      return "";
  }
}

const SHAPES = ["", "haut et plat", "montant", "descendant puis montant", "tombant"];
const HEIGHTS = ["", "tout en bas", "en bas", "à mi-hauteur", "en haut"];

/** What is drawn, in words: "3e ton resté en bas, puis ton neutre en haut". */
function describe(tones: number[], written?: boolean): string {
  return tones
    .map((tone, i) => {
      if (tone === 0) return `${toneName(0)} ${HEIGHTS[i ? NEUTRAL_AFTER[tones[i - 1]] : 3]}`;
      if (tone !== 3 || written || i === tones.length - 1) return `${toneName(tone)} ${SHAPES[tone]}`;
      return rises(tones, i) ? "3e ton dit comme un 2e, montant" : "3e ton resté en bas";
    })
    .join(", puis ");
}

/**
 * The melody of a word, one column per syllable. Two third tones are drawn as
 * they are said, the first one rising, over the dotted trace of what is written.
 */
export default function ToneStaff({
  tones,
  across = 4,
  weight = 2,
  lines,
  written,
  plain,
  blank,
  fresh,
  className,
}: {
  tones: number[];
  /** Width of a syllable, in levels. */
  across?: number;
  /** Thickness of the strokes, ten to a level. */
  weight?: number;
  /** The five lines: for a drawing large enough to be read against them. */
  lines?: boolean;
  /** Each tone as in the dictionary, whatever its neighbours do to it. */
  written?: boolean;
  /** In the colour of the text around it. */
  plain?: boolean;
  /** The lines alone, as long as the word. */
  blank?: boolean;
  /** The strokes draw themselves, one syllable after the other. */
  fresh?: boolean;
  className?: string;
}) {
  const w = across * STEP;
  return (
    <svg
      viewBox={`0 0 ${w * tones.length} ${HEIGHT}`}
      className={cn("block w-full", className)}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label={blank ? "mélodie à trouver" : describe(tones, written)}
    >
      {lines && <StaffLines width={w * tones.length} column={w} />}
      {!blank && tones.map((tone, i) => {
        const said = !written && rises(tones, i) ? 2 : tone;
        const stroke = plain ? "stroke-current" : STROKES[said];
        return (
          <g key={i} transform={`translate(${i * w} 0)`} strokeWidth={weight} className={stroke}>
            {tone === 0 ? (
              <path d={`M${w / 2 - (i ? w * 0.2 : 0)} ${y(i ? NEUTRAL_AFTER[tones[i - 1]] : 3)}h.01`} strokeWidth={weight * 2} />
            ) : (
              <Fragment>
                {said !== tone && (
                  <path
                    d={contour(tone, w, false)}
                    strokeWidth={weight * 0.45}
                    strokeDasharray={`0.01 ${weight * 1.1}`}
                    className={plain ? undefined : STROKES[tone]}
                  />
                )}
                <path
                  d={contour(said, w, !written && i < tones.length - 1)}
                  pathLength={1}
                  className={cn(fresh && "drawn [animation-duration:400ms] [stroke-dasharray:1_2]! motion-safe:[animation-delay:var(--at)]")}
                  style={fresh ? ({ "--at": `${i * 400}ms` } as CSSProperties) : undefined}
                />
              </Fragment>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** Squares one level wide. The two outer edges are left to the frame around the drawing. */
function StaffLines({ width, column }: { width: number; column: number }) {
  const across = [1, 2, 3, 4, 5].map((level) => `M0 ${y(level)}H${width}`).join("");
  const down = Array.from({ length: Math.ceil(width / STEP) - 1 }, (_, i) => (i + 1) * STEP);
  return (
    <g className="stroke-rule" strokeLinecap="butt">
      <path d={across + down.filter((x) => x % column === 0).map((x) => `M${x} 0V${HEIGHT}`).join("")} vectorEffect="non-scaling-stroke" />
      <path
        d={down.filter((x) => x % column !== 0).map((x) => `M${x} 0V${HEIGHT}`).join("")}
        strokeDasharray="3 4"
        vectorEffect="non-scaling-stroke"
      />
    </g>
  );
}
