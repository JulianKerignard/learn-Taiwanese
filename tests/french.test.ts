import assert from "node:assert/strict";
import { test } from "node:test";
import { count, delay, duration, fullDate, list, longDay, senses, shortWeekday, typeset } from "@/lib/french";

/** Non-breaking spaces made visible. */
const shown = (text: string) => text.replace(/[\u00a0\u202f]/g, "_");
const MINUTE = 60_000;
const DAY = 1440 * MINUTE;

test("zero and one take the singular, and no figure is cut from its noun", () => {
  assert.deepEqual([0, 1, 2].map((n) => shown(count(n, "carte"))), ["0_carte", "1_carte", "2_cartes"]);
  assert.equal(shown(count(1200, "jamais vue", "jamais vues")), "1_200_jamais vues");
});

test("a list ends with « et »", () => {
  assert.deepEqual([[], ["a"], ["a", "b"], ["a", "b", "c"]].map(list), ["", "a", "a et b", "a, b et c"]);
});

test("durations and delays", () => {
  assert.deepEqual([0, 59, 60, 65].map((n) => shown(duration(n))), ["0_min", "59_min", "1_h", "1_h_05"]);
  assert.deepEqual(
    [10 * MINUTE, DAY / 2, DAY, 44 * DAY, 45 * DAY, 344 * DAY, 345 * DAY, 800 * DAY].map((ms) => shown(delay(ms))),
    ["10_min", "1_jour", "1_jour", "44_jours", "2_mois", "11_mois", "1_an", "2_ans"]
  );
});

test("a day key is written as that day in every time zone", (t) => {
  const zone = process.env.TZ;
  t.after(() => (zone === undefined ? delete process.env.TZ : (process.env.TZ = zone)));
  for (process.env.TZ of ["Pacific/Kiritimati", "Europe/Paris", "Pacific/Pago_Pago"]) {
    assert.equal(longDay("2027-01-01"), "vendredi 1er janvier");
    assert.equal(fullDate("2026-12-21"), "21 décembre 2026");
    assert.equal(shortWeekday("2027-03-28"), "dim");
  }
});

test("typeset keeps French punctuation with its word", () => {
  assert.equal(shown(typeset("L'eau : « oui » ! Le HSK 1 — et le JLPT N5")), "L’eau_: «_oui_»_! Le HSK_1_— et le JLPT_N5");
});

test("senses compares meanings without articles nor notes", () => {
  assert.deepEqual(senses("L'amour (familial), les amis / une gare ; le"), ["amour", "amis", "gare", "le"]);
});
