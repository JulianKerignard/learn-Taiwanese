import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import { after, beforeEach, test } from "node:test";
import { openBrowser } from "./browser";

// The real client against the real database, with the HTTP routes between them played here.
const folder = mkdtempSync(join(tmpdir(), "sync-"));
process.env.DB_PATH = join(folder, "test.db");
const { getDb } = await import("@/lib/db");
const { progressRowsOf, readRows, saveProgressOf } = await import("@/lib/saved-progress");
const sync = await import("@/lib/sync");
after(() => {
  getDb().close();
  rmSync(folder, { recursive: true });
});

const STATUS = { ok: 200, outdated: 409, "too-large": 413, "unknown-account": 401 };
/** The account of the session cookie, which all the tabs of a browser share. */
let session = 0;
let online = true;
let saves = 0;

globalThis.fetch = async (url, init) => {
  if (!online) throw new TypeError("Failed to fetch");
  if (url === "/api/auth/me") return Response.json({ user: session ? { id: session, username: "x" } : null });
  const claimed = new Headers(init?.headers).get("x-account");
  if (claimed !== null && claimed !== String(session)) return Response.json({}, { status: 401 });
  if (url === "/api/progress/load") return Response.json(readRows(progressRowsOf(session)));
  saves++;
  const bytes = Buffer.from(await new Response(init!.body).arrayBuffer());
  const zipped = new Headers(init!.headers).get("content-encoding") === "gzip";
  const outcome = saveProgressOf(session, JSON.parse((zipped ? gunzipSync(bytes) : bytes).toString()));
  return Response.json({}, { status: STATUS[outcome.status] });
};

function account(): number {
  return Number(getDb().prepare("INSERT INTO users (username) VALUES (?)").run(`u${Math.random()}`).lastInsertRowid);
}

beforeEach(() => {
  online = true;
  saves = 0;
  session = account();
  openBrowser();
  sync.setConnected(false);
});

/** A browser of its own: what one device stores, another does not see. */
function device() {
  openBrowser();
  const { window, localStorage } = globalThis;
  return <T>(work: () => T): T => {
    Object.assign(globalThis, { window, localStorage });
    return work();
  };
}
const read = (name: string) => JSON.parse(localStorage.getItem(name) ?? "null");
const store = (name: string, value: unknown) => localStorage.setItem(name, JSON.stringify(value));
const card = (id: string, day = 1, lapses = 0) => ({
  id,
  repetitions: 1,
  lastReview: `2027-01-0${day}T12:00:00.000Z`,
  fsrs: { lapses, last_review: `2027-01-0${day}T12:00:00.000Z` },
});
const ids = (name = "taiwan-cards") => (read(name) ?? []).map((c: { id: string }) => c.id).sort();

test("two devices converge, in both editions, then have nothing left to send", async () => {
  const phone = device();
  const laptop = device();
  await phone(async () => {
    store("taiwan-cards", [card("a", 1, 1), card("b")]);
    store("japon-cards", [card("j")]);
    await sync.connectAccount(session);
  });
  await laptop(async () => {
    store("taiwan-cards", [card("a", 3), card("c")]);
    await sync.connectAccount(session);
    assert.deepEqual([ids(), ids("japon-cards")], [["a", "b", "c"], ["j"]]);
  });
  await phone(() => sync.syncDown());
  assert.equal(phone(() => localStorage.getItem("taiwan-cards"))!.length, laptop(() => localStorage.getItem("taiwan-cards"))!.length);
  saves = 0;
  await laptop(() => sync.syncDown());
  await phone(() => sync.syncDown());
  assert.equal(saves, 0);
});

test("an answer given while the server is down goes up once it is back", async () => {
  await sync.connectAccount(session);
  online = false;
  store("taiwan-mistakes", { 水: 1 });
  sync.scheduleSync("taiwan-mistakes");
  await sync.flushSync();
  assert.equal(sync.getSyncState().status, "error");
  online = true;
  await sync.flushSync();
  assert.equal(sync.getSyncState().status, "synced");
  assert.deepEqual(readRows(progressRowsOf(session)).mistakes, { 水: 1 });
});

test("a reset empties the other devices too, and nothing brings the data back", async () => {
  const phone = device();
  const laptop = device();
  for (const on of [phone, laptop]) {
    await on(async () => {
      store("taiwan-cards", [card("a")]);
      store("japon-cards", [card("j")]);
      await sync.connectAccount(session);
    });
  }
  await phone(() => sync.resetEdition("taiwan"));
  await laptop(async () => {
    // Saved before the laptop hears of the reset.
    sync.scheduleSync("taiwan-cards");
    await sync.flushSync();
    assert.deepEqual([ids(), ids("japon-cards")], [[], ["j"]]);
    // What is studied after it counts.
    store("taiwan-cards", [card("b")]);
    sync.scheduleSync("taiwan-cards");
    await sync.flushSync();
  });
  await phone(async () => {
    await sync.syncDown();
    assert.deepEqual(ids(), ["b"]);
  });
});

