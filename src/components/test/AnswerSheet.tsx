import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import type { MockTest } from "@/types/test";
import { sectionName } from "./print";

/**
 * One numbered square per question, section by section, filled in once it has an
 * answer. `head` is the strip over the question, two rows deep; `page` is the
 * sheet by itself, with squares for a thumb.
 */
export default function AnswerSheet({
  test,
  answers,
  current,
  onGo,
  variant,
}: {
  test: MockTest;
  answers: Map<string, string>;
  /** Index of the question on screen. */
  current: number;
  onGo: (index: number) => void;
  variant: "head" | "page";
}) {
  const head = variant === "head";
  // The strip comes before the question, which is the page's first heading after the title.
  const Name = head ? "p" : "h3";
  const columns = test.sections.map((section) => (head ? Math.ceil(section.exercises.length / 2) : 7));
  const width = columns.reduce((sum, count) => sum + count, 0);
  const starts = test.sections.map((_, i) => test.sections.slice(0, i).reduce((sum, s) => sum + s.exercises.length, 0));

  return (
    <nav aria-label="Feuille de réponses" className={cn(head && "[container-type:inline-size]")}>
      <div
        className={head ? "flex gap-8" : "grid gap-x-12 gap-y-8 md:grid-cols-2 lg:grid-cols-3"}
        style={
          { "--cell": head ? `min(1.75rem, (100cqw - ${test.sections.length - 1} * 2rem) / ${width})` : "auto" } as CSSProperties
        }
      >
        {test.sections.map((section, s) => (
          <section key={section.id}>
            <Name
              className={cn(
                "mb-1.5 [font-stretch:100%]",
                head ? "text-sm" : "text-base",
                head && (current >= starts[s] && current < starts[s] + section.exercises.length ? "font-bold" : "text-white/85")
              )}
            >
              {sectionName(section)}
            </Name>
            <ul
              className={cn("grid border-t border-l", head ? "w-fit border-white/45" : "max-w-96 border-rule")}
              style={{ gridTemplateColumns: `repeat(${columns[s]}, ${head ? "var(--cell)" : "1fr"})` }}
            >
              {section.exercises.map((exercise, i) => {
                const index = starts[s] + i;
                const answered = answers.has(exercise.id);
                return (
                  <li
                    key={exercise.id}
                    className={cn("aspect-square border-r border-b", head ? "border-white/45" : "border-rule")}
                  >
                    <button
                      type="button"
                      onClick={() => onGo(index)}
                      aria-label={`Question ${index + 1}, ${answered ? "répondue" : "sans réponse"}`}
                      aria-current={index === current ? "step" : undefined}
                      className={cn(
                        "grid size-full cursor-pointer place-items-center tabular-nums transition-colors",
                        head ? "text-xs" : "text-base",
                        answered
                          ? head
                            ? "bg-white text-spot-ink hover:bg-white/85"
                            : "bg-spot text-white hover:bg-spot-ink"
                          : head
                            ? "hover:bg-white/20"
                            : "hover:bg-wash",
                        index === current && cn("relative z-10 font-bold outline-3", head ? "outline-white" : "outline-ink")
                      )}
                    >
                      {index + 1}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </nav>
  );
}
