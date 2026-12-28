import { cn } from "@/lib/cn";
import { parseLessonText, type PatternPiece } from "@/lib/lesson-text";
import Mixed from "./Mixed";

/** A line of the corpus: **bold** is its only mark-up, and the language learned takes its own hand. */
export function Inline({ children }: { children: string }) {
  return children.split(/\*\*(.+?)\*\*/).map((part, i) =>
    i % 2 ? (
      <strong key={i}>
        <Mixed>{part}</Mixed>
      </strong>
    ) : (
      <Mixed key={i}>{part}</Mixed>
    )
  );
}

/** Characters among French words: a little larger, without pushing the lines apart. */
export const PROSE = "[&_.chinese]:text-[1.12em] [&_.chinese]:leading-none";

/** The prose of a lesson. */
export default function RichText({ children, patterns, className }: { children: string; patterns?: boolean; className?: string }) {
  return (
    <div className={cn("flex max-w-[62ch] flex-col gap-3", PROSE, className)}>
      {parseLessonText(children, { patterns }).map((block, i) => {
        switch (block.kind) {
          case "text":
            return (
              <p key={i}>
                <Inline>{block.text}</Inline>
              </p>
            );
          case "pattern":
            return <Pattern key={i} pieces={block.pieces} />;
          case "list":
            return (
              <ul key={i} className="flex flex-col gap-1.5">
                {block.items.map((item, j) => (
                  <li key={j} className="flex gap-3">
                    <span aria-hidden={!item.number} className={item.number ? "w-5 shrink-0 text-soft tabular-nums" : "mt-[0.6em] size-1.5 shrink-0 bg-spot"}>
                      {item.number && `${item.number}.`}
                    </span>
                    <span className="min-w-0">
                      <Inline>{item.text}</Inline>
                    </span>
                  </li>
                ))}
              </ul>
            );
        }
      })}
    </div>
  );
}

/** A sentence pattern, set large: the words to write as they are, and a line to fill in for each role. */
function Pattern({ pieces }: { pieces: PatternPiece[] }) {
  return (
    <p className="flex flex-wrap items-start gap-x-3 gap-y-3 py-1.5">
      {pieces.map((piece, i) => (
        <span key={i} className="flex gap-3">
          {piece.join && <span className="flex h-10 items-center text-lg text-soft">{piece.join}</span>}
          <span className="grid justify-items-center">
            <span
              className={cn(
                "flex h-10 items-center",
                piece.native ? "[&_.chinese]:text-3xl text-xl text-spot" : "border-b-[1.5px] border-ink px-1 text-lg font-semibold lowercase"
              )}
            >
              <Mixed>{piece.text}</Mixed>
            </span>
            {piece.gloss && (
              <span className="mt-1 text-sm text-soft">
                <Mixed>{piece.gloss}</Mixed>
              </span>
            )}
          </span>
        </span>
      ))}
    </p>
  );
}
