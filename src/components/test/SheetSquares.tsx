import { cn } from "@/lib/cn";

/**
 * A section of the answer sheet, small and only to look at: blank before the
 * test, handed back after it with the wrong answers struck out.
 */
export default function SheetSquares({
  first,
  squares,
}: {
  /** Number of the first question. */
  first: number;
  squares: ("blank" | "filled" | "struck")[];
}) {
  const columns = Math.ceil(squares.length / (squares.length > 26 ? 3 : 2));
  return (
    <div aria-hidden="true" className="[container-type:inline-size]">
      <div
        className="grid w-fit border-t border-l border-rule"
        style={{ gridTemplateColumns: `repeat(${columns}, min(1.75rem, (100cqw - 1px) / ${columns}))` }}
      >
        {squares.map((square, i) => (
          <span
            key={i}
            className={cn(
              "relative grid aspect-square place-items-center border-r border-b border-rule text-xs tabular-nums",
              square === "filled" && "bg-spot text-white",
              square === "blank" && "text-soft"
            )}
          >
            {first + i}
            {square === "struck" && (
              <svg viewBox="0 0 28 28" className="absolute inset-0 stroke-pen" strokeWidth="2.4" strokeLinecap="round">
                <path d="M4 24 24 4" />
              </svg>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}
