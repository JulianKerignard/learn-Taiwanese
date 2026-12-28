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
  english: string;
  /** Earliest proficiency level that teaches the word; absent outside the parcours. */
  level?: number;
  example?: { sentence: string; romanization: string; translation: string };
  /** Furigana split, where the reading alone does not give it (Japanese). */
  segments?: Segment[];
  sources: { kind: SourceKind; label: string }[];
}

// ── Searching ─────────────────────────────────────────────────────────

/**
 * What a French keyboard can type: no tone marks and, in a hurry, no accents.
 * "nihao" has to find "nǐ hǎo", "ecole" "école", and "soeur" "sœur".
 */
const plain = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe");

/** Syllables may or may not be spaced ("ni hao", "xi'an"), and kana typed in either script. */
const joined = (value: string) =>
  value
    .toLowerCase()
    .replace(/[\s'’]/g, "")
    .replace(/[ァ-ヶ]/g, (kana) => String.fromCharCode(kana.charCodeAt(0) - 0x60));

/** "Tokyo" for "toukyou": long vowels are what a beginner leaves out of a transcription. */
const short = (romaji: string) => romaji.replace(/([aeiou])\1+/g, "$1").replace(/ou/g, "o");

const ARTICLES = /^(?:l|les?|la|une?|des|du|se|to|the|an?) /;

/** "La mer (au loin), l'océan" → " mer | au loin | océan ": each word after a space, each sense between two bars. */
const senses = (meaning: string) =>
  meaning
    .toLowerCase()
    .split(/[,;/()]+/)
    .map((sense) => ` ${words(sense)} `)
    .join("|");

const words = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim().replace(ARTICLES, "");

interface Keys {
  native: string[];
  romanization: string;
  plainRomanization: string;
  senses: string;
  plainSenses: string;
}

/** Folded once per edition rather than at every keystroke. */
export function indexEntries(entries: DictionaryEntry[], language: LanguageConfig): Map<DictionaryEntry, Keys> {
  return new Map(
    entries.map((entry) => {
      const romanization = joined(entry.romanization);
      const meaning = `|${senses(entry.french)}|${senses(entry.english)}|`;
      return [
        entry,
        {
          native: [joined(entry.term), joined(entry.reading)],
          romanization,
          plainRomanization: loose(romanization, language),
          senses: meaning,
          plainSenses: plain(meaning),
        },
      ];
    })
  );
}

/** A transcription without its tones or its long vowels. "v" is how a pinyin keyboard types "ü". */
const loose = (romanization: string, language: LanguageConfig) =>
  language.readingCourse ? short(plain(romanization)) : plain(romanization).replace(/v/g, "u");

const NOWHERE = 3;

/** 0: the word itself. 1: it starts so. 2: it contains it. */
function rankIn(text: string, needle: string): number {
  const at = needle ? text.indexOf(needle) : -1;
  return at < 0 ? NOWHERE : text === needle ? 0 : at === 0 ? 1 : 2;
}

function rankInSenses(text: string, needle: string): number {
  if (!needle || !text.includes(needle)) return NOWHERE;
  if (text.includes(` ${needle}`)) return text.includes(`| ${needle} |`) ? 0 : 1;
  return needle.length > 2 ? 2 : NOWHERE; // "il" is in every "fille" and "famille"
}

/** The entries a query finds, best first; `entries` keep their order at equal rank. */
export function searchEntries(
  entries: DictionaryEntry[],
  index: Map<DictionaryEntry, Keys>,
  query: string,
  language: LanguageConfig
): DictionaryEntry[] {
  const typed = query.trim().toLowerCase().normalize("NFC");
  const sound = joined(typed);
  const looseSound = loose(sound, language);
  const meaning = words(typed) || typed;
  // Accents typed are accents meant: "nǐ" must not return every "ni". Except
  // "ü", a letter, and a macron over a rōmaji, one more way to write a long vowel.
  const isPlain = plain(typed) === typed.replace(/ü/g, "u");
  const looseIsFine = isPlain || language.readingCourse !== null;

  return entries
    .map((entry) => {
      const keys = index.get(entry)!;
      const rank = Math.min(
        ...keys.native.map((text) => rankIn(text, sound)),
        rankIn(keys.romanization, sound),
        looseIsFine ? rankIn(keys.plainRomanization, looseSound) : NOWHERE,
        rankInSenses(keys.senses, meaning),
        isPlain ? rankInSenses(keys.plainSenses, meaning) : NOWHERE
      );
      return { entry, rank };
    })
    .filter(({ rank }) => rank < NOWHERE)
    .sort((a, b) => a.rank - b.rank)
    .map(({ entry }) => entry);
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
  if (order === "romanization") return plain(entry.romanization)[0].toUpperCase();
  if (order === "reading") return joined(readingKey(entry).normalize("NFD")[0]);
  return null;
}

export interface Section {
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
