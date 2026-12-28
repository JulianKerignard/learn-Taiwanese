"use client";

import { useEffect, type ReactNode } from "react";
import AudioButton from "@/components/AudioButton";
import Mixed from "@/components/Mixed";
import Discover from "@/components/signs/Discover";
import { cn } from "@/lib/cn";
import { prefetchSpeech } from "@/lib/tts";
import type { Kana, KanaLesson } from "@/types/kana";
import { isSpecial, romajiLabel, signsOf } from "./kana-ui";
import SignNotes from "./SignNotes";

/** The signs of a lesson, one at a time; the first comes with what the lesson is about. */
export default function KanaDiscover({
  title,
  above,
  lesson,
  kana,
  index,
  onIndex,
  onDone,
  onExit,
}: {
  title: string;
  above?: ReactNode;
  lesson: KanaLesson;
  kana: Kana[];
  index: number;
  onIndex: (index: number) => void;
  onDone: () => void;
  onExit: () => void;
}) {
  const signs = signsOf(kana, lesson.kana);
  const sign = signs[index];

  // This sign and the next are the ones about to be heard.
  useEffect(() => {
    prefetchSpeech(
      signsOf(kana, lesson.kana.slice(index, index + 2))
        .filter((k) => !isSpecial(k))
        .map((k) => k.char)
    );
  }, [kana, lesson, index]);

  return (
    <Discover
      title={title}
      above={above}
      signs={signs.map((k) => k.char)}
      index={index}
      onIndex={onIndex}
      onDone={onDone}
      onExit={onExit}
    >
      <div className="flex items-center gap-4">
        <h2 className={cn("font-extrabold", isSpecial(sign) ? "text-2xl" : "text-4xl md:text-[5.5rem]")}>{romajiLabel(sign)}</h2>
        {!isSpecial(sign) && <AudioButton key={sign.id} text={sign.char} size="lg" />}
      </div>
      <SignNotes sign={sign} kana={kana} />
      {index === 0 && (
        <div className="max-w-[54ch]">
          <p className="text-sm font-semibold">Dans cette leçon</p>
          <p className="mt-1">
            <Mixed>{lesson.intro}</Mixed>
          </p>
        </div>
      )}
    </Discover>
  );
}
