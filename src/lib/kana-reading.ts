// Reading kana: segmentation, kana → rōmaji, rōmaji → kana, typed answers.
//
// Pure functions only, so the validator holds the data to the same rules the
// pages apply: a word it accepts is a word the drill can read and grade.

import { splitMora } from "@/lib/japanese";
import type { Kana } from "@/types/kana";

// ── Segmentation ──────────────────────────────────────────────────────

/**
 * Splits a kana term into the units the course teaches: きゃ and ファ are one
 * sign each, while っ/ッ and ー stand alone. That is exactly the mora split,
 * so the rule lives in one place (src/lib/japanese.ts).
 */
export const splitKana = (term: string): string[] => splitMora(term);

// ── Rōmaji ────────────────────────────────────────────────────────────
//
// Corpus convention: modified Hepburn typed wāpuro-style — no macrons (コーヒー
// "koohii", ぎんこう "ginkou"), ん always "n". The table is written once, in
// hiragana; katakana is folded onto it by code point, so the two scripts can
// never disagree about a sound.

const SYLLABLES: Record<string, string> = {
  あ: "a", い: "i", う: "u", え: "e", お: "o",
  か: "ka", き: "ki", く: "ku", け: "ke", こ: "ko",
  さ: "sa", し: "shi", す: "su", せ: "se", そ: "so",
  た: "ta", ち: "chi", つ: "tsu", て: "te", と: "to",
  な: "na", に: "ni", ぬ: "nu", ね: "ne", の: "no",
  は: "ha", ひ: "hi", ふ: "fu", へ: "he", ほ: "ho",
  ま: "ma", み: "mi", む: "mu", め: "me", も: "mo",
  や: "ya", ゆ: "yu", よ: "yo",
  ら: "ra", り: "ri", る: "ru", れ: "re", ろ: "ro",
  わ: "wa", を: "wo", ん: "n",
  が: "ga", ぎ: "gi", ぐ: "gu", げ: "ge", ご: "go",
  ざ: "za", じ: "ji", ず: "zu", ぜ: "ze", ぞ: "zo",
  だ: "da", ぢ: "ji", づ: "zu", で: "de", ど: "do",
  ば: "ba", び: "bi", ぶ: "bu", べ: "be", ぼ: "bo",
  ぱ: "pa", ぴ: "pi", ぷ: "pu", ぺ: "pe", ぽ: "po",
  ゔ: "vu",
  // Small signs read on their own (rare, but a drill may show one).
  ぁ: "a", ぃ: "i", ぅ: "u", ぇ: "e", ぉ: "o", ゃ: "ya", ゅ: "yu", ょ: "yo", ゎ: "wa",
};

/**
 * Combinations with a small vowel (or a small yu on a non-i sign), which follow
 * no rule worth encoding: the spelling was chosen sound by sound for loanwords.
 */
const COMBINATIONS: Record<string, string> = {
  ふぁ: "fa", ふぃ: "fi", ふぇ: "fe", ふぉ: "fo", ふゅ: "fyu",
  てぃ: "ti", でぃ: "di", とぅ: "tu", どぅ: "du", てゅ: "tyu", でゅ: "dyu",
  うぃ: "wi", うぇ: "we", うぉ: "wo", いぇ: "ye",
  しぇ: "she", じぇ: "je", ちぇ: "che",
  つぁ: "tsa", つぃ: "tsi", つぇ: "tse", つぉ: "tso",
  ゔぁ: "va", ゔぃ: "vi", ゔぇ: "ve", ゔぉ: "vo",
};

const SMALL_Y: Record<string, string> = { ゃ: "a", ゅ: "u", ょ: "o" };

const SOKUON = new Set(["っ", "ッ"]);
const CHOUON = "ー";

