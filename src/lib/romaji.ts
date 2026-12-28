import { kanaToRomaji, splitKana } from "./kana";

/** Signs that are not read as they are spelt when they are particles. */
const PARTICLES: Record<string, string> = { は: "wa", へ: "e", を: "o" };

/**
 * A sentence's rōmaji cut into what each piece of it sounds like: ["わたし", "は"]
 * and "watashi wa" give ["watashi", "wa"]. Cut from the sentence's own rōmaji,
 * not computed: nothing in the kana tells a は that is a particle. "" for
 * punctuation; null when the two do not match.
 *
 * `kana` holds the pieces as they are read: the furigana of a kanji, not the kanji.
 */
export function romajiPieces(kana: string[], romanization: string): string[] | null {
  let rest = romanization.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  const pieces = kana.map((piece) => {
    let sounds = "";
    for (const unit of splitKana(piece)) {
      // っ is the consonant it doubles, ー the vowel it holds.
      const readings = /^[っッー]$/.test(unit) ? [rest.slice(0, 1)] : [kanaToRomaji(unit), PARTICLES[unit], unit.toLowerCase()];
      const sound = readings.find((reading) => reading && rest.startsWith(reading)) ?? "";
      sounds += sound;
      rest = rest.slice(sound.length);
    }
    return sounds;
  });
  return rest === "" ? pieces : null;
}
