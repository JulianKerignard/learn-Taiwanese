"use client";

import { usePathname } from "next/navigation";
import IntentLink from "@/components/IntentLink";
import { headTab, headTabRow } from "@/components/Tabs";
import { langHref, type LanguageSegment } from "@/lib/language";
import { locate } from "@/lib/sections";

/** Five sections run past the edge of a phone: the open one is brought into view. */
function reveal(link: HTMLAnchorElement | null) {
  const row = link?.parentElement;
  if (row) row.scrollLeft = link.offsetLeft - (row.clientWidth - link.offsetWidth) / 2;
}

/** The sections of the current family, as dividers at the foot of a PageHead. */
export default function SectionTabs({ lang }: { lang: LanguageSegment }) {
  const { family, section } = locate(lang, usePathname() ?? "");
  if (!family?.sections.length) return null;
  return (
    <nav aria-label={family.label} className={headTabRow}>
      {family.sections.map((item) => (
        <IntentLink
          key={item.key}
          ref={item === section ? reveal : undefined}
          href={langHref(lang, item.path)}
          aria-current={item === section ? "page" : undefined}
          className={headTab(item === section)}
        >
          {item.label}
        </IntentLink>
      ))}
    </nav>
  );
}
