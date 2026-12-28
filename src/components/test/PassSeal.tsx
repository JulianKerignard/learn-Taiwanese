import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

/** 合格: the word on every letter that says a candidate has passed, in both countries. */
export default function PassSeal({
  lang,
  size = "3.25rem",
  fresh,
  className,
}: {
  lang: string;
  /** Of one character. */
  size?: string;
  /** Just earned: it lands. */
  fresh?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      lang={lang}
      className={cn(
        "chinese flex w-fit flex-col rounded-md border-[0.06em] border-pen px-[0.16em] py-[0.12em] leading-[1.08] text-pen",
        className
      )}
      style={
        {
          "--tilt": "-7deg",
          fontSize: size,
          transform: "rotate(var(--tilt))",
          animation: fresh ? "stamp 260ms cubic-bezier(0.3, 0, 0.6, 1) backwards" : undefined,
        } as CSSProperties
      }
    >
      <span>合</span>
      <span>格</span>
    </span>
  );
}
