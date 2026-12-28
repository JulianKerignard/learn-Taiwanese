import type { ReactNode } from "react";
import IntentLink from "@/components/IntentLink";
import Mixed from "@/components/Mixed";
import { cn } from "@/lib/cn";

/** A line of the report: the subject on the left, what has been done of it on the right. In a `.ruled` list. */
export default function ReportLine({
  title,
  note,
  href,
  children,
}: {
  title: string;
  note?: ReactNode;
  href?: string;
  children?: ReactNode;
}) {
  const line = "group grid items-center gap-x-12 gap-y-3 py-4 md:grid-cols-[17rem_1fr]";
  const body = (
    <>
      <div>
        <h3 className={cn("text-lg leading-tight", href && "group-hover:text-spot")}>
          <Mixed>{title}</Mixed>
        </h3>
        {note && <p className="mt-0.5 text-sm text-soft">{note}</p>}
      </div>
      {children && <div className="min-w-0">{children}</div>}
    </>
  );
  return href ? (
    <IntentLink href={href} className={cn(line, "hover:bg-wash")}>
      {body}
    </IntentLink>
  ) : (
    <div className={line}>{body}</div>
  );
}
