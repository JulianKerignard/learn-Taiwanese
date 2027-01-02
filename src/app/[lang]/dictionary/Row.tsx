import Mixed from "@/components/Mixed";
import PinyinDisplay from "@/components/PinyinDisplay";
import { cn } from "@/lib/cn";
import { useDisplayMode } from "@/lib/display";
import { levelShortName, type LanguageConfig } from "@/lib/language";
import { SKIP_OFFSCREEN } from "@/lib/offscreen";
import type { DictionaryEntry } from "./search";

/** A word of the list, one press away from its entry. */
export default function Row({
  entry,
  language,
  isOpen,
  isCurrent,
  onClick,
}: {
  entry: DictionaryEntry;
  language: LanguageConfig;
  /** By a press. */
  isOpen: boolean;
  /** Its entry is the one on the right of a wide screen, pressed or not. */
  isCurrent: boolean;
  onClick: () => void;
}) {
  const mode = useDisplayMode();
  return (
    <button
      type="button"
      data-row={entry.term}
      aria-expanded={isOpen}
      onClick={onClick}
      className={cn(
        SKIP_OFFSCREEN,
        // The tint runs past the text on both sides, the rule does not.
        "flex w-full scroll-mt-36 cursor-pointer items-baseline gap-3 border-b border-rule py-2.5 text-left [--offscreen-size:4.6rem] hover:bg-wash hover:shadow-[-0.75rem_0_var(--wash),0.75rem_0_var(--wash)] md:col-start-1",
        isOpen && "max-md:border-0 max-md:bg-transparent max-md:shadow-none",
        isCurrent && "md:bg-wash md:shadow-[-0.75rem_0_var(--wash),0.75rem_0_var(--wash)]"
      )}
    >
      {/* On a phone the open entry takes the place of its row. */}
      {isOpen && (
        <span className="flex flex-1 items-center justify-end gap-1.5 text-sm font-semibold text-spot md:hidden">
          Fermer
          <svg viewBox="0 0 24 24" className="size-5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </span>
      )}
      <span className={cn("min-w-0 flex-1", isOpen && "max-md:hidden")}>
        <span className="flex flex-wrap items-baseline gap-x-3">
          <span className="chinese text-xl leading-snug" lang={language.contentLang}>
            {entry.term}
          </span>
          <PinyinDisplay romanization={entry.romanization} reading={entry.reading} mode={mode} />
        </span>
        <span className="block truncate first-letter:uppercase">
          <Mixed>{entry.french}</Mixed>
        </span>
      </span>
      {entry.level && (
        <span className={cn("shrink-0 text-sm text-soft", isOpen && "max-md:hidden")}>{levelShortName(language, entry.level)}</span>
      )}
    </button>
  );
}
