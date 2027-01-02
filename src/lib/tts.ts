// Pre-generated audio (instant) → Edge TTS API (high quality) → Web Speech API fallback
//
// Playback goes through one long-lived Web Audio context rather than a fresh
// <audio> element per clip. Three cuts came from the old way:
// - the output device woke up for every clip (phones, Bluetooth headsets) and
//   swallowed the first syllable;
// - iOS refuses <audio>.play() once a fetch has broken the tap's user
//   activation, so every clip voiced on the fly fell back to the robotic Web
//   Speech voice, which itself clips;
// - a slow clip could arrive after a newer one had started and cut it off.
// The context is resumed synchronously inside the tap, stays open afterwards,
// and every request carries a number: a clip only plays if it is still the
// latest one asked for.

import { currentLanguage, currentLanguageCode } from "@/lib/language";
import { getSettings } from "@/lib/storage";

/**
 * Settles the promise of whatever is playing now. A stopped source or a paused
 * <audio> does not always report it, so without this an interrupted clip never
 * resolved and its AudioButton stayed pulsing and unclickable for good.
 */
let settleCurrent: (() => void) | null = null;

function track(settle: () => void): () => void {
  let done = false;
  const once = () => {
    if (done) return;
    done = true;
    if (settleCurrent === once) settleCurrent = null;
    settle();
  };
  settleCurrent = once;
  return once;
}

/** Bumped by every speak(): a clip whose number is stale was superseded and must not play. */
let requestId = 0;

// ── Web Audio player ──────────────────────────────────────────────────

type AudioContextCtor = typeof AudioContext;
type AudioSessionNavigator = Navigator & { audioSession?: { type: string } };

let context: AudioContext | null = null;
let currentSource: AudioBufferSourceNode | null = null;
let currentElement: HTMLAudioElement | null = null;

/** Where the page can choose between its own sound and the music of another app: Safari, from 16.4. */
export const canMixWithMusic = (): boolean => typeof navigator !== "undefined" && "audioSession" in navigator;

/**
 * "ambient", unless the learner chose otherwise, plays over the music of other
 * apps, and the ring/silent switch mutes it; "playback" stops that music and is
 * heard whatever the switch says. iOS has no type that does both. Set before each sound: the setting may have changed.
 */
function chooseSession(): void {
  const session = (navigator as AudioSessionNavigator).audioSession;
  const type = getSettings().mixWithMusic === false ? "playback" : "ambient";
  if (!session || session.type === type) return;
  try {
    session.type = type;
  } catch {
    // read-only or unsupported: keep the default
  }
}

function audioContext(): AudioContext | null {
  chooseSession();
  if (context) return context;
  const Ctor: AudioContextCtor | undefined =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioContextCtor }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    context = new Ctor();
  } catch {
    return null;
  }
  return context;
}

/**
 * A clip that plays on its own — a listening question as it appears — has no
 * tap of its own to resume the context in, so any tap or key press on the page
 * does it. On the release of the finger: browsers do not count its landing as
 * a gesture. And for good, not once: a phone suspends the context again when it
 * is locked or takes a call.
 */
function unlock(): void {
  const ctx = audioContext();
  if (ctx && ctx.state !== "running") ctx.resume().catch(() => {});
}

const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** False for a context that says it runs while its clock stands still, as iOS leaves some: nothing would come out. */
async function ticks(ctx: AudioContext): Promise<boolean> {
  const from = ctx.currentTime;
  for (let i = 0; i < 6; i++) {
    await pause(50);
    if (ctx.currentTime > from) return true;
  }
  return false;
}

/** Gives up a context that no longer plays: the next tap opens a new one. */
function dropContext(ctx: AudioContext): void {
  if (context !== ctx) return;
  context = null;
  ctx.close().catch(() => {});
}

if (typeof window !== "undefined") {
  for (const gesture of ["pointerup", "touchend", "click", "keydown"]) {
    window.addEventListener(gesture, unlock, { capture: true, passive: true });
  }
  document.addEventListener("visibilitychange", () => {
    const ctx = context;
    if (document.visibilityState !== "visible" || ctx?.state !== "running") return;
    void ticks(ctx).then((alive) => {
      if (!alive) dropContext(ctx);
    });
  });
}

/**
 * Compressed clips by URL, so a sign heard twice is not fetched twice. The
 * bytes are small (≈10 KB a clip); decoding each time is a few milliseconds.
 */
const clipCache = new Map<string, Promise<ArrayBuffer | null>>();
const CLIP_CACHE_SIZE = 200;

