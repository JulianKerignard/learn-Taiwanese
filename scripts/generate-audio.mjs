// Pre-generate audio files for everything the app speaks, for one edition
// Usage: npm run generate-audio:zh | generate-audio:ja   (--dry-run: count only)
//
// Every text found here plays from a static file; anything missed is voiced
// on the fly by /api/tts, which is slower and, on iOS, falls back to the
// browser's voice whenever the network delay outlives the tap.
// Requires: edge-tts-universal (already in project dependencies)

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, resolve } from "node:path";
import { EdgeTTS } from "edge-tts-universal";
import { parseFactWord } from "../src/lib/fact-word.ts";
import { lessonLine } from "../src/lib/kana.ts";
import { LANGUAGES } from "../src/lib/language.ts";
import { LANG, allUnits, gradedTexts, isZh, lessons, load } from "./corpus.mjs";

const VOICE = { zh: "zh-TW-HsiaoChenNeural", ja: "ja-JP-NanamiNeural" }[LANG];
const AUDIO_DIR = resolve("public", "audio", LANG);
/** Spoken by a page rather than written in the corpus: the five "ma" of the tones (ToneScore.tsx). */
const EXTRAS = isZh ? ["媽", "麻", "馬", "罵", "嗎", "媽媽罵馬嗎？"] : [];
const RATE = "-15%";
const DELAY_MS = 200;

// ── Every text a button can say ───────────────────────────────────────

/** The fields an AudioButton reads: a word, a sentence, a word's example, a sign of the kana course. */
const SPOKEN_FIELDS = ["term", "native", "sentence", "char"];
/** Only the language being learned is voiced: a French label must not reach the voice. */
const SPEAKABLE = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/;
/** っ, ッ and ー are not syllables: the course never speaks them alone. */
const SILENT = new Set(["っ", "ッ", "ー"]);

/** A listening question is heard when it is all target language, speakers ("A:") aside. */
const isHeard = ({ type, question }) => type === "listen" && !/[A-Za-zÀ-ÿ]/.test(question.replace(/\b[A-Z]\s*[:：]/g, ""));

async function collectTexts() {
  const texts = new Set();
  const add = (text) => {
    const spoken = typeof text === "string" ? text.trim() : "";
    if (SPEAKABLE.test(spoken) && !SILENT.has(spoken)) texts.add(spoken);
  };
  const addFields = (value) => {
    if (!value || typeof value !== "object") return;
    for (const field of SPOKEN_FIELDS) add(value[field]);
    Object.values(value).forEach(addFields);
  };

  const { mockTests } = await load("tests/index");
  const { funFacts } = await load("funfacts");
  addFields([allUnits, lessons, gradedTexts, mockTests]);
  for (const { exercises } of mockTests.flatMap((test) => test.sections)) {
    for (const exercise of exercises) if (isHeard(exercise)) add(exercise.question);
  }
  // The word of each anecdote, as its page speaks it.
  for (const { native } of funFacts) if (native) add(parseFactWord(native).spoken);

  if (isZh) {
    addFields(await load("tone-pairs"));
  } else {
    const { kana, kanaLessons, kanaWords } = await load("kana");
    addFields([kana, kanaWords]);
    // The line of signs to learn next, said in one go on the home page.
    for (const lesson of kanaLessons) add(lessonLine(lesson, kana, 5));
    // The accent page also says each word with が after it: a voice that falls
    // past the last mora is only heard there.
    const { accentGroups, minimalPairs } = await load("pitch-accent");
    addFields([accentGroups, minimalPairs]);
    for (const { term } of [...accentGroups.flatMap((g) => g.words), ...minimalPairs.flatMap((p) => p.senses)]) add(`${term}が`);
  }

  for (const { code, farewell } of Object.values(LANGUAGES)) if (code === LANG) add(farewell.term);
  EXTRAS.forEach(add);
  return [...texts].sort();
}

// ── Hash function for filenames ───────────────────────────────────────

function hash(text) {
  return createHash("md5").update(text).digest("hex").slice(0, 10);
}

// ── Main ──────────────────────────────────────────────────────────────

/**
 * edge-tts-universal never settles when its connection is refused, and Node
 * then leaves quietly with a success. The timer keeps it here, and says so.
 */
const TIMEOUT_MS = 15000;
const GIVE_UP_AFTER = 5;

function withTimeout(work) {
  let timer;
  const expired = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error("no answer from Edge TTS")), TIMEOUT_MS);
  });
  return Promise.race([work, expired]).finally(() => clearTimeout(timer));
}

async function main() {
  mkdirSync(AUDIO_DIR, { recursive: true });

  const texts = await collectTexts();
  console.log(`Found ${texts.length} unique texts to voice (${LANG})\n`);

  const manifest = {};
  // Load existing manifest to preserve entries for files already on disk
  const manifestPath = join(AUDIO_DIR, "manifest.json");
  if (existsSync(manifestPath)) {
    try {
      const existing = JSON.parse(readFileSync(manifestPath, "utf-8"));
      Object.assign(manifest, existing);
    } catch {
      // ignore corrupt manifest
    }
  }

  if (process.argv.includes("--dry-run")) {
    const missing = texts.filter((t) => !existsSync(join(AUDIO_DIR, `${hash(t)}.mp3`)));
    console.log(`${missing.length} to generate:`, missing.slice(0, 20).join(" / "));
    return;
  }

  let generated = 0;
  let skipped = 0;
  let failed = 0;
  let inARow = 0;

  for (const text of texts) {
    const h = hash(text);
    const filename = `${h}.mp3`;
    const filepath = join(AUDIO_DIR, filename);

    // Skip if file already exists on disk (idempotent)
    if (existsSync(filepath)) {
      manifest[text] = filename;
      skipped++;
      continue;
    }

    try {
      const tts = new EdgeTTS(text, VOICE, { rate: RATE });
      const result = await withTimeout(tts.synthesize());
      const buffer = Buffer.from(await result.audio.arrayBuffer());
      writeFileSync(filepath, buffer);
      manifest[text] = filename;
      generated++;
      inARow = 0;
      process.stdout.write(
        `\r  Generated: ${generated} | Cached: ${skipped} | Failed: ${failed} | Total: ${texts.length}`
      );
      // Delay to avoid rate limiting
      await new Promise((r) => setTimeout(r, DELAY_MS));
    } catch (err) {
      failed++;
      console.error(`\n  Failed: "${text}" — ${err.message}`);
      if (++inARow === GIVE_UP_AFTER) {
        console.error(`\n  ${GIVE_UP_AFTER} failures in a row: the voice service is refusing us, giving up.`);
        break;
      }
    }
  }

  // Write manifest
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

  console.log(`\n\nDone!`);
  console.log(`  Generated: ${generated}`);
  console.log(`  Cached (skipped): ${skipped}`);
  console.log(`  Failed: ${failed}`);
  console.log(`  Total in manifest: ${Object.keys(manifest).length}`);
  console.log(`  Output: ${AUDIO_DIR}/`);
  // Nothing at all could be voiced: the run must not pass for a success.
  if (failed > 0 && generated === 0) process.exit(1);
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
