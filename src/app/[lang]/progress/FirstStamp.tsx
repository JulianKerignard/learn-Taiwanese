import ContentsRow from "@/components/ContentsRow";
import { LANGUAGES, langHref, type LanguageSegment } from "@/lib/language";

/** What gets a day stamped, for someone who has none yet. */
export default function FirstStamp({ lang }: { lang: LanguageSegment }) {
  const { readingCourse, signs, navGlyphs, contentLang } = LANGUAGES[lang];
  const ways = [
    ...(readingCourse
      ? [{ path: `/${readingCourse.slug}`, glyph: signs.kana.text[0], title: `Une séance de ${readingCourse.label.toLowerCase()}`, note: "Quinze ou trente minutes, à ton choix." }]
      : []),
    { path: "/path", glyph: navGlyphs.learn, title: "Une unité du parcours", note: "Une minute de lecture suffit." },
    { path: "/revision", glyph: navGlyphs.review, title: "Tes cartes", note: "Une seule carte révisée suffit." },
  ];
  return (
    <>
      <h2 className="mb-4 text-xl md:text-2xl">Ce qui vaut un tampon</h2>
      <ul className="ruled">
        {ways.map(({ path, glyph, title, note }) => (
          <li key={path}>
            <ContentsRow href={langHref(lang, path)} glyph={glyph} contentLang={contentLang} title={title} note={note} />
          </li>
        ))}
      </ul>
    </>
  );
}
