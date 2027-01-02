// Cuts the two handwritings to the characters the app writes: the files of
// src/fonts/iansui/ and src/fonts/klee-one/, and the stylesheet that names them.
//
// Google serves each face in some 120 slices, cut for the web at large. Seven
// characters of the navigation drew five files of 70 KB, and the rules alone
// outweighed the rest of the stylesheet. Here the cut follows the pages: what
// every page shows, then the titles of the index pages, the signs of the units,
// the characters found everywhere, and the rest as the course brings it. A page
// loads the few files it needs, and its first screen one to five.
//
//   npm run generate-fonts
//
// Needs network access to Google Fonts, which hands back a font holding exactly
// the text it is asked for. Both faces are under the SIL Open Font License.
// Re-run it after adding vocabulary: `npm run validate` warns about characters
// that no file holds, which the reader's system draws in the meantime.

import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LANGUAGES } from "../src/lib/language.ts";

const FONTS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src/fonts");

const FACES = {
  zh: { family: "Iansui", weight: 400, dir: "iansui", query: "Iansui" },
  ja: { family: "Klee One", weight: 600, dir: "klee-one", query: "Klee+One:wght@600" },
};

/**
 * Characters per file: smaller cuts fit a page more closely, and cost it more
 * requests. From 60 to 32, a unit and the dictionary load a fifth less, in four more files.
 */
const SLICE = 32;
/** Found in this share of the units and lessons, a character is everyone's. */
const COMMON = 0.2;

/** Everything Archivo leaves to the characters' face: Han, kana, zhuyin and its tone marks, full-width signs. */
const NATIVE = /[\u02c7\u02ca\u02cb\u02d9\u2e80-\u2fdf\u3001-\u30ff\u3105-\u312f\u3400-\u9fff\uff01-\uff60]/g;
const native = (value) => (typeof value === "string" ? value : JSON.stringify(value) ?? "").match(NATIVE) ?? [];

const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => String.fromCodePoint(from + i));
const ZHUYIN = [...range(0x3105, 0x3129), ..."ˇˊˋ˙"];
const KANA = [...range(0x3041, 0x3096), ...range(0x30a1, 0x30fc)];
const PUNCTUATION = [..."。、，！？「」『』（）：；・〜"];
/** What the pen writes beside the characters: a mark ("18 / 20"), then "N5" or "T恤". Never the space, which would call the file everywhere. */
const FIGURES = [..."0123456789/?!+-.,:%"];
const LETTERS = [...range(0x21, 0x7e), ..."àâçèéêëîïôùûÀÉœ’—…"];
/** Written by the pages themselves, outside the data and the registry: the quiz's seconds, the names of the accents. */
const PAGES = { zh: "秒語習日得優", ja: "秒尾板語習日得優" };

/** The characters of an edition, in the groups the files are cut from. */
export async function characterGroups(code) {
  const load = async (name) => import(`../src/data/${code}/${name}.ts`);
  const [{ allUnits, chapters, levels }, { lessons }, { gradedTexts }, { mockTests }, { funFacts, categories }] =
    await Promise.all(["course/index", "lessons", "readings", "tests/index", "funfacts"].map(load));
  const others = await Promise.all((code === "zh" ? ["tone-pairs"] : ["pitch-accent", "kana", "kanji"]).map(load));
  const language = Object.values(LANGUAGES).find((l) => l.code === code);

  const documents = [...allUnits, ...lessons];
  const spread = new Map();
  for (const document of documents) for (const c of new Set(native(document))) spread.set(c, (spread.get(c) ?? 0) + 1);
  const common = [...spread].filter(([, n]) => n >= COMMON * documents.length).sort((a, b) => b[1] - a[1]);

  const { signs, navGlyphs, marks, nameNative, farewell } = language;
  const titles = [...lessons, ...gradedTexts, ...chapters, ...levels, ...mockTests].map(({ title, titleNative, icon }) => [title, titleNative, icon]);
  return [
    [...native([signs, navGlyphs, marks, nameNative, farewell.term, Object.values(LANGUAGES).map((l) => l.glyph)]), ...PAGES[code], ...PUNCTUATION, ...(code === "zh" ? ZHUYIN : [])],
    FIGURES,
    LETTERS,
    code === "ja" ? KANA : [],
    native(titles),
    native(allUnits.map((unit) => unit.icon)),
    common.map(([c]) => c),
    native(allUnits.map((unit) => unit.titleNative)),
    native([documents, gradedTexts, mockTests, funFacts, categories, others]),
  ];
}

