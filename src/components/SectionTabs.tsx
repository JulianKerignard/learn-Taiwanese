"use client";

import { usePathname } from "next/navigation";
import IntentLink from "@/components/IntentLink";
import { headTab, headTabRow } from "@/components/Tabs";
import { langHref, type LanguageSegment } from "@/lib/language";
import { locate } from "@/lib/sections";

/** The sections of the current family, as dividers at the foot of a PageHead. */
export default function SectionTabs({ lang }: { lang: LanguageSegment }) {
  const { family, section } = locate(lang, usePathname() ?? "");
  if (!family?.sections.length) return null;
  return (
    <nav aria-label={family.label} className={headTabRow}>
      {family.sections.map((item) => (
        <IntentLink
          key={item.key}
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
