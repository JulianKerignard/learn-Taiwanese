import { Speaker } from "@/components/AudioButton";
import { cn } from "@/lib/cn";

/**
 * What the reader needs at hand all along the text, at the foot of the screen
 * for as long as the paper is on it: the voice, the readings, and the step from
 * one sentence to the next once one is open.
 */
export default function ReadingBar({
  sentence,
  total,
  explaining,
  playing,
  failed,
  readings,
  showReadings,
  onListen,
  onReadings,
  onStep,
  onClose,
}: {
  /** The sentence being heard or explained. */
  sentence: number | null;
  total: number;
  /** A note is open: the reader goes from sentence to sentence. */
  explaining: boolean;
  playing: boolean;
  failed: boolean;
  /** What stands around the characters: "pinyin", "zhuyin". */
  readings: string;
  showReadings: boolean;
  onListen: () => void;
  onReadings: () => void;
  onStep: (by: 1 | -1) => void;
  onClose: () => void;
}) {
  return (
    <div data-reading-bar="" className="sticky bottom-(--bar) z-20 mt-5 border-t border-rule bg-white py-2.5 max-md:-mx-(--gutter) max-md:px-(--gutter) md:-mr-px">
      {failed && (
        <p role="alert" className="pb-2.5 text-sm font-semibold">
          Son indisponible. Vérifie ta connexion, puis réessaie.
        </p>
      )}
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label={explaining && !playing ? "Écouter la phrase" : undefined}
          onClick={onListen}
          className="btn-primary px-3.5 whitespace-nowrap"
        >
          {playing ? (
            <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
              <path d="M6 6h12v12H6z" fill="currentColor" />
            </svg>
          ) : (
            <Speaker className="size-6" />
          )}
          {playing ? "Arrêter" : explaining ? "La phrase" : <span>Écouter<span className="max-md:sr-only"> le texte</span></span>}
        </button>
        <button
          type="button"
          aria-pressed={showReadings}
          onClick={onReadings}
          // An open sentence already shows its own.
          className={cn("btn-secondary px-4", explaining && "max-lg:hidden")}
        >
          {/* On and off as in the book: a square filled in, or not. */}
          <span className={cn("size-3.5 border-[1.5px] border-spot", showReadings && "bg-spot")} />
          <span className="first-letter:uppercase">{readings}</span>
        </button>
        {sentence !== null && (
          <p className="ml-auto text-sm whitespace-nowrap text-soft tabular-nums max-[359px]:sr-only">
            <span className="sr-only">Phrase </span>
            {sentence + 1} / {total}
          </p>
        )}
        {explaining && (
          <div className="-mr-2.5 flex max-[359px]:ml-auto">
            <Arrow label="Phrase précédente" path="M14.5 5 8 12l6.500 7" disabled={sentence === 0} onClick={() => onStep(-1)} />
            <Arrow label="Phrase suivante" path="m9.500 5 6.500 7-6.500 7" disabled={sentence === total - 1} onClick={() => onStep(1)} />
            <Arrow label="Refermer la note" path="m6 6 12 12M18 6 6 18" onClick={onClose} />
          </div>
        )}
      </div>
    </div>
  );
}

function Arrow({ label, path, disabled, onClick }: { label: string; path: string; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-md text-spot hover:bg-wash disabled:cursor-default disabled:text-rule"
    >
      <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={path} />
      </svg>
    </button>
  );
}