test("a reset the account refuses erases nothing", async () => {
  store("taiwan-cards", [card("a")]);
  await sync.connectAccount(session);
  online = false;
  await assert.rejects(sync.resetEdition("taiwan"));
  assert.deepEqual(ids(), ["a"]);
});

test("what was studied before signing in joins an account that was once reset, even if the first pull fails", async () => {
  await sync.connectAccount(session);
  await sync.resetEdition("taiwan");
  device();
  store("taiwan-cards", [card("a")]);
  online = false;
  assert.equal(await sync.connectAccount(session), false);
  online = true;
  await sync.connectAccount(session);
  assert.deepEqual(ids(), ["a"]);
});

test("two accounts in one browser never mix, and each finds its data again", async () => {
  const [one, two] = [session, account()];
  store("taiwan-cards", [card("one")]);
  await sync.connectAccount(one);
  store("taiwan-cards", [card("one"), card("one-offline")]);
  session = two;
  await sync.connectAccount(two);
  assert.deepEqual(ids(), []);
  store("taiwan-cards", [card("two")]);
  session = one;
  await sync.connectAccount(one);
  assert.deepEqual(ids(), ["one", "one-offline"]);
  assert.deepEqual(readRows(progressRowsOf(two)).cards, undefined);
});

test("a tab that missed the change of account saves nothing into the new one", async () => {
  await sync.connectAccount(session);
  session = account();
  store("taiwan-cards", [card("a")]);
  sync.scheduleSync("taiwan-cards");
  await sync.flushSync();
  assert.equal(await sync.syncDown(), false);
  assert.deepEqual(progressRowsOf(session), []);
  assert.deepEqual(ids(), ["a"]);
});

test("no room to change accounts: nothing moves", async () => {
  store("taiwan-cards", [card("one")]);
  store("japon-cards", [card("j")]);
  await sync.connectAccount(session);
  const before = { ...Object.fromEntries(["taiwan-cards", "japon-cards", "sync-owner"].map((k) => [k, localStorage.getItem(k)])) };
  session = account();
  const { setItem } = localStorage;
  let left = 1;
  localStorage.setItem = (key, value) => {
    if (key.startsWith("account-") && left-- <= 0) throw new Error("QuotaExceededError");
    setItem(key, value);
  };
  assert.equal(await sync.connectAccount(session), false);
  for (const [key, value] of Object.entries(before)) assert.equal(localStorage.getItem(key), value);
  assert.match(sync.getSyncState().message!, /plus de place/);
});

test("a pull that does not fit says so, and does not stop the other keys", async () => {
  saveProgressOf(session, { cards: [card("a")], mistakes: { 水: 1 } });
  const { setItem } = localStorage;
  localStorage.setItem = (key, value) => {
    if (key === "taiwan-cards") throw new Error("QuotaExceededError");
    setItem(key, value);
  };
  store("taiwan-speed-record", 7);
  await sync.connectAccount(session);
  assert.deepEqual(read("taiwan-mistakes"), { 水: 1 });
  assert.equal(readRows(progressRowsOf(session)).speed_record, 7);
  assert.match(sync.getSyncState().message!, /plus de place/);
});

test("the server: one key too large leaves the others saved, an unreadable row is replaced", () => {
  const outcome = saveProgressOf(session, { cards: [{ id: "a", front: "水".repeat(800_000) }], mistakes: { 水: 1 } });
  assert.equal(outcome.status, "too-large");
  assert.deepEqual(readRows(progressRowsOf(session)), { mistakes: { 水: 1 } });

  getDb().prepare("UPDATE user_data SET data = '{\"水' WHERE user_id = ?").run(session);
  assert.deepEqual(readRows(progressRowsOf(session)), {});
  saveProgressOf(session, { mistakes: { 火: 2 } });
  assert.deepEqual(readRows(progressRowsOf(session)), { mistakes: { 火: 2 } });
  assert.equal(saveProgressOf(999_999, { mistakes: {} }).status, "unknown-account");
});

test("the server ignores keys it does not know", () => {
  assert.deepEqual(saveProgressOf(session, { evil: 1, mistakes: null }), { status: "ok", saved: 0 });
  assert.deepEqual(progressRowsOf(session), []);
});
