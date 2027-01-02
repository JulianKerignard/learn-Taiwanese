import { levelName, type LanguageConfig } from "@/lib/language";
import { ordersOf, type Order, type Place } from "./search";

// What the list holds, and in which order, as one sentence: "Tous les niveaux, partout, par ordre de pinyin".

interface Picked<T> {
  value: T;
  onChange: (value: T) => void;
}

/** `levels`: their numbers, in table order. */
export function LevelPick({ language, levels, value, onChange }: Picked<number | null> & { language: LanguageConfig; levels: number[] }) {
  return (
    <Pick
      label="Niveau"
      value={String(value ?? "")}
      onChange={(level) => onChange(level ? Number(level) : null)}
      options={[
        { value: "", label: "Tous les niveaux" },
        ...levels.map((level) => ({ value: String(level), label: `Niveau ${levelName(language, level)}` })),
      ]}
    />
  );
}

const PLACES: { value: Place; label: string }[] = [
  { value: "all", label: "partout" },
  { value: "course", label: "dans le parcours" },
  { value: "lesson", label: "dans les thèmes" },
  { value: "reading", label: "dans les lectures" },
];

export const PlacePick = (picked: Picked<Place>) => <Pick label="Provenance" {...picked} options={PLACES} />;

export function OrderPick({ language, ...picked }: Picked<Order> & { language: LanguageConfig }) {
  const labels: Record<Order, string> = {
    reading: language.copy.readingSecondary,
    romanization: language.copy.readingPrimary,
    strokes: "nombre de traits",
    level: "niveau",
  };
  return <Pick label="Ordre" {...picked} options={ordersOf(language).map((order) => ({ value: order, label: labels[order] }))} />;
}

/** A word of the sentence that can be changed: the browser's own list, under the text and its arrow. */
function Pick<T extends string>({
  label,
  value,
  onChange,
  options,
}: Picked<T> & {
  label: string;
  options: { value: T; label: string }[];
}) {
  return (
    <span className="relative inline-flex items-center gap-1 rounded-sm font-semibold whitespace-nowrap text-spot hover:text-spot-ink has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-spot">
      <span aria-hidden="true">{options.find((option) => option.value === value)?.label}</span>
      <svg viewBox="4 7 16 10" className="mt-0.5 h-1.5" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m6 9 6 6 6-6" />
      </svg>
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
        className="absolute -inset-x-1 -inset-y-2.5 cursor-pointer text-base text-ink opacity-0"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </span>
  );
}