/** The characters the committed files of an edition hold. */
export async function drawnCharacters(code) {
  const css = await readFile(path.join(FONTS, `${FACES[code].dir}.css`), "utf8");
  return new Set(
    [...css.matchAll(/unicode-range: ([^;]+);/g)].flatMap(([, ranges]) =>
      ranges.split(", ").flatMap((r) => {
        const [from, to = from] = r.slice(2).split("-").map((hex) => parseInt(hex, 16));
        return range(from, to);
      })
    )
  );
}

function unicodeRange(characters) {
  const points = characters.map((c) => c.codePointAt(0)).sort((a, b) => a - b);
  const runs = [];
  for (const p of points) {
    if (runs.at(-1)?.[1] === p - 1) runs.at(-1)[1] = p;
    else runs.push([p, p]);
  }
  const hex = (p) => p.toString(16).toUpperCase();
  return runs.map(([from, to]) => `U+${hex(from)}${to > from ? `-${hex(to)}` : ""}`).join(", ");
}

/** A browser's name in the request: Google picks the format by it, and hands an unknown client a TrueType file. */
const BROWSER = { "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36" };

async function fetchSlice({ query }, characters) {
  const url = `https://fonts.googleapis.com/css2?family=${query}&text=${encodeURIComponent(characters.join(""))}`;
  const css = await (await fetch(url, { headers: BROWSER })).text();
  const file = css.match(/url\((https:[^)]+)\) format\('woff2'\)/)?.[1];
  if (!file) throw new Error(`Google Fonts n'a pas rendu de woff2 pour ${characters.join("")} : ${css.slice(0, 200)}`);
  return Buffer.from(await (await fetch(file)).arrayBuffer());
}

async function generate(code) {
  const face = FACES[code];
  const seen = new Set();
  const slices = [];
  for (const [i, group] of (await characterGroups(code)).entries()) {
    const fresh = [...new Set(group)].filter((c) => !seen.has(c));
    fresh.forEach((c) => seen.add(c));
    // The first four groups are read whole or not at all: one file each.
    const size = i < 4 ? fresh.length : SLICE;
    for (let at = 0; at < fresh.length; at += size) slices.push(fresh.slice(at, at + size));
  }

  const dir = path.join(FONTS, face.dir);
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });
  const rules = [];
  let bytes = 0;
  for (const [i, characters] of slices.entries()) {
    const name = `${String(i + 1).padStart(2, "0")}.woff2`;
    const file = await fetchSlice(face, characters);
    bytes += file.length;
    await writeFile(path.join(dir, name), file);
    rules.push(`@font-face {
  font-family: "${face.family}";
  src: url("./${face.dir}/${name}") format("woff2");
  font-weight: ${face.weight};
  font-display: swap;
  unicode-range: ${unicodeRange(characters)};
}`);
  }
  await writeFile(path.join(FONTS, `${face.dir}.css`), `/* GENERATED FILE: npm run generate-fonts */\n\n${rules.join("\n\n")}\n`);
  console.log(`${face.family} : ${seen.size} caractères, ${slices.length} fichiers, ${Math.round(bytes / 1024)} Ko.`);
}

// CLI only: the validator imports the two readers above.
if (process.argv[1] === fileURLToPath(import.meta.url)) for (const code of Object.keys(FACES)) await generate(code);
