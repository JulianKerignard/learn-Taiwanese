"use client";

import { useState } from "react";
import AudioButton from "./AudioButton";
import type { Dialogue } from "@/types/course";
import { cn } from "@/lib/cn";
import { useContentLang } from "./ContentLanguage";

interface DialogueDisplayProps {
  dialogue: Dialogue;
  className?: string;
}

export default function DialogueDisplay({ dialogue, className }: DialogueDisplayProps) {
  const speakers = Array.from(new Set(dialogue.lines.map((l) => l.speaker)));
  const speakerB = speakers[1] ?? "";

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <p className="text-sm italic text-stone-500">{dialogue.context}</p>
      <div className="flex flex-col gap-3">
        {dialogue.lines.map((line, i) => {
          const isRight = line.speaker === speakerB;
          return (
            <DialogueBubble
              key={i}
              speaker={line.speaker}
              native={line.native}
              romanization={line.romanization}
              french={line.french}
              note={line.note}
              isRight={isRight}
            />
          );
        })}
      </div>
    </div>
  );
}

function DialogueBubble({
  speaker,
  native,
  romanization,
  french,
  note,
  isRight,
}: {
  speaker: string;
  native: string;
  romanization: string;
  french: string;
  note?: string;
  isRight: boolean;
}) {
  const contentLang = useContentLang();
  const [showTranslation, setShowTranslation] = useState(false);

  return (
    <div className={cn("flex flex-col max-w-[80%]", isRight ? "self-end items-end" : "self-start items-start")}>
      {/* Names like 小美 or 田中さん are content; a Latin "A" / "B" stays French. */}
      <span
        className="mb-1 text-xs font-medium text-stone-400"
        lang={/[\u3040-\u30ff\u3400-\u9fff]/.test(speaker) ? contentLang : undefined}
      >
        {speaker}
      </span>
      <div
        className={cn(
          "rounded-2xl px-4 py-3",
          isRight
            ? "rounded-br-md bg-primary/10 text-stone-800"
            : "rounded-bl-md bg-stone-100 text-stone-800"
        )}
      >
        <div className="flex items-center gap-2">
          <span className="chinese text-lg" lang={contentLang}>
            {native}
          </span>
          <AudioButton text={native} size="sm" />
        </div>
        <p className="text-xs italic text-stone-500 mt-0.5">{romanization}</p>
      </div>
      <button
        onClick={() => setShowTranslation(!showTranslation)}
        className="min-h-10 px-1 text-xs text-stone-400 hover:text-stone-600 transition-colors"
      >
        {showTranslation ? "Masquer la traduction" : "Voir la traduction"}
      </button>
      {showTranslation && (
        <div className="-mt-1.5 px-1">
          <p className="text-sm text-stone-600">{french}</p>
          {note && (
            <p className="mt-0.5 text-xs text-stone-500 italic">
              📌 {note}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
