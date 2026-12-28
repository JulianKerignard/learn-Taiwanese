import type { CSSProperties, RefObject } from "react";
import { cn } from "@/lib/cn";

/** What is written in squares: kana, zhuyin, characters. */
const NATIVE = /^[\u3040-\u312f\u3400-\u9fff]/;
/** The squares a phone has left between the magnifier and the cross. */
const ROOM = 4;

/**
 * The search field is a line of the heading's own squares, left white. A word
 * written in the language takes one square per sign; French and
 * transcriptions run across them.
 *
 * Goes in a PageHead whose height is a whole number of squares, which it closes.
 */
export default function SearchField({
  value,
  onChange,
  onClear,
  placeholder,
  field,
}: {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  placeholder: string;
  field: RefObject<HTMLInputElement | null>;
}) {
  // Judged on the first sign: an input method leaves a Latin letter at the end
  // of a word while it is being typed ("たb"), and the text would change size.
  const written = NATIVE.test(value) && [...value].length <= ROOM;
  return (
    <form
      role="search"
      className="relative -mb-6 -ml-(--gutter) h-(--cell) w-[100cqw] overflow-clip bg-white text-ink md:-mb-8 md:ml-0 md:w-(--page) lg:w-[calc(var(--cell)*9)]"
      onSubmit={(event) => {
        event.preventDefault();
        // The results are already there, behind the phone's keyboard.
        if (window.matchMedia("(pointer: coarse)").matches) field.current?.blur();
      }}
    >
      <span aria-hidden="true" className="squares absolute inset-0 border-0" style={{ "--cell": "inherit" } as CSSProperties}>
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className="shrink-0" />
        ))}
      </span>
      <label htmlFor="dictionary-search" className="absolute inset-y-0 left-0 grid w-(--cell) place-items-center text-spot">
        <span className="sr-only">Chercher un mot</span>
        <svg viewBox="0 0 24 24" className="size-[44%]" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m15.500 15.500 5 5" />
        </svg>
      </label>
      <input
        ref={field}
        id="dictionary-search"
        type="text"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={cn(
          "absolute inset-0 size-full bg-transparent pr-(--cell) placeholder:text-soft placeholder:opacity-100",
          written
            ? "chinese pl-[calc(var(--cell)*1.11)] text-[length:calc(var(--cell)*0.78)] tracking-[calc(var(--cell)*0.22)]"
            : "pl-(--cell) text-[length:calc(var(--cell)*0.4)] font-semibold placeholder:font-normal"
        )}
      />
      {value && (
        <button
          type="button"
          onClick={onClear}
          aria-label="Effacer la recherche"
          className="absolute inset-y-0 right-0 grid w-(--cell) cursor-pointer place-items-center text-spot hover:bg-wash"
        >
          <svg viewBox="0 0 24 24" className="size-[44%]" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>
      )}
    </form>
  );
}
