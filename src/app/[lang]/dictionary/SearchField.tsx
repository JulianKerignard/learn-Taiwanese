import type { CSSProperties, RefObject } from "react";
import { cn } from "@/lib/cn";

/** What is written in squares: kana, zhuyin, characters. */
const NATIVE = /^[\u3040-\u312f\u3400-\u9fff]/;
/** The squares a phone has between the magnifier and the cross. */
const ROOM = 4;

/**
 * The search field, white on the sheet. French and transcriptions are typed on
 * a blank line; a word written in the language gets one square per sign.
 */
export default function SearchField({
  value,
  onChange,
  onClear,
  onFocus,
  placeholder,
  field,
}: {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  onFocus: () => void;
  placeholder: string;
  field: RefObject<HTMLInputElement | null>;
}) {
  // Judged on the first sign: an input method leaves a Latin letter at the end
  // of a word while it is being typed ("たb"), and the text would change size.
  const written = NATIVE.test(value) && [...value].length <= ROOM;
  return (
    <div className="px-(--gutter) py-2 md:px-0 md:py-2.5 lg:w-136">
      <form
        role="search"
        className="relative h-(--cell) rounded-md bg-white text-ink outline-white [--cell:3.25rem] has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-offset-2 md:[--cell:3.5rem]"
        onSubmit={(event) => {
          event.preventDefault();
          // The results are already there, behind the phone's keyboard.
          if (window.matchMedia("(pointer: coarse)").matches) field.current?.blur();
        }}
      >
        {written && (
          <span aria-hidden="true" className="squares absolute inset-y-0 left-(--cell) border-b-0" style={{ "--cell": "inherit" } as CSSProperties}>
            {[...value].map((_, i) => (
              <span key={i} />
            ))}
          </span>
        )}
        <label htmlFor="dictionary-search" className="absolute inset-y-0 left-0 grid w-(--cell) place-items-center text-spot">
          <span className="sr-only">Chercher un mot</span>
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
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
          onFocus={onFocus}
          placeholder={placeholder}
          className={cn(
            "absolute inset-0 size-full bg-transparent pr-(--cell) outline-none placeholder:text-soft placeholder:opacity-100",
            written
              ? "chinese pl-[calc(var(--cell)*1.11)] text-[length:calc(var(--cell)*0.78)] tracking-[calc(var(--cell)*0.22)]"
              : "pl-(--cell) text-lg font-semibold placeholder:font-normal"
          )}
        />
        {value && (
          <button
            type="button"
            onClick={onClear}
            aria-label="Effacer la recherche"
            className="absolute inset-y-0 right-0 grid w-(--cell) cursor-pointer place-items-center rounded-r-md text-spot hover:bg-wash focus-visible:outline-spot"
          >
            <svg viewBox="0 0 24 24" className="size-6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        )}
      </form>
    </div>
  );
}
