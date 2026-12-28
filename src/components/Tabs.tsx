"use client";

import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/** A divider sticking out of the sheet: the open one is the page itself. */
export const headTab = (active: boolean) =>
  cn(
    "flex min-h-11 shrink-0 items-center gap-1.5 rounded-t-md px-2.5 text-sm font-semibold whitespace-nowrap transition-colors min-[400px]:px-3 md:px-5 md:text-base",
    active ? "bg-white text-ink" : "text-white hover:bg-white/15"
  );

export const headTabRow = "sheet-in no-scrollbar flex overflow-x-auto px-[calc(var(--gutter)-0.5rem)] md:px-0";

const pageTab = (active: boolean) =>
  cn(
    "-mb-px flex min-h-12 shrink-0 items-center gap-1.5 border-b-3 px-1 text-base font-semibold whitespace-nowrap transition-colors",
    active ? "border-spot text-ink" : "border-transparent text-soft hover:text-ink"
  );

/**
 * Views of one page. `head` sits at the foot of a PageHead (its `tabs`), `page`
 * is a ruled row inside the page. Panels take id={`panel-${id}`}.
 */
export default function Tabs<T extends string>({
  items,
  value,
  onChange,
  label,
  variant = "page",
  className,
}: {
  items: { id: T; label: ReactNode }[];
  value: T;
  onChange: (id: T) => void;
  /** What the tabs choose between, for screen readers. */
  label: string;
  variant?: "head" | "page";
  className?: string;
}) {
  const row = useRef<HTMLDivElement>(null);

  function onKeyDown(event: React.KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const at = items.findIndex((item) => item.id === value);
    const next = (at + step + items.length) % items.length;
    onChange(items[next].id);
    row.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
  }

  return (
    <div
      ref={row}
      role="tablist"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={cn(
        variant === "head" ? headTabRow : "no-scrollbar flex gap-5 overflow-x-auto border-b border-rule md:gap-7",
        className
      )}
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`tab-${item.id}`}
            aria-selected={active}
            aria-controls={`panel-${item.id}`}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(item.id)}
            className={cn("cursor-pointer", variant === "head" ? headTab(active) : pageTab(active))}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