function fetchClip(url: string): Promise<ArrayBuffer | null> {
  const cached = clipCache.get(url);
  if (cached) {
    // Refresh its place: the map is kept in least-recently-used order.
    clipCache.delete(url);
    clipCache.set(url, cached);
    return cached;
  }
  const pending = fetch(url)
    .then((res) => (res.ok ? res.arrayBuffer() : null))
    .catch(() => null);
  clipCache.set(url, pending);
  // A failed fetch is not cached: the next tap retries.
  pending.then((bytes) => {
    if (bytes === null) clipCache.delete(url);
  });
  if (clipCache.size > CLIP_CACHE_SIZE) {
    const oldest = clipCache.keys().next().value;
    if (oldest !== undefined) clipCache.delete(oldest);
  }
  return pending;
}

/** Longer than any device takes to wake up, short enough for the learner not to give up. */
const RESUME_MS = 800;

/** Plays a clip through the shared context. False when Web Audio cannot; a superseded clip counts as played. */
async function playBytes(bytes: ArrayBuffer, id: number): Promise<boolean> {
  const ctx = audioContext();
  if (!ctx) return false;
  let buffer: AudioBuffer;
  try {
    // decodeAudioData detaches its argument: decode a copy, keep the cache intact.
    buffer = await ctx.decodeAudioData(bytes.slice(0));
  } catch {
    return false;
  }
  if (id !== requestId) return true;
  if (ctx.state !== "running") {
    // Refused outside a tap, the promise may stay pending for good.
    await Promise.race([ctx.resume().catch(() => {}), pause(RESUME_MS)]);
    // TypeScript keeps the narrowing from before the await; the state has moved.
    if ((ctx.state as AudioContextState) !== "running") return false;
  }
  if (id !== requestId) return true;

  return new Promise((resolve) => {
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    const finish = track(() => {
      if (currentSource === source) currentSource = null;
      resolve(true);
    });
    source.onended = finish;
    currentSource = source;
    void ticks(ctx).then((alive) => {
      if (alive || currentSource !== source) return;
      currentSource = null;
      if (settleCurrent === finish) settleCurrent = null;
      dropContext(ctx);
      resolve(false);
    });
    // A few milliseconds ahead, so the very first samples are not scheduled
    // in the past and dropped.
    source.start(ctx.currentTime + 0.02);
  });
}

/** True once over, false when nothing could be heard, "blocked" when the browser waits for a tap to let sound out. */
type Heard = boolean | "blocked";

/** The old path, kept for browsers without Web Audio or with a clip it cannot decode. */
function playElement(url: string, id: number): Promise<Heard> {
  return new Promise((resolve) => {
    if (id !== requestId) return resolve(true);
    const audio = new Audio(url);
    currentElement = audio;
    let started = false;
    const finish = track(() => {
      if (currentElement === audio) currentElement = null;
      resolve(true);
    });
    audio.onplaying = () => {
      started = true;
    };
    audio.onended = finish;
    audio.onerror = () => {
      if (currentElement === audio) currentElement = null;
      if (started) finish();
      else resolve(false);
    };
    audio.play().catch((error: unknown) => {
      if (currentElement === audio) currentElement = null;
      resolve(error instanceof DOMException && error.name === "NotAllowedError" ? "blocked" : false);
    });
  });
}

async function playUrl(url: string, id: number): Promise<Heard> {
  const bytes = await fetchClip(url);
  if (id !== requestId) return true;
  // Nothing to play (404, server error, offline): move on to the next tier
  // rather than asking an <audio> element to fetch the same failure again.
  if (!bytes) return false;
  return (await playBytes(bytes, id)) || playElement(url, id);
}

function stopCurrent(): void {
  if (currentSource) {
    try {
      currentSource.stop();
    } catch {
      // already stopped
    }
    currentSource = null;
  }
  if (currentElement) {
    currentElement.pause();
    currentElement = null;
  }
  const synth = window.speechSynthesis;
  if (synth && (synth.speaking || synth.pending)) synth.cancel();
  settleCurrent?.();
}

// ── Pre-generated audio manifest ──────────────────────────────────────

/** File names by text, one request per edition and page load. Empty when it cannot be had: the next tier speaks. */
const manifests = new Map<string, Promise<Record<string, string>>>();

function getManifest(): Promise<Record<string, string>> {
  const lang = currentLanguageCode();
  const known = manifests.get(lang);
  if (known) return known;
  const request = fetch(`/audio/${lang}/manifest.json`)
    .then((res) => (res.ok ? res.json() : {}))
    .catch(() => ({}));
  manifests.set(lang, request);
  return request;
}

/** The on-the-fly voice for a text. Prefetch and playback must build the same URL to share the cache. */
function apiUrl(text: string, rate: number): string {
  const params = new URLSearchParams({ text, voice: currentLanguage().tts.voice, rate: String(rate) });
  return `/api/tts?${params}`;
}

// ── Warm-up and prefetch ──────────────────────────────────────────────

type ConnectionNavigator = Navigator & { connection?: { saveData?: boolean; effectiveType?: string } };

/**
 * Prefetching spends the learner's data on clips they may not play: never when
 * they asked the browser to save data, nor on a 2G-class connection.
 */
