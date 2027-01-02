import PinyinDisplay from "@/components/PinyinDisplay";
import { useDisplayMode } from "@/lib/display";
import type { GameWord } from "@/lib/game-data";

/** How a word is said, on one line: one reading, where a list has room for both. */
export default function WordReading({ word, size, className }: { word: GameWord; size?: "lg"; className?: string }) {
  const mode = useDisplayMode();
  return (
    <PinyinDisplay
      romanization={word.romanization}
      // A word written in kana is its own reading.
      reading={word.reading === word.term ? undefined : word.reading}
      mode={mode === "reading" ? "reading" : "romanization"}
      size={size}
      className={className}
    />
  );
}
