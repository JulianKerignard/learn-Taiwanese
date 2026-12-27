import { LANGUAGES, LANGUAGE_SEGMENTS, langHref, type FamilyKey, type LanguageSegment, type SignKey } from "@/lib/language";

/**
 * The site's table of contents: five entries on the phone's tab bar, each with
 * its sections as tabs under the heading. It used to be one row of twelve links,
 * folded behind a menu button on the device most learners use.
 */
export interface Section {
  key: SignKey;
  path: string;
  label: string;
}

export interface Family {
  key: FamilyKey;
  label: string;
  /** On the tab bar, where five labels share 360px. */
  shortLabel?: string;
  /** Empty for a page that stands alone. */
  sections: Section[];
  path: string;
}

function build(lang: LanguageSegment): Family[] {
  const { readingCourse, kanjiCourse, phonology } = LANGUAGES[lang];
  const learn: Section[] = [
    { key: "path", path: "/path", label: "Parcours" },
    { key: "lessons", path: "/lessons", label: "Thèmes" },
    ...(readingCourse ? [{ key: "kana", path: `/${readingCourse.slug}`, label: readingCourse.label } as const] : []),
    ...(kanjiCourse ? [{ key: "kanji", path: `/${kanjiCourse.slug}`, label: kanjiCourse.label } as const] : []),
    { key: "phonology", path: `/${phonology.slug}`, label: phonology.label },
  ];
  const practice: Section[] = [
    { key: "reading", path: "/reading", label: "Lecture" },
    { key: "games", path: "/games", label: "Jeux" },
    { key: "tests", path: "/tests", label: "Tests" },
    { key: "funfacts", path: "/funfacts", label: "Anecdotes" },
  ];
  return [
    { key: "home", label: "Accueil", path: "/", sections: [] },
    { key: "learn", label: "Apprendre", path: "/path", sections: learn },
    { key: "review", label: "Réviser", path: "/revision", sections: [] },
    { key: "practice", label: "S’exercer", path: "/reading", sections: practice },
    { key: "dictionary", label: "Dictionnaire", shortLabel: "Dico", path: "/dictionary", sections: [] },
    { key: "progress", label: "Progression", path: "/progress", sections: [] },
  ];
}

const FAMILIES = Object.fromEntries(LANGUAGE_SEGMENTS.map((lang) => [lang, build(lang)])) as Record<LanguageSegment, Family[]>;

export const families = (lang: LanguageSegment): Family[] => FAMILIES[lang];

const under = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

/** The family and section a page belongs to. */
export function locate(lang: LanguageSegment, pathname: string): { family?: Family; section?: Section } {
  for (const family of families(lang)) {
    if (family.key === "home") {
      if (pathname === langHref(lang)) return { family };
      continue;
    }
    const section = family.sections.find((s) => under(pathname, langHref(lang, s.path)));
    if (section || under(pathname, langHref(lang, family.path))) return { family, section };
  }
  return {};
}

/**
 * A sitting: a review, a mock test, a game. The tab bar and the footer step
 * aside, so that nothing but the question is within reach of the thumb.
 */
export function isSitting(lang: LanguageSegment, pathname: string): boolean {
  return ["/revision", "/tests", "/games"].some((path) => pathname.startsWith(`${langHref(lang, path)}/`));
}
