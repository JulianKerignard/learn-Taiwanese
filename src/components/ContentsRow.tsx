import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import IntentLink from "@/components/IntentLink";
import Mixed from "@/components/Mixed";
import { Glyph } from "@/components/Squares";

/**
 * A line of a table of contents: a character in its square, a title, and what
 * the reader needs to choose. Goes in a `.ruled` list. The whole line is the
 * link; a locked one is not a link and says why in `note`.
 */
export default function ContentsRow({
  number,
  glyph,
  contentLang,
  title,
  native,
  note,
  aside,
  action,
  href,
  tone = "open",
  className,
  headingLevel: Heading = "h3",
}: {
  /** Its place in a sequence the learner follows in order. */
  number?: number;
  glyph: string;
  contentLang: string;
  title: string;
  /** The title in the language. */
  native?: string;
  /** One line under the title. */
  note?: ReactNode;
  /** On the right: a count, a score, a duration. */
  aside?: ReactNode;
  /** The row to pick up from: the label of a button, under the title on a phone. */
  action?: string;
  href?: string;
  tone?: "open" | "done" | "locked";
  className?: string;
  headingLevel?: "h2" | "h3" | "h4";
}) {
  const locked = tone === "locked";
  const body = (
    <>
      {number !== undefined && (
        <span className="w-6 shrink-0 text-sm text-soft tabular-nums max-md:hidden">{number}</span>
      )}
      <Glyph char={glyph} lang={contentLang} tone={tone} />
      <span className="min-w-0 flex-1">
        <Heading className={cn("text-lg leading-tight", locked ? "text-soft" : "group-hover:text-spot")}>
          {number !== undefined && <span className="md:hidden">{number}. </span>}
          <Mixed>{title}</Mixed>
        </Heading>
        {native && (
          <span className="chinese mt-0.5 block text-base leading-snug break-keep wrap-anywhere text-soft" lang={contentLang}>
            {/* A line may end after « ・ » or « ： », never inside a word. */}
            {native.replace(/[・：]/g, "$&\u200b")}
          </span>
        )}
        {note && <span className="mt-0.5 block text-sm text-soft">{note}</span>}
        {action && <span className="btn-primary mt-3 md:hidden">{action}</span>}
      </span>
      {action && <span className="btn-primary mr-3 max-md:hidden">{action}</span>}
      {aside && <span className="shrink-0 text-right text-sm text-soft tabular-nums">{aside}</span>}
    </>
  );
  const line = cn("group flex items-center gap-4 py-3.5", className);
  return href && !locked ? (
    <IntentLink href={href} className={cn(line, "hover:bg-wash")}>
      {body}
    </IntentLink>
  ) : (
    <div className={line}>{body}</div>
  );
}
