import AudioButton from "@/components/AudioButton";
import { useContentLang } from "@/components/ContentLanguage";
import Mixed from "@/components/Mixed";
import { cn } from "@/lib/cn";
import { count } from "@/lib/french";
import { levelName, type LanguageConfig } from "@/lib/language";
import { wordsOf, type KanjiCard, type KanjiWord } from "./kanji-ui";

/** Secondary text, on the page or on a coloured sheet. */
const QUIET = "text-soft in-[.sheet]:text-white/85";

/** What a kanji means, the first meaning large, then its strokes and its level. */
export function Meaning({ card, language, className }: { card: KanjiCard; language: LanguageConfig; className: string }) {
  const [meaning, ...others] = card.meanings;
  return (
    <div>
      <h2 className={cn("font-extrabold text-balance", className)}>
        <Mixed>{meaning}</Mixed>
      </h2>
      {others.length > 0 && (
        <p className="mt-1.5 text-lg leading-snug font-semibold">
          <Mixed>{others.join(", ")}</Mixed>
        </p>
      )}
      <p className={cn("mt-2 text-sm", QUIET)}>
        {count(card.strokes, "trait")}, {levelName(language, card.jlpt)}
      </p>
    </div>
  );
}

/** How to remember a kanji, how it is read, and words it writes. */
export default function KanjiNotes({ card, words }: { card: KanjiCard; words: KanjiWord[] }) {
  const examples = wordsOf(card, words);
  return (
    <div className="@container grid w-full gap-6 in-[.sheet]:gap-4">
      {card.mnemonic && (
        <p className="max-w-[62ch]">
          <Mixed>{card.mnemonic}</Mixed>
        </p>
      )}
      <dl className="grid grid-cols-2 gap-x-6">
        <Readings name="Lecture on" hint="du chinois, dans les mots composés" values={card.onyomi} />
        <Readings name="Lecture kun" hint="japonaise, quand il est seul" values={card.kunyomi} />
      </dl>
      {examples.length > 0 && (
        <div>
          <h3 className="font-semibold">Dans les mots du cours</h3>
          <ul className="mt-2 border-t border-rule @lg:grid @lg:grid-cols-2 @lg:gap-x-6">
            {examples.map((word) => (
              <Example key={word.term} word={word} char={card.char} />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/** た.べる gives た·べる: after the dot, what is written in kana. */
function Readings({ name, hint, values }: { name: string; hint: string; values: string[] }) {
  const contentLang = useContentLang();
  return (
    <div className="border-t border-rule pt-2">
      <dt>
        <span className="font-semibold">{name}</span>
        <span className={cn("block text-sm leading-snug", QUIET)}>{hint}</span>
      </dt>
      <dd lang={values.length > 0 ? contentLang : undefined} className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-2xl leading-tight">
        {values.length === 0 && <span className={cn("text-base", QUIET)}>Aucune</span>}
        {values.map((value) => {
          const [stem, okurigana] = value.split(".");
          return (
            <span key={value} className="chinese">
              {stem}
              {okurigana && <span className={QUIET}>·{okurigana}</span>}
            </span>
          );
        })}
      </dd>
    </div>
  );
}

/** A word with its furigana; `char` stands out from the rest. */
function Example({ word, char }: { word: KanjiWord; char: string }) {
  const contentLang = useContentLang();
  const paint = (text: string) =>
    [...text].map((c, i) => (
      <span key={i} className={c === char ? "text-spot in-[.sheet]:text-white" : undefined}>
        {c}
      </span>
    ));
  return (
    <li className="flex items-center gap-3 border-b border-rule pt-1 pb-2">
      <div className="min-w-0 flex-1">
        <p>
          <span lang={contentLang} className="chinese mr-3 text-2xl leading-[1.85] in-[.sheet]:text-white/80">
            {word.segments.map(({ text, reading }, i) =>
              reading ? (
                <ruby key={i}>
                  {paint(text)}
                  <rt className={cn("text-xs", QUIET)}>{reading}</rt>
                </ruby>
              ) : (
                <span key={i}>{text}</span>
              )
            )}
          </span>
          <span className={cn("text-sm", QUIET)}>{word.romanization}</span>
        </p>
        <p className="text-sm leading-snug">
          <Mixed>{word.french}</Mixed>
        </p>
      </div>
      <AudioButton text={word.term} className="in-[.sheet]:text-white in-[.sheet]:hover:bg-white/15" />
    </li>
  );
}
