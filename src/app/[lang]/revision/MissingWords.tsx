import ContentsRow from "@/components/ContentsRow";
import { getUnitMetaById, unitPosition } from "@/data/meta";
import { LANGUAGES, langHref, type LanguageSegment } from "@/lib/language";

/** Older ones come up as these leave the list. */
const SHOWN = 3;

/** Units passed whose words will never be asked again, each leading to the button that adds them. */
export default function MissingWords({ lang, unitIds }: { lang: LanguageSegment; unitIds: string[] }) {
  const { code, contentLang } = LANGUAGES[lang];
  const units = unitIds.flatMap((id) => getUnitMetaById(code, id) ?? []).slice(0, SHOWN);
  if (units.length === 0) return null;
  return (
    <section className="grid not-first:mt-14 gap-x-12 gap-y-4 md:grid-cols-[17rem_1fr]">
      <div>
        <h2 className="text-xl md:text-2xl">Des mots sans carte</h2>
        <p className="mt-2 text-sm text-soft">Tu as réussi ces unités, mais leurs mots ne reviendront pas tant que tu ne les ajoutes pas.</p>
      </div>
      <ul className="ruled">
        {units.map(({ id, icon, title, titleNative }) => (
          <li key={id}>
            <ContentsRow
              href={langHref(lang, `/path/${id}#vocabulaire`)}
              number={unitPosition(code, id)}
              glyph={icon}
              contentLang={contentLang}
              title={title}
              native={titleNative}
              aside="voir les mots"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
