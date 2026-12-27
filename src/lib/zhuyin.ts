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
