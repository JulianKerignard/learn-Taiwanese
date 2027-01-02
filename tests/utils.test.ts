import assert from "node:assert/strict";
import { test } from "node:test";
import { formatClock, formatDuration, localDayKey, shiftedDayKey, shuffleArray, splitListening } from "@/lib/utils";

test("local days step over clock changes, months and years", (t) => {
  const zone = process.env.TZ;
  t.after(() => (zone === undefined ? delete process.env.TZ : (process.env.TZ = zone)));
  process.env.TZ = "Europe/Paris";
  // 23:30 UTC is already the next day in Paris.
  assert.equal(localDayKey(new Date("2027-01-01T23:30:00Z")), "2027-01-02");
  // 31 October 2027 lasts 25 hours: 24 hours before its last half hour is still the 31st.
  assert.equal(shiftedDayKey(-1, new Date(2027, 9, 31, 23, 30)), "2027-10-30");
  // 28 March 2027 lasts 23 hours: 24 hours before the 29th at 0:30 is the 27th.
  assert.equal(shiftedDayKey(-1, new Date(2027, 2, 29, 0, 30)), "2027-03-28");
  assert.equal(shiftedDayKey(1, new Date(2027, 11, 31, 8)), "2028-01-01");
  // Clocks change at midnight in Santiago: that day starts at 1:00.
  process.env.TZ = "America/Santiago";
  assert.equal(shiftedDayKey(1, new Date(2027, 8, 4, 12)), "2027-09-05");
});

test("a shuffle gives every order the same chance, and leaves its input alone", (t) => {
  const source = ["a", "b", "c", "d"];
  const orders = new Set<string>();
  // Every draw the three steps can make: 4 × 3 × 2, each its own order.
  for (let i = 0; i < 24; i++) {
    const draws = [(i % 4) / 4, (Math.floor(i / 4) % 3) / 3, Math.floor(i / 12) / 2];
    t.mock.method(Math, "random", () => draws.shift()! + 0.01);
    orders.add(shuffleArray(source).join(""));
    t.mock.restoreAll();
  }
  assert.equal(orders.size, 24);
  assert.equal(source.join(""), "abcd");
});

test("a listening question: what is said, what is asked", () => {
  assert.deepEqual(splitListening("Écoute : 「你好。」— Que dit-il ?"), { spoken: "你好。", prompt: "Que dit-il ?" });
  assert.deepEqual(splitListening("你好"), { spoken: "你好", prompt: null });
});

test("time taken, time left", () => {
  assert.deepEqual([0, 45, 60, 725].map((s) => formatDuration(s).replace(/\u00a0/g, "_")), ["0_s", "45_s", "1_min", "12_min 5_s"]);
  assert.equal(formatClock(245), "4:05");
});
