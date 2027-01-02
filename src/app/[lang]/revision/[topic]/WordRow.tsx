import type { ReactNode } from "react";
import AudioButton from "@/components/AudioButton";
import Mixed from "@/components/Mixed";
import RubyText from "@/components/RubyText";
import { cardSegments } from "@/lib/display";
import type { SM2Card } from "@/types";

/** A card in a `.ruled` list: heard, read and translated. */
export default function WordRow({ card, furigana, aside }: { card: SM2Card; furigana: boolean; aside?: ReactNode }) {
  return (
    <li className="flex items-center gap-3 py-3">
      <AudioButton text={card.front} className="-ml-1.5" />
      <span className="min-w-0 flex-1">
        <span className="chinese block text-2xl leading-relaxed">
          <RubyText
            native={card.front}
            romanization={card.romanization}
            segments={furigana ? cardSegments(card) : null}
            showReading
            readingSize="sm"
          />
        </span>
        <span className="block">
          <Mixed>{card.back}</Mixed>
        </span>
      </span>
      {aside && <span className="shrink-0 text-right">{aside}</span>}
    </li>
  );
}