/** Katakana ァ…ヶ sit exactly 0x60 above their hiragana counterparts (ヴ → ゔ too). */
export function toHiragana(text: string): string {
  let out = "";
  for (const char of text) {
    const code = char.codePointAt(0)!;
    out += code >= 0x30a1 && code <= 0x30f6 ? String.fromCodePoint(code - 0x60) : char;
  }
  return out;
}

/** Rōmaji of one unit from splitKana (never っ or ー, handled by the caller). */
function unitRomaji(unit: string): string {
  const hira = toHiragana(unit);
  if (SYLLABLES[hira]) return SYLLABLES[hira];
  if (COMBINATIONS[hira]) return COMBINATIONS[hira];

  const [head, small] = [...hira];
  const stem = SYLLABLES[head];
  if (stem && small && SMALL_Y[small] && stem.endsWith("i")) {
    // きゃ = ky + a, but し/ち/じ/ぢ already carry their palatal: sha, cha, ja.
    const consonant = stem === "shi" ? "sh" : stem === "chi" ? "ch" : stem === "ji" ? "j" : `${stem.slice(0, -1)}y`;
    return consonant + SMALL_Y[small];
  }
  // Unknown pairing: spell each sign, which at least never loses one.
  return [...hira].map((char) => SYLLABLES[char] ?? char).join("");
}

const VOWELS = "aeiou";

/**
 * Deterministic kana → rōmaji in corpus convention.
 *
 * - っ doubles the next consonant, and before "ch" writes "c": まっちゃ "maccha",
 *   ちょっと "chotto" — the corpus spelling, not the "tch" of strict Hepburn.
 *   A っ with no consonant after it (a clipped あっ) writes nothing.
 * - ー repeats the vowel before it: コーヒー "koohii".
 * - は and を are read as signs, never as particles: the word list holds words,
 *   not sentences, so こんにちは would come out "konnichiha" and is kept out.
 */
export function kanaToRomaji(term: string): string {
  let out = "";
  let doubled = false;
  for (const unit of splitKana(term)) {
    if (SOKUON.has(unit)) {
      doubled = true;
      continue;
    }
    if (unit === CHOUON) {
      const last = [...out].reverse().find((char) => VOWELS.includes(char));
      out += last ?? "";
      continue;
    }
    const romaji = unitRomaji(unit);
    if (doubled && romaji && !VOWELS.includes(romaji[0])) {
      out += romaji.startsWith("ch") ? "c" : romaji[0];
    }
    doubled = false;
    out += romaji;
  }
  return out;
}

// ── Typed answers ─────────────────────────────────────────────────────
//
// A learner who types "si" for し has read the sign correctly; they learnt
// another romanisation, or type the way a Japanese IME expects. The drill
// grades reading, not spelling, so Kunrei and wāpuro spellings are accepted.

const VARIANTS: Record<string, string[]> = {
  shi: ["si"], chi: ["ti"], tsu: ["tu"], fu: ["hu"], ji: ["zi"],
  sha: ["sya"], shu: ["syu"], sho: ["syo"],
  cha: ["tya", "cya"], chu: ["tyu", "cyu"], cho: ["tyo", "cyo"],
  ja: ["zya", "jya"], ju: ["zyu", "jyu"], jo: ["zyo", "jyo"],
  n: ["nn"],
  ti: ["thi"], di: ["dhi"], tu: ["twu"], du: ["dwu"], dyu: ["dhu"],
  she: ["sye"], je: ["zye", "jye"], che: ["tye", "cye"],
};

/**
 * By id, for the signs whose Hepburn rōmaji is shared with another sign:
 * ぢ/づ also read "di"/"du" (how an IME types them), を also reads "o" (how it
 * is pronounced), and ウォ types "who" — but never "o", it does sound "wo".
 */
const VARIANTS_BY_ID: Record<string, string[]> = {
  dji: ["di"],
  dzu: ["du", "dzu"],
  wo: ["o"],
  who: ["who"],
};

