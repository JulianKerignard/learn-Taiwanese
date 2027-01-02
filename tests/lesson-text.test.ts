import assert from "node:assert/strict";
import { test } from "node:test";
import { parseLessonText } from "@/lib/lesson-text";

test("paragraphs and lists", () => {
  assert.deepEqual(parseLessonText("Deux tons :\n\n- haut\n- bas\nPuis :\n1. écouter\n2) redire"), [
    { kind: "text", text: "Deux tons :" },
    { kind: "list", items: [{ number: undefined, text: "haut" }, { number: undefined, text: "bas" }] },
    { kind: "text", text: "Puis :" },
    { kind: "list", items: [{ number: 1, text: "écouter" }, { number: 2, text: "redire" }] },
  ]);
});

test("a sentence pattern is set apart from what is said of it", () => {
  const blocks = parseLessonText("Question sur le futur : 會 + verbe + 嗎. on répond par 會.");
  assert.deepEqual(blocks.map((b) => (b.kind === "pattern" ? b.pieces.map((p) => `${p.native ? "*" : ""}${p.text}`) : b)), [
    { kind: "text", text: "Question sur le futur :" },
    ["*會", "verbe", "*嗎"],
    { kind: "text", text: "On répond par 會." },
  ]);
});

test("a gloss stays with its piece", () => {
  const [block] = parseLessonText("lieu + で (particule) + verbe");
  assert.ok(block.kind === "pattern");
  assert.deepEqual(block.pieces.map((p) => p.gloss), [undefined, "particule", undefined]);
});

test("an addition in French, or a text that wants none, is no pattern", () => {
  assert.equal(parseLessonText("sujet + verbe + complément")[0].kind, "text");
  assert.equal(parseLessonText("會 + verbe", { patterns: false })[0].kind, "text");
});
