import { PINYIN_SYLLABLE, pinyinSyllables } from "./pinyin";

/**
 * A zhuyin syllable set vertically: its symbols in a column, and the tone mark
 * to the right of it. The neutral tone's dot is the exception, it goes on top.
 */
export function splitZhuyin(syllable: string): { symbols: string; tone: string } {
  const symbols = syllable.replace(/[ˊˇˋ˙\s]/g, "");
  if (syllable.includes("˙")) return { symbols: `˙${symbols}`, tone: "" };
  return { symbols, tone: syllable.match(/[ˊˇˋ]/)?.[0] ?? "" };
}

export const isZhuyin = (text: string) => /[ㄅ-ㄯ]/.test(text);

// ── From pinyin ───────────────────────────────────────────────────────

const INITIALS: Record<string, string> = {
  b: "ㄅ", p: "ㄆ", m: "ㄇ", f: "ㄈ", d: "ㄉ", t: "ㄊ", n: "ㄋ", l: "ㄌ", g: "ㄍ", k: "ㄎ", h: "ㄏ",
  j: "ㄐ", q: "ㄑ", x: "ㄒ", zh: "ㄓ", ch: "ㄔ", sh: "ㄕ", r: "ㄖ", z: "ㄗ", c: "ㄘ", s: "ㄙ",
};

const FINALS: Record<string, string> = {
  a: "ㄚ", o: "ㄛ", e: "ㄜ", ai: "ㄞ", ei: "ㄟ", ao: "ㄠ", ou: "ㄡ", an: "ㄢ", en: "ㄣ", ang: "ㄤ", eng: "ㄥ", er: "ㄦ",
  i: "ㄧ", ia: "ㄧㄚ", io: "ㄧㄛ", ie: "ㄧㄝ", iao: "ㄧㄠ", iou: "ㄧㄡ", ian: "ㄧㄢ", in: "ㄧㄣ", iang: "ㄧㄤ", ing: "ㄧㄥ", iong: "ㄩㄥ",
  u: "ㄨ", ua: "ㄨㄚ", uo: "ㄨㄛ", uai: "ㄨㄞ", uei: "ㄨㄟ", uan: "ㄨㄢ", uen: "ㄨㄣ", uang: "ㄨㄤ", ueng: "ㄨㄥ",
  ü: "ㄩ", üe: "ㄩㄝ", üan: "ㄩㄢ", ün: "ㄩㄣ",
};

/** After a consonant pinyin shortens these; on their own they are "you", "wei", "wen" and "weng". */
const SHORTENED: Record<string, string> = { iu: "iou", ui: "uei", un: "uen", ong: "ueng" };

const TONE_MARKS = /[\u0304\u0301\u030c\u0300]/;
const TONES: Record<string, string> = { "\u0304": "", "\u0301": "ˊ", "\u030c": "ˇ", "\u0300": "ˋ" };

/** "nǐ" → "ㄋㄧˇ", "ma" → "˙ㄇㄚ". Null when it is no syllable of Mandarin. */
function syllableToZhuyin(syllable: string): string | null {
  const letters = syllable.toLowerCase().normalize("NFD");
  const tone = letters.match(TONE_MARKS)?.[0];
  const [, initial = "", rest] = letters
    .replace(TONE_MARKS, "")
    .normalize("NFC")
    // y and w open a syllable that has no consonant: "yu" is ü, "yi" i, "wu" u, "yan" ian, "wo" uo.
    .replace(/^yu/, "ü")
    .replace(/^y(?=i)|^w(?=u)/, "")
    .replace(/^y/, "i")
    .replace(/^w/, "u")
    .replace(/^([jqx])u/, "$1ü")
    .match(/^([zcs]h|[bpmfdtnlgkhjqxrzcs])?(.+)$/)!;
  // The i of "zhi" or "si" is not a vowel: zhuyin writes the consonant alone.
  const final = /^[zcsr]/.test(initial) && rest === "i" ? "" : FINALS[(initial && SHORTENED[rest]) || rest];
  if (final === undefined) return null;
  const symbols = (INITIALS[initial] ?? "") + final;
  return tone === undefined ? `˙${symbols}` : symbols + TONES[tone];
}

const FULL_WIDTH: Record<string, string> = { ",": "，", ".": "。", "!": "！", "?": "？", ":": "：", ";": "；" };

/**
 * The zhuyin of a word or a sentence written in accented pinyin, with a space
 * after each syllable and Chinese punctuation: "nǐhǎo!" → "ㄋㄧˇ ㄏㄠˇ！".
 *
 * It follows the pinyin to the letter, tone sandhi included. What is not pinyin
 * (KTV, Julian, the A of a dialogue) stays as it is written.
 */
export function toZhuyin(pinyin: string): string {
  return pinyin
    .normalize("NFC")
    .replace(/\p{L}[\p{L}'’-]*/gu, (word) => {
      const syllables = word.match(PINYIN_SYLLABLE) ?? [];
      const signs = syllables.map(syllableToZhuyin);
      // Without a single tone, only a lone particle is pinyin: "de", "ma".
      const toneless = !TONE_MARKS.test(word.normalize("NFD")) && (syllables.length > 1 || /\p{Lu}/u.test(word));
      const isPinyin = !toneless && !signs.includes(null) && syllables.join("") === word.replace(/['’-]/g, "");
      return isPinyin ? ` ${signs.join(" ")} ` : word;
    })
    .replace(/\.{3,}/g, "…")
    .replace(/[,.!?:;]/g, (mark) => FULL_WIDTH[mark])
    .replace(/\s+/g, " ")
    .replace(/ ?([，。！？：；…]) ?/g, "$1 ")
    .trim();
}

/**
 * The zhuyin of a sentence from its pinyin, one syllable per character of
 * `native`. Null when the two do not match (a number written in figures).
 */
export const zhuyinSyllables = (native: string, pinyin: string): string[] | null =>
  pinyinSyllables(native, pinyin)?.map(toZhuyin) ?? null;
