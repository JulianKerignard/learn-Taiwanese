// Each pair of tones holds words that are said with these two tones. That the
// pinyin agrees with the zhuyin is checked in zhuyin.mjs, with every other word.

import { load } from "../corpus.mjs";
import { err } from "./report.mjs";

const MARKS = { "ˊ": 2, "ˇ": 3, "ˋ": 4, "˙": 0 };
/** An unmarked syllable is in the first tone. */
const toneOf = (syllable) => Object.entries(MARKS).find(([mark]) => syllable.includes(mark))?.[1] ?? 1;

export async function checkTonePairs() {
  const { tonePairs } = await load("tone-pairs");
  const pairOf = new Map();
  for (const { id, tone1, tone2, words } of tonePairs) {
    for (const { native, romanization, reading } of words) {
      const tones = reading.trim().split(/\s+/).map(toneOf);
      const label = `${id} ${native} (${romanization})`;
      if (tones.length !== 2 || [...native].length !== 2) {
        err("tone-pairs", `${label}: ${tones.length} syllabe(s) et ${[...native].length} caractère(s) dans une paire de tons`);
      } else if (tones[0] !== tone1 || tones[1] !== tone2) {
        err("tone-pairs", `${label}: prononce ${tones[0]}+${tones[1]} mais rangé dans ${tone1}+${tone2}`);
      }
      if (pairOf.has(native)) err("tone-pairs", `${native} déclaré dans ${pairOf.get(native)} et dans ${id}`);
      pairOf.set(native, id);
    }
  }
  return `Tons : ${tonePairs.length} paires`;
}
