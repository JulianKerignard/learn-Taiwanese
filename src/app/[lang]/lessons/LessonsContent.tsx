"use client";

import ContentsRow from "@/components/ContentsRow";
import PageHead from "@/components/PageHead";
import { typeset } from "@/lib/french";
import { LANGUAGES, langHref, type LanguageSegment } from "@/lib/language";
import { getProgress } from "@/lib/storage";
import { useStoredState } from "@/lib/use-client-state";

/** What the list prints of a theme, and nothing more: the lessons themselves stay on the server. */
export interface ThemeSummary {
  id: string;
  slug: string;
  title: string;
  titleNative: string;
  icon: string;
  /** How many it teaches, and a few of them. */
  words: number;
  sample: { term: string; french: string }[];
}

export default function LessonsContent({ lang, themes }: { lang: LanguageSegment; themes: ThemeSummary[] }) {
  const { contentLang } = LANGUAGES[lang];
  const [completed] = useStoredState<string[]>(() => getProgress().lessonsCompleted, []);
  return (
    <>
      <PageHead lang={lang} title="Mots par thème" sign="lessons">
        {themes.length} thèmes, à prendre dans l’ordre que tu veux.
      </PageHead>
      <div className="page">
        <ul className="ruled">
          {themes.map(({ id, slug, title, titleNative, icon, words, sample }) => {
            const done = completed.includes(id);
            return (
              <li key={id}>
                <ContentsRow
                  href={langHref(lang, `/lessons/${slug}`)}
                  glyph={icon}
                  contentLang={contentLang}
                  title={title}
                  native={titleNative}
                  headingLevel="h2"
                  tone={done ? "done" : "open"}
                  aside={
                    <span className="flex items-center gap-8">
                      <Sample words={sample} lang={contentLang} />
                      <span className="w-16">{done ? "Terminé" : `${words} mots`}</span>
                    </span>
                  }
                />
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}

/** A taste of the theme, where there is room for it. */
function Sample({ words, lang }: { words: ThemeSummary["sample"]; lang: string }) {
  return (
    <span aria-hidden="true" className="hidden w-[36rem] grid-cols-4 gap-4 text-left lg:grid">
      {words.map(({ term, french }) => (
        <span key={term}>
          <span lang={lang} className="chinese block text-2xl leading-tight text-ink">
            {term}
          </span>
          {typeset(french)}
        </span>
      ))}
    </span>
  );
}
