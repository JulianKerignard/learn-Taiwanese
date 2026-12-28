import Mixed from "@/components/Mixed";
import { cn } from "@/lib/cn";
import type { FunFactCategoryView, FunFactView } from "./FunFactsContent";

/** The almanac's table of contents. One heading is open at a time, and the next anecdote is taken from it. */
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
    <section>
      <h2 className="mb-4 text-xl">Par rubrique</h2>
      <ul className="ruled">
        {categories.map(({ key, label }) => {
          const open = key === category;
          return (
            <li key={key}>
              <button
                type="button"
                aria-expanded={open}
                onClick={() => onCategory(open ? null : key)}
                className={cn(
                  "flex min-h-12 w-full cursor-pointer items-center justify-between gap-4 text-left transition-colors hover:text-spot",
                  open && "font-semibold"
                )}
              >
                {label}
                <svg
                  viewBox="0 0 24 24"
                  className={cn("size-5 shrink-0 text-spot", open && "rotate-180")}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
              {open && (
                <ul className="pb-3 text-sm">
                  {facts
                    .filter((fact) => fact.category === key)
                    .map(({ id, title }) => (
                      <li key={id}>
                        <button
                          type="button"
                          aria-current={id === current || undefined}
                          onClick={() => onOpen(id)}
                          className="min-h-11 w-full cursor-pointer py-2 text-left leading-snug text-soft transition-colors hover:text-ink aria-current:font-semibold aria-current:text-ink"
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
    </section>
  );
}
