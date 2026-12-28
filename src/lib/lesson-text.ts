// The prose of a lesson. The corpus writes it as plain text: blank lines, "- "
// and "1. " at the start of a line, and sentence patterns inside sentences
// ("Question sur le futur : 會 + verbe + 嗎.").

import { hasNative } from "@/lib/exercises";

/** One part of a sentence pattern: a word to write as it is, or the role of what goes there. */
export interface PatternPiece {
  text: string;
  native: boolean;
  /** What the corpus adds between parentheses: a reading, a meaning, an example. */
  gloss?: string;
  /** Between this piece and the one before. */
  join?: string;
}

export type LessonBlock =
  | { kind: "text"; text: string }
  | { kind: "pattern"; pieces: PatternPiece[] }
  | { kind: "list"; items: { number?: number; text: string }[] };

const ITEM = /^(?:[-•]|(\d+)[.)])\s+(.+)$/;

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** 在, 〜てもいいです, A 比 B, V得/V不: the words of the pattern, with letters for what they join. */
const isWord = (text: string) => hasNative(text) && !/[a-zà-ÿ]{2}|[,()]/.test(text) && [...text].length <= 14;
/** sujet, partie du corps, [forme dictionnaire], (agent), verbe/adjectif: a name, not a piece of a sentence. */
const isRole = (text: string) =>
  !hasNative(text) &&
  /^(?!(?:il|on|la|le) )(?:\([^()]+\)|[\p{L}\d[][^()]*)$/iu.test(text) &&
  !text.includes(" pour ") &&
  text.length <= 34 &&
  text.split(" ").length <= 4;

function parsePattern(text: string): PatternPiece[] | null {
  // " + " between parentheses belongs to a gloss.
  const parts = text.split(/(\s\+\s(?![^()]*\))|，\s?)/);
  if (!parts.some((part) => part.trim() === "+")) return null;
  const pieces: PatternPiece[] = [];
  for (let i = 0; i < parts.length; i += 2) {
    const [, word, gloss] = parts[i].trim().match(/^(.+?)(?:\s\(([^()]+)\))?$/) ?? [];
    if (!word || !(isWord(word) || isRole(word))) return null;
    pieces.push({ text: word, native: hasNative(word), gloss, join: parts[i - 1]?.trim() });
  }
  return pieces.some((piece) => piece.native) ? pieces : null;
}

/** Sets a pattern the paragraph states apart from what it says about it. */
function parseParagraph(text: string): LessonBlock[] {
  const parts = text.split(/(\s:\s|\s=\s|\s→\s|\s—\s|(?<!\.)\.(?:\s|$))/);
  for (let i = 0; i < parts.length; i += 2) {
    // What follows an arrow is a step of a derivation, not a pattern.
    const pieces = parts[i - 1]?.trim() === "→" ? null : parsePattern(parts[i].trim());
    const before = parts.slice(0, i).join("").replace(/\s—\s$/, "").trim();
    // Nor is what stands inside parentheses still open.
    if (!pieces || before.split("(").length !== before.split(")").length) continue;
    let after = parts.slice(i + 2).join("").trim();
    // The parentheses that close a pattern may be about the whole of it: "A 比 B + adjectif (A est plus [adj] que B)".
    const last = pieces[pieces.length - 1];
    if (last.gloss?.includes(" + ") || (!last.native && last.gloss && last.gloss.split(" ").length > 2)) {
      after = `${last.gloss}. ${capitalize(after)}`.trim();
      delete last.gloss;
    }
    return [
      ...(before ? [{ kind: "text", text: before } as const] : []),
      { kind: "pattern", pieces },
      ...(after ? parseParagraph(capitalize(after)) : []),
    ];
  }
  return [{ kind: "text", text }];
}

export function parseLessonText(source: string, { patterns = true } = {}): LessonBlock[] {
  const blocks: LessonBlock[] = [];
  let list: { number?: number; text: string }[] | null = null;
  for (const line of source.split("\n").map((l) => l.trim())) {
    const [, number, item] = line.match(ITEM) ?? [];
    if (item) {
      if (!list) blocks.push({ kind: "list", items: (list = []) });
      list.push({ number: number ? Number(number) : undefined, text: item });
      continue;
    }
    list = null;
    if (line) blocks.push(...(patterns ? parseParagraph(line) : [{ kind: "text", text: line } as const]));
  }
  return blocks;
}
