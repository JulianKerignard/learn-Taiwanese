import ContentsRow from "@/components/ContentsRow";
import { LANGUAGES, langHref, type LanguageSegment } from "@/lib/language";

/** What gets a day stamped, for someone whose report has nothing to say yet. */
export default function FirstStamp({ lang, unitId }: { lang: LanguageSegment; unitId: string }) {
  const { readingCourse, signs, navGlyphs, contentLang } = LANGUAGES[lang];
  const ways = [
    ...(readingCourse
      ? [{ path: `/${readingCourse.slug}`, glyph: signs.kana.text[0], title: `Une séance de ${readingCourse.label.toLowerCase()}`, note: "Quinze ou trente minutes, à ton choix." }]
      : []),
    { path: `/path/${unitId}`, glyph: navGlyphs.learn, title: "Une unité du parcours", note: "Une minute de lecture suffit." },
    { path: "/revision", glyph: navGlyphs.review, title: "Tes cartes", note: "Une seule carte révisée suffit." },
  ];
  return (
    <section className="gap-x-16 md:grid md:grid-cols-[17rem_1fr]">
      <h2 className="mb-4 text-xl md:text-2xl">Ce qui vaut un tampon</h2>
      <ul className="ruled">
        {ways.map(({ path, glyph, title, note }, i) => (
          <li key={path}>
            <ContentsRow
              href={langHref(lang, path)}
              glyph={glyph}
              contentLang={contentLang}
              title={title}
              note={note}
              action={i === 0 ? "Commencer" : undefined}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