function acceptedRomaji(k: Kana): string[] {
  const suffix = k.id.slice(2);
  const byId = VARIANTS_BY_ID[suffix] ?? [];
  // ウォ must not inherit を's "o": its variants come from its id alone.
  const byRomaji = suffix === "who" ? [] : VARIANTS[k.romaji] ?? [];
  return [...new Set([k.romaji, ...byRomaji, ...byId])];
}

const MACRONS: Record<string, string> = { ā: "aa", ī: "ii", ū: "uu", ē: "ee", ō: "oo", â: "aa", î: "ii", û: "uu", ê: "ee", ô: "oo" };

/**
 * Lowercase, full-width folded, spaces, hyphens and apostrophes dropped ("n'"
 * is "n"). A macron is expanded to a doubled vowel; ō is ambiguous between the
 * corpus' "oo" and "ou", which is harmless for single signs, the only thing
 * graded by typing.
 */
export function normalizeAnswer(input: string): string {
  return input
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[āīūēōâîûêô]/g, (char) => MACRONS[char])
    .replace(/[\s'’-]/g, "");
}

/** What may be typed for this sign, as normalizeAnswer() leaves it. */
export const acceptedAnswers = (k: Kana): string[] => acceptedRomaji(k).map(normalizeAnswer);

// ── Rōmaji → kana, and typed sentence answers ─────────────────────────
//
// The reverse of kanaToRomaji, for grading what a learner types in a free-text
// exercise. It reads wāpuro input and the corpus' own Hepburn alike: "shi" and
// "si", "tsu" and "tu", "konnichiwa" (Hepburn) and "konnnichiha" (IME).

/** One rōmaji spelling → the kana it may stand for. The first is canonical. */
const ROMAJI_TO_KANA: Record<string, string[]> = (() => {
  const table: Record<string, string[]> = {};
  const add = (romaji: string, ...kana: string[]) => {
    const list = (table[romaji] ??= []);
    for (const k of kana) if (!list.includes(k)) list.push(k);
  };

  // Plain signs, from the table kanaToRomaji reads. ぢ/づ and the small signs
  // are left to the explicit spellings below, ん to the parser (it needs context).
  for (const [kana, romaji] of Object.entries(SYLLABLES)) {
    if ("ぁぃぅぇぉゃゅょゎんぢづ".includes(kana)) continue;
    add(romaji, kana);
  }
  // Kunrei / IME spellings of the same signs.
  add("si", "し"); add("zi", "じ"); add("hu", "ふ");
  add("ti", "ち"); add("tu", "つ");
  // Yōon: き + ゃ = kya…, and the palatal rows that drop the y.
  for (const head of ["き", "ぎ", "に", "ひ", "び", "ぴ", "み", "り"]) {
    const consonant = SYLLABLES[head].slice(0, -1);
    for (const [small, vowel] of Object.entries(SMALL_Y)) add(`${consonant}y${vowel}`, head + small);
  }
  for (const [small, vowel] of Object.entries(SMALL_Y)) {
    for (const c of ["sh", "sy"]) add(c + vowel, "し" + small);
    for (const c of ["ch", "cy", "ty"]) add(c + vowel, "ち" + small);
    for (const c of ["j", "jy", "zy"]) add(c + vowel, "じ" + small);
  }
  // Loanword combinations, as kanaToRomaji spells them; ti/tu/di/du keep their
  // Kunrei and IME readings (ち, つ, ぢ, づ) as alternatives.
  for (const [kana, romaji] of Object.entries(COMBINATIONS)) add(romaji, kana);
  add("di", "ぢ"); add("du", "づ"); add("dzu", "づ");
  add("thi", "てぃ"); add("dhi", "でぃ"); add("twu", "とぅ"); add("dwu", "どぅ");
  add("dhu", "でゅ"); add("who", "うぉ"); add("sye", "しぇ"); add("zye", "じぇ");
  add("jye", "じぇ"); add("tye", "ちぇ"); add("cye", "ちぇ");
  // Small signs typed on their own, IME style.
  for (const [vowel, small] of Object.entries({ a: "ぁ", i: "ぃ", u: "ぅ", e: "ぇ", o: "ぉ" })) {
    add(`x${vowel}`, small); add(`l${vowel}`, small);
  }
  for (const [small, vowel] of Object.entries(SMALL_Y)) {
    add(`xy${vowel}`, small); add(`ly${vowel}`, small);
  }
  for (const r of ["xtu", "ltu", "xtsu", "ltsu"]) add(r, "っ");
  add("xwa", "ゎ"); add("lwa", "ゎ");
  return table;
})();

const LONGEST_ROMAJI = Math.max(...Object.keys(ROMAJI_TO_KANA).map((r) => r.length));
const MAX_CANDIDATES = 64;

/** A macron is a long vowel the corpus spells two ways: ō is "oo" or "ou". */
const MACRON_SPELLINGS: Record<string, string[]> = {
  ā: ["aa"], ī: ["ii"], ū: ["uu"], ē: ["ee", "ei"], ō: ["oo", "ou"],
  â: ["aa"], î: ["ii"], û: ["uu"], ê: ["ee", "ei"], ô: ["oo", "ou"],
};

function expandMacrons(token: string): string[] {
  let out = [""];
  for (const char of token) {
    const spellings = MACRON_SPELLINGS[char] ?? [char];
    out = out.flatMap((prefix) => spellings.map((s) => prefix + s)).slice(0, MAX_CANDIDATES);
  }
  return out;
}

const PARTICLES: Record<string, string[]> = { wa: ["は", "わ"], e: ["へ", "え"], o: ["を", "お"] };
const SYLLABLES_BY_VOWEL: Record<string, string> = { a: "あ", i: "い", u: "う", e: "え", o: "お" };

const isVowel = (char: string | undefined) => char !== undefined && VOWELS.includes(char);

/**
 * Every kana reading of one space-delimited rōmaji token, or [] when a letter
 * cannot be read. `particle` marks a token that follows another one: typed on
 * its own there, "wa", "e" and "o" are the particles は, へ and を, and a final
 * "wa" is は too (konnichiwa, jitsu wa), as the corpus writes them.
 */
function readToken(token: string, particle: boolean): string[] {
  if (particle && token in PARTICLES) return PARTICLES[token];

  const results: string[] = [];
  const walk = (i: number, kana: string) => {
    if (results.length >= MAX_CANDIDATES) return;
    if (i >= token.length) {
      results.push(kana);
      return;
    }
    const char = token[i];
    const next = token[i + 1];
    if (char === "'") return walk(i + 1, kana);
    if (char === "-") return walk(i + 1, kana + CHOUON);
    if (char === "n") {
      if (next === "'") return walk(i + 2, kana + "ん");
      // nn before a vowel is ん + な-row ("konnichiwa", "zannen"); anywhere
      // else it is the IME's ん ("konnnichiha", "honn"). Hepburn marks the
      // other reading with an apostrophe: "kin'en".
      if (next === "n") return walk(isVowel(token[i + 2]) || token[i + 2] === "y" ? i + 1 : i + 2, kana + "ん");
      if (!isVowel(next) && next !== "y") return walk(i + 1, kana + "ん");
    }
    // Traditional Hepburn writes ん as "m" before b and p: "shimbun", "tempura".
    if (char === "m" && (next === "b" || next === "p")) return walk(i + 1, kana + "ん");
    // A doubled consonant is っ: "gakkou", "kitte", "maccha", and Hepburn "tch".
    if (!isVowel(char) && char !== "n" && (next === char || (char === "t" && token.startsWith("ch", i + 1)))) {
      return walk(i + 1, kana + "っ");
    }
    for (let length = Math.min(LONGEST_ROMAJI, token.length - i); length > 0; length--) {
      const spellings = ROMAJI_TO_KANA[token.slice(i, i + length)];
      if (!spellings) continue;
      const final = i + length === token.length && i > 0;
      const readings = final && token.slice(i, i + length) === "wa" ? [...spellings, "は"] : spellings;
      for (const reading of readings) walk(i + length, kana + reading);
      return;
    }
  };
  walk(0, "");
  return results;
}


/** Punctuation and spacing a typed answer may add, drop or type half-width. */
const ANSWER_NOISE = /[\s、。，．,.!?！？・:;：；「」『』()（）［］[\]"“”…〜~]/g;

/** Half-width kana and full-width Latin folded (NFKC), punctuation and spaces dropped. */
function normalizeTyped(text: string): string {
  return text.normalize("NFKC").toLowerCase().replace(ANSWER_NOISE, "");
}

/**
 * Hiragana with ー spelt out as the vowel it lengthens (コーヒー → こおひい), and ぢ, づ
 * merged with the じ, ず they sound like: Hepburn writes both "ji" and "zu", so
 * "tsuzuku" cannot say it means つづく.
 */
function phonetic(kana: string): string {
  let out = "";
  for (const char of toHiragana(kana).replaceAll("ぢ", "じ").replaceAll("づ", "ず")) {
    if (char === CHOUON) {
      const vowel = kanaToRomaji(out).slice(-1);
      out += SYLLABLES_BY_VOWEL[vowel] ?? CHOUON;
    } else {
      out += char;
    }
  }
  return out;
}


const ALL_KANA = /^[ぁ-ゖァ-ヺー]+$/;
const ROMAJI_INPUT = /^[a-zāīūēōâîûêô'’\s-]+$/;

/**
 * Every hiragana string the rōmaji `input` may stand for (canonical first), or
 * [] when it is not rōmaji. Spaces separate words; punctuation is ignored.
 * Accepts wāpuro input (nn and n' for ん, a doubled consonant for っ, "-" for ー,
 * "xtu"/"la" for small signs) as well as the corpus' Hepburn. Long vowels are
 * kept as typed ("koohii" こおひい, "ginkou" ぎんこう); a macron is read "oo".
 */
export function romajiKanaReadings(input: string): string[] {
  const text = input.normalize("NFKC").toLowerCase().replace(/’/g, "'").replace(/[、。，．,.!?！？]/g, " ").trim();
  if (!text || !ROMAJI_INPUT.test(text)) return [];

  let readings = [""];
  const tokens = text.split(/\s+/);
  for (const [index, token] of tokens.entries()) {
    const options = [...new Set(expandMacrons(token).flatMap((t) => readToken(t, index > 0)))];
    if (options.length === 0) return [];
    readings = readings.flatMap((prefix) => options.map((o) => prefix + o)).slice(0, MAX_CANDIDATES);
  }
  return readings;
}

/**
 * Grades a typed answer against a Japanese `expected` sentence.
 *
 * - Punctuation, spaces and character width never matter: "テレビを見ますか" is
 *   "テレビを見ますか。", ﾃﾚﾋﾞ is テレビ.
 * - Rōmaji is accepted when the expected answer is written in kana only, since
 *   then the kana *is* its reading; script (hiragana/katakana) cannot be typed
 *   in rōmaji, so it is not graded on that path. Long vowels must match as
 *   the kana spell them: "koohii" is コーヒー, "kouhii" is not.
 * - An expected answer with kanji needs the exact characters: the exercises
 *   carry no reading of their answer, so a kana or rōmaji spelling of it cannot
 *   be checked and is refused rather than guessed.
 */
export function matchesTypedAnswer(expected: string, answer: string): boolean {
  const target = normalizeTyped(expected);
  const typed = normalizeTyped(answer);
  if (!typed || !target) return false;
  if (typed === target) return true;

  if (!ALL_KANA.test(target)) return false;
  const reading = phonetic(target);
  return romajiKanaReadings(answer).some((kana) => phonetic(kana) === reading);
}
