"use client";

import { usePathname } from "next/navigation";
import { LANGUAGES, LANGUAGE_SEGMENTS, langHref, type LanguageSegment } from "@/lib/language";
import { cn } from "@/lib/cn";
import IntentLink from "@/components/IntentLink";

/** Routes whose remaining segments name a corpus entry, not a shared view. */
const CORPUS_ROUTES = new Set(["path", "lessons", "tests", "revision"]);

/**
 * The same page in the other edition: only the first segment changes. The two
 * corpora do not cover the same units or lessons, so a route without a
 * counterpart (a unit, a lesson, a test, a course one edition does not have)
 * leads to its section or to the edition's home rather than to a dead URL.
 */
export function swapSegment(pathname: string | null, target: LanguageSegment): string {
  const segments = (pathname ?? "").split("/").filter(Boolean);
  const [first, ...rest] = segments;
  if (!(LANGUAGE_SEGMENTS as readonly string[]).includes(first)) return langHref(target);

  // The phonology page differs in kind between the editions — tone pairs here,
  // pitch accent there — so it maps to the other edition's own slug.
  const phonologySlugs = LANGUAGE_SEGMENTS.map((s) => LANGUAGES[s].phonology.slug);
  if (rest.length === 1 && phonologySlugs.includes(rest[0])) {
    return langHref(target, `/${LANGUAGES[target].phonology.slug}`);
  }

  // The reading course exists only in editions that set one (kana for
  // Japanese): an edition without it goes to its home, not to a 404.
  const readingSlugs = LANGUAGE_SEGMENTS.map((s) => LANGUAGES[s].readingCourse?.slug).filter(Boolean);
  if (readingSlugs.includes(rest[0])) {
    const own = LANGUAGES[target].readingCourse?.slug;
    return own ? langHref(target, `/${own}`) : langHref(target);
  }

  // Same for the kanji course: an edition without one goes to its home.
  const kanjiSlugs = LANGUAGE_SEGMENTS.map((s) => LANGUAGES[s].kanjiCourse?.slug).filter(Boolean);
  if (kanjiSlugs.includes(rest[0])) {
    const own = LANGUAGES[target].kanjiCourse?.slug;
    return own ? langHref(target, `/${own}`) : langHref(target);
  }

  // A unit id, a lesson slug or a test id belongs to one corpus: keep the
  // section, drop the entry.
  if (rest.length > 1 && CORPUS_ROUTES.has(rest[0])) return langHref(target, `/${rest[0]}`);

  return langHref(target, rest.length ? `/${rest.join("/")}` : "/");
}

/**
 * The two languages, named, on every page: index tabs, each in the colour of
 * its book. The open one leads home, the other to the same page over there.
 */
export default function EditionTabs({ lang }: { lang: LanguageSegment }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Langue à apprendre" className="flex shrink-0 items-end gap-1 self-end">
      {LANGUAGE_SEGMENTS.map((segment) => {
        const edition = LANGUAGES[segment];
        const active = segment === lang;
        return (
          <IntentLink
            key={segment}
            href={active ? langHref(segment) : swapSegment(pathname, segment)}
            data-edition={edition.code}
            aria-current={active ? "true" : undefined}
            className={cn(
              "flex min-h-11 items-center gap-1.5 rounded-t-md px-3 text-sm font-semibold transition-colors max-[359px]:gap-1 max-[359px]:px-2",
              active ? "bg-spot text-white" : "text-soft hover:bg-wash hover:text-spot-ink"
            )}
          >
            <span aria-hidden="true" className="chinese text-xl leading-none">
              {edition.glyph}
            </span>
            <span>
              {!active && <span className="sr-only">Passer au </span>}
              {edition.shortName}
              {active && <span className="sr-only">, accueil</span>}
            </span>
          </IntentLink>
        );
      })}
    </nav>
  );
}
