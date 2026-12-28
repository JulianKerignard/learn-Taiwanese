import Mixed from "@/components/Mixed";
import type { LanguageConfig } from "@/lib/language";
import type { DictionaryEntry } from "./search";

/** An empty list: why it is, and the ways of asking that the search understands. */
export default function Nothing({
  query,
  elsewhere,
  example,
  language,
  onClear,
  onWiden,
  className,
}: {
  query: string;
  /** How many words the query finds once the filters are lifted. */
  elsewhere: number;
  /** A word to write in each of the accepted ways. */
  example: DictionaryEntry;
  language: LanguageConfig;
  onClear: () => void;
  /** Lifts the filters and keeps the query. */
  onWiden: () => void;
  /** The columns of the list and its open entry. */
  className: string;
}) {
  if (!query || elsewhere > 0) {
    return (
      <div className="max-w-[62ch]">
        <p className="text-xl font-bold">
          {query ? <Mixed>{`« ${query}\u00a0» n’est pas dans cette partie du dictionnaire`}</Mixed> : "Aucun mot ici"}
        </p>
        {query && (
          <p className="mt-2">
            {elsewhere > 1 ? `${elsewhere} mots correspondent` : "Un mot correspond"} dans le reste.
          </p>
        )}
        <button type="button" onClick={onWiden} className="btn-primary mt-5">
          Chercher dans tout le dictionnaire
        </button>
      </div>
    );
  }
  const { readingPrimary, readingSecondary } = language.copy;
  const ways = [
    ["En français", example.french.toLowerCase(), "avec ou sans les accents"],
    [`En ${readingPrimary}`, example.romanization, `avec ou sans les ${language.readingCourse ? "voyelles longues" : "tons"}`],
    [`En ${readingSecondary}`, example.reading],
    ["Tel qu’il s’écrit", example.term],
  ];
  return (
    <div className={className}>
      <div>
        <p className="text-xl font-bold">
          <Mixed>{`Rien pour «\u00a0${query} »`}</Mixed>
        </p>
        <p className="mt-2">
          Le dictionnaire ne contient que les mots du parcours, des thèmes et des lectures. Ils se cherchent de quatre façons.
        </p>
        <button type="button" onClick={onClear} className="btn-primary mt-5">
          Effacer la recherche
        </button>
      </div>
      <dl className="ruled self-start max-md:mt-8">
        {ways.map(([way, sample, detail]) => (
          <div key={way} className="grid grid-cols-[9rem_1fr] items-baseline gap-x-4 py-3">
            <dt className="text-soft">{way}</dt>
            <dd>
              <span className="text-xl">
                <Mixed>{sample}</Mixed>
              </span>
              {detail && <span className="block text-sm text-soft">{detail}</span>}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
