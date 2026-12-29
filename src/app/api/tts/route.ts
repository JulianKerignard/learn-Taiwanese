import { NextRequest } from "next/server";
import { EdgeTTS } from "edge-tts-universal";
import { LANGUAGES } from "@/lib/language";

const audioCache = new Map<string, ArrayBuffer>();
const MAX_CACHE = 500;

/**
 * edge-tts-universal waits for its socket to open and never for it to fail: a
 * refused connection left the request pending for good, and the learner's
 * button pulsing instead of falling back to the browser's voice.
 */
const SYNTHESIS_TIMEOUT_MS = 5000;

/**
 * When the service refuses us it refuses everyone, for hours: after a failure,
 * answer no at once for a while, and the browser's own voice speaks without
 * the learner waiting out the timeout at every tap.
 */
const PAUSE_AFTER_FAILURE_MS = 10 * 60 * 1000;
let pausedUntil = 0;

const unavailable = () => Response.json({ error: "TTS unavailable" }, { status: 503 });

function withTimeout<T>(work: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const expired = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("Edge TTS timed out")), SYNTHESIS_TIMEOUT_MS);
  });
  return Promise.race([work, expired]).finally(() => clearTimeout(timer));
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const text = searchParams.get("text");
  const voice = searchParams.get("voice") || LANGUAGES.taiwan.tts.voice;
  const rate = searchParams.get("rate") || "0.85";

  // Every edition's voices. A single-language allowlist rewrote the other's
  // request back to its own voice without a word.
  const ALLOWED_VOICES: string[] = Object.values(LANGUAGES).flatMap((l) => [
    l.tts.voice,
    l.tts.altVoice,
  ]);
  const safeVoice = ALLOWED_VOICES.includes(voice) ? voice : LANGUAGES.taiwan.tts.voice;
  const rateNum = parseFloat(rate);
  const safeRate = (!isNaN(rateNum) && rateNum >= 0.5 && rateNum <= 2.0) ? rate : "0.85";

  if (!text || text.length > 500) {
    return Response.json({ error: "Invalid text" }, { status: 400 });
  }

  const cacheKey = `${safeVoice}:${safeRate}:${text}`;

  const cached = audioCache.get(cacheKey);
  if (cached) {
    return new Response(cached, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=2592000",
      },
    });
  }

  if (Date.now() < pausedUntil) return unavailable();

  try {
    const ratePercent = Math.round((parseFloat(safeRate) - 1) * 100);
    const rateStr = ratePercent >= 0 ? `+${ratePercent}%` : `${ratePercent}%`;

    const tts = new EdgeTTS(text, safeVoice, { rate: rateStr });
    const result = await withTimeout(tts.synthesize());
    const arrayBuffer = await result.audio.arrayBuffer();

    if (audioCache.size >= MAX_CACHE) {
      const firstKey = audioCache.keys().next().value;
      if (firstKey) audioCache.delete(firstKey);
    }
    audioCache.set(cacheKey, arrayBuffer);

    return new Response(arrayBuffer, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=2592000",
      },
    });
  } catch (error) {
    pausedUntil = Date.now() + PAUSE_AFTER_FAILURE_MS;
    console.error("Edge TTS error:", error);
    return unavailable();
  }
}
