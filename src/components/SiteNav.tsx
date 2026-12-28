"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Account from "@/components/Account";
import EditionTabs from "@/components/EditionTabs";
import IntentLink from "@/components/IntentLink";
import { cn } from "@/lib/cn";
import { EDITION_COOKIE, LANGUAGES, LANGUAGE_SEGMENTS, langHref, type LanguageSegment } from "@/lib/language";
import { families, locate } from "@/lib/sections";

/**
 * The top of every page: the two editions, and on a wide screen the main
 * navigation. Each entry carries one character of the language in place of an
 * icon: after a week they are five words the learner reads without thinking.
 */
export function TopBar({ lang }: { lang: LanguageSegment }) {
  const pathname = usePathname() ?? "";
  const { contentLang, navGlyphs } = LANGUAGES[lang];
  const current = locate(lang, pathname).family;

  // The root page reopens the edition last used.
  useEffect(() => {
    document.cookie = `${EDITION_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`;
  }, [lang]);

  return (
    <header className="top-bar relative z-50 bg-white lg:sticky lg:top-0">
      <div className="mx-auto flex h-14 max-w-[calc(70rem+2*var(--gutter))] items-center gap-3 pr-(--gutter) lg:gap-6 pl-[calc(var(--gutter)-0.75rem)] md:pl-(--gutter)">
        <EditionTabs lang={lang} />
        <nav aria-label="Navigation principale" className="hidden flex-1 items-center gap-5 self-end pl-4 lg:flex">
          {families(lang).map((family) => (
            <IntentLink
              key={family.key}
              href={langHref(lang, family.path)}
              aria-current={family === current ? "page" : undefined}
              className={cn(
                "group flex min-h-11 items-center gap-1.5 text-sm font-semibold whitespace-nowrap",
                family === current ? "text-ink" : "text-soft hover:text-ink"
              )}
            >
              <span
                aria-hidden="true"
                lang={contentLang}
                className={cn(
                  "chinese grid size-7 place-items-center rounded-sm text-lg leading-none",
                  family === current ? "bg-spot text-white" : "text-ink group-hover:bg-wash"
                )}
              >
                {navGlyphs[family.key]}
              </span>
              {family.label}
            </IntentLink>
          ))}
        </nav>
        <div className="ml-auto flex min-h-11 min-w-0 items-center self-end">
          <Account lang={lang} />
        </div>
      </div>
    </header>
  );
}

/** The same navigation within reach of the thumb. */
export function TabBar({ lang }: { lang: LanguageSegment }) {
  const pathname = usePathname() ?? "";
  const { contentLang, navGlyphs } = LANGUAGES[lang];
  const current = locate(lang, pathname).family;
  return (
    <nav
      aria-label="Navigation principale"
      className="tab-bar fixed inset-x-0 bottom-0 z-40 border-t border-rule bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <div className="mx-auto grid max-w-xl grid-cols-5">
        {families(lang)
          .filter((family) => family.key !== "progress")
          .map((family) => (
            <IntentLink
              key={family.key}
              href={langHref(lang, family.path)}
              aria-current={family === current ? "page" : undefined}
              className={cn(
                "flex min-h-16 flex-col items-center justify-center gap-1 text-xs leading-none font-semibold",
                family === current ? "text-ink" : "text-soft"
              )}
            >
              <span
                aria-hidden="true"
                lang={contentLang}
                className={cn(
                  "chinese grid size-8 place-items-center rounded-sm text-[1.375rem] leading-none",
                  family === current ? "bg-spot text-white" : "text-ink"
                )}
              >
                {navGlyphs[family.key]}
              </span>
              {family.shortLabel ?? family.label}
            </IntentLink>
          ))}
      </div>
    </nav>
  );
}

/**
 * The end of each page: everything the site holds, or, above a tab bar that
 * already leads there, only what the bar leaves out.
 */
export function Contents({ lang }: { lang: LanguageSegment }) {
  const all = families(lang);
  const alone = all.filter((family) => family.sections.length === 0);
  const link = "tap-target block w-fit py-1.5 hover:text-spot hover:underline hover:underline-offset-4";
  return (
    <footer className="site-contents border-t border-rule bg-wash pb-(--bar)">
      <nav aria-label="Autres pages" className="flex flex-wrap gap-x-7 px-(--gutter) py-5 lg:hidden">
        <IntentLink href={langHref(lang, "/progress")} className={link}>
          Progression
        </IntentLink>
        <IntentLink href={langHref(lang, "/progress#reglages")} className={link}>
          Réglages
        </IntentLink>
        {LANGUAGE_SEGMENTS.filter((segment) => segment !== lang).map((segment) => (
          <IntentLink key={segment} href={langHref(segment)} className={link}>
            {LANGUAGES[segment].name}
          </IntentLink>
        ))}
      </nav>
      <nav
        aria-label="Sommaire"
        className="mx-auto hidden max-w-[calc(70rem+2*var(--gutter))] grid-cols-4 gap-x-6 gap-y-8 px-(--gutter) py-10 lg:grid"
      >
        {all
          .filter((family) => family.sections.length > 0)
          .map((family) => (
            <div key={family.key}>
              <p className="mb-1 font-bold">{family.label}</p>
              {family.sections.map((section) => (
                <IntentLink key={section.key} href={langHref(lang, section.path)} className={link}>
                  {section.label}
                </IntentLink>
              ))}
            </div>
          ))}
        <div>
          <p className="mb-1 font-bold">Ton cahier</p>
          {alone.map((family) => (
            <IntentLink key={family.key} href={langHref(lang, family.path)} className={link}>
              {family.label}
            </IntentLink>
          ))}
        </div>
        <div>
          <p className="mb-1 font-bold">Langues</p>
          {LANGUAGE_SEGMENTS.map((segment) => (
            <IntentLink key={segment} href={langHref(segment)} className={link}>
              {LANGUAGES[segment].name}
            </IntentLink>
          ))}
        </div>
      </nav>
    </footer>
  );
}
