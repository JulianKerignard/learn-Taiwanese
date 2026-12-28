import Mixed from "@/components/Mixed";
import { cn } from "@/lib/cn";
import type { FunFactCategoryView, FunFactView } from "./FunFactsContent";

/** The almanac's table of contents. One heading is open at a time, and the next anecdote is drawn from it. */
export default function FactIndex({
  facts,
  categories,
  category,
  current,
  onCategory,
  onOpen,
}: {
  facts: readonly FunFactView[];
  categories: readonly FunFactCategoryView[];
  category: string | null;
  /** The anecdote on the page. */
  current?: string;
  onCategory: (key: string | null) => void;
  onOpen: (id: string) => void;
}) {
  return (
    <ul className="ruled" aria-label="Rubriques">
      {categories.map(({ key, label }) => {
        const inside = facts.filter((fact) => fact.category === key);
        const open = key === category;
        return (
          <li key={key}>
            <button
              type="button"
              aria-expanded={open}
              onClick={() => onCategory(open ? null : key)}
              className={cn(
                "flex min-h-11 w-full cursor-pointer items-center justify-between gap-4 text-left transition-colors hover:text-spot",
                open && "font-semibold text-spot"
              )}
            >
              {label}
              <span className="text-sm font-normal text-soft tabular-nums">{inside.length}</span>
            </button>
            {open && (
              <ul className="pb-3 text-sm">
                {inside.map(({ id, title }) => (
                  <li key={id}>
                    <button
                      type="button"
                      aria-current={id === current || undefined}
                      onClick={() => onOpen(id)}
                      className="w-full cursor-pointer py-2 pl-4 text-left leading-snug text-soft transition-colors hover:text-ink aria-current:font-semibold aria-current:text-ink"
                    >
                      <Mixed>{title}</Mixed>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
}