function prefetchAllowed(): boolean {
  const connection = (navigator as ConnectionNavigator).connection;
  if (!connection) return true;
  return !connection.saveData && !/(^|-)2g$/.test(connection.effectiveType ?? "");
}

function whenIdle(task: () => void): void {
  if ("requestIdleCallback" in window) window.requestIdleCallback(task, { timeout: 3000 });
  else setTimeout(task, 1500);
}

let warmed = false;

/**
 * Loads the edition's audio manifest while the page is idle, so the first tap
 * does not wait for it (57 KB gzipped for Japanese). The browser's own voices,
 * the last resort of speak(), are asked for as well: they load late, and until
 * then nothing tells whether one of them speaks the language. Called by every
 * audio button as it mounts; only the first call does anything per page load.
 */
export function warmSpeech(): void {
  if (typeof window === "undefined" || warmed) return;
  warmed = true;
  whenIdle(() => {
    void getManifest();
    window.speechSynthesis?.getVoices();
  });
}

/**
 * Fetches the clips for what is about to be heard — the next question, the
 * next card — into the clip cache, so playing them costs no network time.
 * Small by design: a few texts at a time, clips of 10–20 KB each.
 */
export function prefetchSpeech(texts: string[], rate = 0.85): void {
  if (typeof window === "undefined" || !prefetchAllowed()) return;
  const wanted = [...new Set(texts.filter((t) => t && t.trim()))].slice(0, 6);
  if (wanted.length === 0) return;
  whenIdle(() => {
    void getManifest().then((manifest) => {
      const lang = currentLanguageCode();
      for (const text of wanted) {
        const file = manifest[text];
        fetchClip(file ? `/audio/${lang}/${file}` : apiUrl(text, rate));
      }
    });
  });
}

// ── Main speak function ───────────────────────────────────────────────

/**
 * Resolves once the clip is over. False when nothing could be heard — offline
 * with no voice installed, typically — so the caller can say so; a request
 * overtaken by a newer one counts as heard. "blocked" is not a failure: the same
 * text will be heard if asked for in a tap.
 */
export async function speak(text: string, rate = 0.85): Promise<Heard> {
  if (typeof window === "undefined") return true;

  // Everything up to the first await runs inside the tap that called us: that
  // is where the audio context may be resumed (iOS allows it nowhere else).
  const id = ++requestId;
  stopCurrent();
  const ctx = audioContext();
  if (ctx && ctx.state !== "running") ctx.resume().catch(() => {});

  // 1. Pre-generated audio (instant, zero latency)
  const manifest = await getManifest();
  if (id !== requestId) return true;
  const audioFile = manifest[text];
  const heard = audioFile ? await playUrl(`/audio/${currentLanguageCode()}/${audioFile}`, id) : false;
  if (heard) return heard;
  if (id !== requestId) return true;

  // 2. Edge TTS API (high quality, slight latency)
  const voiced = await playUrl(apiUrl(text, rate), id);
  if (voiced) return voiced;
  if (id !== requestId) return true;

  // 3. Web Speech API fallback
  return speakFallback(text, rate, id);
}

/** Silence now. The speak() cut short counts as heard, like one overtaken by the next. */
export function stopSpeech(): void {
  requestId += 1;
  stopCurrent();
}

/**
 * The utterance being spoken. Chrome stops an utterance mid-word, without
 * firing onend, once nothing references it any more and it is garbage
 * collected — a module variable keeps it alive until it is done.
 */
let activeUtterance: SpeechSynthesisUtterance | null = null;

function speakFallback(text: string, rate: number, id: number): Promise<boolean> {
  return new Promise((resolve) => {
    if (!window.speechSynthesis || id !== requestId) {
      resolve(id !== requestId);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    const { tts } = currentLanguage();
    utterance.lang = tts.speechLang;
    utterance.rate = rate;
    utterance.pitch = 1;

    const voices = window.speechSynthesis.getVoices();
    const match = tts.voicePrefixes.reduce<SpeechSynthesisVoice | undefined>(
      (found, prefix) => found ?? voices.find((v) => v.lang.startsWith(prefix)),
      undefined
    );
    if (match) utterance.voice = match;
    else if (voices.length > 0) {
      // Voices, but none for this language: a French one skips the characters.
      resolve(false);
      return;
    }

    // iOS Safari does not always fire onend: a ceiling scaled on the text
    // keeps the caller from waiting forever.
    let started = false;
    const timeout = setTimeout(() => finish(), 3000 + text.length * 400);
    const finish = track(() => {
      clearTimeout(timeout);
      if (activeUtterance === utterance) activeUtterance = null;
      resolve(started || id !== requestId);
    });
    utterance.onstart = () => {
      started = true;
    };
    utterance.onend = () => {
      started = true;
      finish();
    };
    utterance.onerror = finish;
    activeUtterance = utterance;
    window.speechSynthesis.speak(utterance);
  });
}
