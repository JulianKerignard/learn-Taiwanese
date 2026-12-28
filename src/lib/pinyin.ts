const PLAIN = "aeiouü";
const MARKED = "āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ";
const VOWEL = `[${PLAIN}${MARKED}]`;

/** One tone mark at most: that is what splits "nǚér" without its apostrophe. */
export const PINYIN_SYLLABLE = new RegExp(
  `(?:[zcs]h|[bpmfdtnlgkhjqxrzcsyw])?(?:[${PLAIN}]*[${MARKED}][${PLAIN}]*|[${PLAIN}]+)(?:ng(?!${VOWEL})|[nr](?!${VOWEL}))?`,
  "gi"
);

/**
 * Pinyin cut into syllables, one per character of `native`: "Māma hěn máng" is
 * written by words, and only a third of the corpus puts a space per syllable.
 * Null when the two do not match (a number written in figures).
 */
export function pinyinSyllables(native: string, pinyin: string): string[] | null {
  // A name in Latin letters is spelt out in both.
  let text = pinyin;
  for (const word of native.match(/[a-z]+/gi) ?? []) text = text.replace(new RegExp(`(?<!\\p{L})${word}(?!\\p{L})`, "u"), " ");
  const syllables = text.replace(/[’']/g, " ").match(PINYIN_SYLLABLE) ?? [];
  return syllables.length === (native.match(/\p{Script=Han}/gu)?.length ?? 0) ? syllables : null;
}
