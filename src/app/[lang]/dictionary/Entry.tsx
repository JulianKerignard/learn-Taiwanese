import AudioButton from "@/components/AudioButton";
import IntentLink from "@/components/IntentLink";
import Mixed from "@/components/Mixed";
import { Tick } from "@/components/RedPen";
import RubyText from "@/components/RubyText";
import Squares, { SQUARES_PER_LINE } from "@/components/Squares";
import { cardSegments, usesFurigana } from "@/lib/display";
import { isKana } from "@/lib/japanese";
import { levelName, type LanguageConfig } from "@/lib/language";
import type { DictionaryEntry, SourceKind } from "./search";

const SOURCES: [SourceKind, string][] = [
  ["course", "Parcours"],
  ["lesson", "Thèmes"],
  ["reading", "Lecture"],
];

/** An open entry: the word in its squares, and all that the book knows of it. */
export default function Entry({
  entry,
  language,
  links,
  inCards,
  onAdd,
}: {
  entry: DictionaryEntry;
  language: LanguageConfig;
  /** Where each source leads, by its label. */
  links: Record<string, string>;
  inCards: boolean;
  onAdd: () => void;
}) {
  const { contentLang } = language;
  const { term, reading, romanization, french, english, level, example, sources } = entry;
  const furigana = usesFurigana(language);
  const segments = furigana ? cardSegments({ front: term, reading, segments: entry.segments }) : null;
  return (
    <article className="flex flex-col items-start gap-5">
      {[...term].length > SQUARES_PER_LINE ? (
        <h3 className="chinese text-3xl leading-[1.9]" lang={contentLang}>
          {segments ? <RubyText native={term} romanization={reading} segments={segments} showReading readingSize="md" /> : term}
        </h3>
      ) : (
        <h3 className="w-full">
          <Squares text={term} lang={contentLang} segments={segments} readings={furigana ? undefined : reading.trim().split(/\s+/)} size="7rem" />
        </h3>
      )}

      <div>
        <div className="-ml-1.5 flex min-h-11 items-center gap-2 text-lg text-soft">
          <AudioButton text={term} />
          {romanization}
        </div>
        <p className="mt-1 text-2xl leading-tight font-bold first-letter:uppercase">
          <Mixed>{french}</Mixed>
        </p>
        {english && (
          <p className="mt-1 text-soft first-letter:uppercase" lang="en">
            {english}
          </p>
        )}
      </div>

      {/* Kept as a button once pressed: it holds the focus. */}
      <button
        type="button"
        aria-disabled={inCards}
        onClick={onAdd}
        className={inCards ? "flex min-h-12 items-center gap-2 font-semibold" : "btn-primary"}
      >
        {inCards && <Tick />}
        {inCards ? "Dans tes cartes" : "Ajouter à tes cartes"}
      </button>

      {example && (
        <div className="flex w-full items-start gap-2 bg-wash py-4 pr-4 pl-2.5">
          <AudioButton text={example.sentence} className="mt-0.5" />
          <div className="min-w-0">
            <p className="chinese text-xl leading-relaxed" lang={contentLang}>
              <Marked text={example.sentence} word={term} />
            </p>
            <p className="mt-1 text-sm text-soft">{example.romanization}</p>
            <p className="mt-1">
              <Mixed>{example.translation}</Mixed>
            </p>
          </div>
        </div>
      )}

      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-sm">
        {level && (
          <>
            <dt className="text-soft">Niveau</dt>
            <dd>{levelName(language, level)}</dd>
          </>
        )}
        {SOURCES.map(([kind, title]) => {
          const places = sources.filter((source) => source.kind === kind);
          return (
            places.length > 0 && (
              <div key={kind} className="contents">
                <dt className="text-soft">{title}</dt>
                <dd>
                  {places.map(({ label }, i) => (
                    <span key={label}>
                      {i > 0 && ", "}
                      <IntentLink href={links[label]} className="link tap-target">
                        {label.replace(/^Lecture: /, "")}
                      </IntentLink>
                    </span>
                  ))}
                </dd>
              </div>
            )
          );
        })}
      </dl>
    </article>
  );
}

/** A sentence with its word in the edition's ink. A conjugated word is known by what does not change: 食べ in 食べます. */
function Marked({ text, word }: { text: string; word: string }) {
  let stem = word;
  while (stem && !text.includes(stem) && isKana(stem.at(-1)!)) stem = stem.slice(0, -1);
  const at = stem ? text.indexOf(stem) : -1;
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <span className="text-spot">{stem}</span>
      {text.slice(at + stem.length)}
    </>
  );
}
