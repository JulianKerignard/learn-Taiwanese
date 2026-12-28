"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { speak, isSupported, warmSpeech } from "@/lib/tts";
import { cn } from "@/lib/cn";
import { useClientState } from "@/lib/use-client-state";

interface AudioButtonProps {
  text: string;
  rate?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/** Drawn at 24, scaled by the button. */
export function Speaker({ playing, failed, className }: { playing?: boolean; failed?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M3 9v6h4l6 5V4L7 9H3Z" fill="currentColor" />
      {failed ? (
        <path d="m16.500 9.500 5 5m0-5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      ) : (
        <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M16 9.200c1.300 1.600 1.300 4 0 5.600" className={cn(playing && "animate-pulse")} />
          <path d="M18.800 6.600c2.900 3 2.900 7.800 0 10.800" className={cn(playing && "animate-pulse [animation-delay:200ms]")} />
        </g>
      )}
    </svg>
  );
}

export default function AudioButton({ text, rate = 0.85, size = "md", className }: AudioButtonProps) {
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [supported] = useClientState(isSupported, true);

  // A page with something to hear fetches the audio manifest while idle.
  useEffect(() => {
    warmSpeech();
  }, []);

  useEffect(() => {
    if (!failed) return;
    const timer = setTimeout(() => setFailed(false), 4000);
    return () => clearTimeout(timer);
  }, [failed]);

  if (!supported) return null;

  async function handleClick(e: React.MouseEvent) {
    // The button often sits on something clickable itself — a flashcard that
    // flips, a dictionary row that expands: playing audio must not trigger it.
    e.stopPropagation();
    if (playing) return;
    setPlaying(true);
    setFailed(false);
    try {
      setFailed(!(await speak(text, rate)));
    } catch {
      setFailed(true);
    } finally {
      // A failed fetch or an interrupted utterance would otherwise leave the
      // button pulsing and dead until the page reloads.
      setPlaying(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={cn(
          "relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md text-spot transition-colors hover:bg-wash",
          // Invisible hit area: 44px whatever the size drawn.
          "after:absolute after:content-['']",
          { sm: "size-7 after:-inset-2", md: "size-9 after:-inset-1", lg: "size-14 ring-[1.5px] ring-spot ring-inset" }[size],
          className
        )}
        title="Écouter la prononciation"
        aria-label="Écouter la prononciation"
      >
        <Speaker playing={playing} failed={failed} className={{ sm: "size-5", md: "size-6", lg: "size-8" }[size]} />
      </button>
      {failed &&
        // In the body: the button often sits in a card that clips or turns over.
        createPortal(
          <p
            role="alert"
            // On a phone, above the action pinned under the thumb.
            className="fixed inset-x-4 bottom-[calc(var(--bar)+1.5rem)] max-md:bottom-[calc(var(--bar)+5.5rem)] z-[110] mx-auto w-fit rounded-md bg-ink px-4 py-3 text-center text-sm font-semibold text-white"
          >
            Son indisponible. Vérifie ta connexion, puis réessaie.
          </p>,
          document.body
        )}
    </>
  );
}
