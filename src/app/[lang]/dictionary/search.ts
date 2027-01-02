import { japaneseCollator } from "@/lib/japanese";
import { levelShortName, type LanguageConfig } from "@/lib/language";
import type { Segment } from "@/types";

export type SourceKind = "course" | "lesson" | "reading";

/** The projection of a dictionary entry this page renders. Both corpora match it. */
export interface DictionaryEntry {
  term: string;
  romanization: string;
  reading: string;
  french: string;
  /** Easiest level that teaches the word; absent outside the parcours. */
  level?: number;
  example?: { sentence: string; romanization: string; translation: string };
  /** Furigana split, where the reading alone does not give it (Japanese). */
  segments?: Segment[];
  /** The kana the first units write this word in: a card may carry that form. */
  kanaForm?: string;
  sources: { kind: SourceKind; label: string }[];
}

/** Where a word is looked for. */
export type Place = SourceKind | "all";

export const narrowEntries = (entries: DictionaryEntry[], level: number | null, place: Place): DictionaryEntry[] =>
  entries.filter(
    (entry) => (level === null || entry.level === level) && (place === "all" || entry.sources.some(({ kind }) => kind === place))
  );

// ── Searching ─────────────────────────────────────────────────────────

/** Syllables may or may not be spaced ("ni hao", "xi'an"), and kana typed in either script. */
const joined = (value: string) =>
  value
    .toLowerCase()
    .replace(/[\s'’˙-]/g, "")
    .replace(/[ァ-ヶ]/g, (kana) => String.fromCharCode(kana.charCodeAt(0) - 0x60));

/** Pinyin or zhuyin without its tones, but with its "ü". */
const toneless = (sound: string) =>
  sound.normalize("NFD").replace(/[\u0300\u0301\u0304\u030cˊˇˋ]/g, "").normalize("NFC");

/**
 * A word to search in: a space before each place a search may start, and the
 * whole between two bars. "nǐ hǎo ma" → "| nǐhǎoma | hǎoma ma ".
 */
function searchable(sound: string): string {
  const parts = sound.split(/\s+/).map(joined);
  return `| ${parts.join("")} | ${parts.slice(1).map((_, i) => parts.slice(i + 1).join("")).join(" ")} `;
}

/** French as it is typed in a hurry: "ecole" for "école", "soeur" for "sœur". */
const accentless = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").replace(/œ/g, "oe");

const ARTICLES = /^(?:l|les?|la|une?|des|du|se) /;

const words = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim().replace(ARTICLES, "");

/** "La mer (au loin), l'océan" → "| mer | au loin | océan |". */
const senses = (meaning: string) => `|${meaning.split(/[,;/()]+/).map((sense) => ` ${words(sense)} `).join("|")}|`;

/** The dictionary says "s'il vous plaît" to a learner who types "s'il te plaît". */
const loosened = (meaning: string) =>
  accentless(` ${meaning} `)
    .replace(/ (?:tu|te|toi|t)(?= )/g, " vous")
    .replace(/ (?:ton|ta|tes|vos)(?= )/g, " votre")
    .trim();

interface Keys {
  term: string;
  sound: string;
  looseSound: string;
  meaning: string;
  looseMeaning: string;
}

/** Folded once per edition rather than at every keystroke. */
export function indexEntries(entries: DictionaryEntry[]): Map<DictionaryEntry, Keys> {
  return new Map(
    entries.map((entry) => {
      // お and ご only add politeness: "kane" has to find "okane".
      const polite = /^[おご](?=\p{Script=Han})/u.test(entry.term);
      const sound = [
        searchable(polite ? entry.romanization.replace(/^g?o/, "$& ") : entry.romanization),
        searchable(polite ? entry.reading.replace(/^./, "$& ") : joined(entry.reading)),
      ].join("\n");
      const meaning = senses(entry.french);
      return [
        entry,
        { term: `| ${joined(entry.term)} |`, sound, looseSound: toneless(sound), meaning, looseMeaning: loosened(meaning) },
      ];
    })
  );
}

/** The whole sense, a whole word of it, the start of one, each first at its head. Never inside: "eau" is not in "bureau". */
const PLACES = ["\\| _ \\|", "\\| _ ", " _ ", "\\| _", " _"];
/** After every word that starts so: a character is a word of its own, and 水 also finds 鼻水. */
const INSIDE = PLACES.length;
const NOWHERE = INSIDE + 1;

/** How close to the words searched a text comes: its rank in PLACES. */
function seek(pattern: string): (text: string) => number {
  const places = PLACES.map((place) => new RegExp(place.replace("_", () => pattern)));
  return (text) => {
    const rank = pattern ? places.findIndex((place) => place.test(text)) : -1;
    return rank < 0 ? NOWHERE : rank;
  };
}

const literal = (typed: string) => typed.replace(/[^\p{L}\p{M}\p{N}\s]/gu, "\\$&");

const LONG: Record<string, string> = { a: "a", i: "i", u: "u", e: "[ei]", o: "[ou]", n: "n" };

/**
 * A rōmaji as beginners write it: what they leave out may be there, what they
 * type is meant. "tokyo" finds "toukyou", "konichiwa" "konnichiwa" and "tempura"
 * "tenpura", but "ou" does not find every word in "o".
 */
const looseRomaji = (typed: string) =>
  literal(typed.normalize("NFD").replace(/(.)[\u0302\u0304]/g, "$1$1").normalize("NFC"))
    .replace(/m(?=[bmp])/g, "n")
    .replace(/([aiueon])(?:\1|(?<=e)i|(?<=o)u)?/g, (run, letter) => letter + LONG[letter] + (run.length > 1 ? "" : "?"));

/** A pinyin without its tones; "v" is how its keyboards write "ü", and "u" how a French one does. */
const loosePinyin = (typed: string) => literal(typed).replace(/v/g, "ü").replace(/u/g, "[uü]");

/** The entries a query finds, best first; `entries` keep their order at equal rank. */
export function searchEntries(
  entries: DictionaryEntry[],
  index: Map<DictionaryEntry, Keys>,
  query: string,
  language: LanguageConfig
): DictionaryEntry[] {
  const typed = query.trim().toLowerCase().normalize("NFC");
  const sound = joined(typed);
  // "ǐ" and "ā" are in no French word, and neither is a character.
  const meaning = /^[\P{L}a-zàâäæçéèêëîïôöœùûÿ]*$/u.test(typed) ? words(typed) : "";
  const isHan = /^\p{Script=Han}+$/u.test(sound);

  const seekSound = seek(literal(sound));
  // Tones typed are tones meant: "nǐ" must not return every "ni".
  const seekLooseSound = seek(
    language.readingCourse ? looseRomaji(sound) : toneless(sound) === sound ? loosePinyin(sound) : ""
  );
  const seekMeaning = seek(meaning);
  const seekLooseMeaning = seek(loosened(meaning));

  const best = (rankOf: (keys: Keys, entry: DictionaryEntry) => number) =>
    entries
      .map((entry) => ({ entry, rank: rankOf(index.get(entry)!, entry) }))
      .filter(({ rank }) => rank < NOWHERE)
      .sort((a, b) => a.rank - b.rank)
      .map(({ entry }) => entry);

  const found = best((keys, { term }) =>
    Math.min(
      seekSound(keys.term),
      seekSound(keys.sound),
      seekMeaning(keys.meaning),
      // At equal rank, what is spelt as it was typed comes first.
      seekLooseSound(keys.looseSound) + 0.5,
      seekLooseMeaning(keys.looseMeaning) + 0.5,
      isHan && term.includes(sound) ? INSIDE : NOWHERE
    )
  );
  if (found.length > 0) return found;

  // An apostrophe is what a hurried thumb leaves out: "aujourdhui", "daccord".
  const run = (text: string) => text.replace(/(?<=[^| ]) (?=[^| ])/g, "");
  const seekRun = seek(run(loosened(meaning)));
  return best((keys) => seekRun(run(keys.looseMeaning)));
}

// ── Ordering, and the index cut by it ─────────────────────────────────

export type Order = "reading" | "romanization" | "strokes" | "level";

/**
 * The edition's own order first. Only the kana give the Japanese one: rōmaji
 * alphabetical puts あえ before あい. Mandarin reads in pinyin order.
 */
export const ordersOf = (language: LanguageConfig): Order[] =>
  language.readingCourse ? ["reading", "romanization", "level"] : ["romanization", "reading", "strokes", "level"];

/** The dot of the neutral tone is written before its syllable. */
const readingKey = (entry: DictionaryEntry) => entry.reading.replace(/^˙/, "");

export function sortEntries(entries: DictionaryEntry[], order: Order, language: LanguageConfig): DictionaryEntry[] {
  // The proficiency scales run in opposite directions: HSK 1 is the easiest, JLPT N5 is.
  const rank = ({ level }: DictionaryEntry) =>
    level === undefined ? Infinity : language.levels.ascending ? level : -level;
  switch (order) {
    case "romanization":
      return entries; // the order the generated file already carries
    case "reading":
      // ICU knows the order of the zhuyin signs as well as that of the kana.
      return [...entries].sort((a, b) => japaneseCollator.compare(readingKey(a), readingKey(b)));
    case "strokes":
      // ... and sorts Traditional Chinese by number of strokes.
      return [...entries].sort((a, b) => a.term.localeCompare(b.term, language.contentLang));
    case "level":
      return [...entries].sort((a, b) => rank(a) - rank(b) || a.romanization.localeCompare(b.romanization));
  }
}

/** The letter, kana or zhuyin sign a word is filed under: が under か. */
export function initialOf(entry: DictionaryEntry, order: Order): string | null {
  if (order === "romanization") return accentless(entry.romanization)[0].toUpperCase();
  if (order === "reading") return joined(readingKey(entry).normalize("NFD")[0]);
  return null;
}

interface Section {
  id: string;
  label: string;
  entries: DictionaryEntry[];
}

/** As many tabs as a phone can hold side by side. */
const MAX_TABS = 10;

/** The first sign of each row, as recited: あ, か, さ… and ㄅ, ㄉ, ㄍ… */
const KANA_ROWS = [..."あかさたなはまやらわ"];
const ZHUYIN_ROWS = [..."ㄅㄉㄍㄐㄓㄗㄚㄧ"];

/** Sorted entries cut where a paper dictionary has its thumb notches. */
export function sectionsOf(entries: DictionaryEntry[], order: Order, language: LanguageConfig): Section[] {
  if (order === "strokes") return [];
  const rows = language.readingCourse ? KANA_ROWS : ZHUYIN_ROWS;
  const sections: Section[] = [];
  for (const entry of entries) {
    const initial = initialOf(entry, order);
    const id =
      order === "level"
        ? entry.level === undefined ? "Autres" : levelShortName(language, entry.level)
        : order === "reading"
          ? (rows.findLast((row) => japaneseCollator.compare(row, initial!) <= 0) ?? rows[0])
          : initial!;
    const last = sections.at(-1);
    if (last?.id === id) last.entries.push(entry);
    else sections.push({ id, label: id, entries: [entry] });
  }
  // An alphabet has more letters than there is room for: the thinnest neighbours share a tab.
  while (sections.length > MAX_TABS) {
    const size = (i: number) => sections[i].entries.length + sections[i + 1].entries.length;
    let thinnest = 0;
    for (let i = 1; i < sections.length - 1; i++) if (size(i) < size(thinnest)) thinnest = i;
    const [a, b] = sections.slice(thinnest, thinnest + 2);
    sections.splice(thinnest, 2, {
      id: a.id,
      label: `${a.label.split("–")[0]}–${b.label.split("–").at(-1)}`,
      entries: [...a.entries, ...b.entries],
    });
  }
  return sections;
}
