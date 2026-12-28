"use client";

import { HAND } from "@/components/Native";
import { Inline } from "@/components/RichText";
import { useDisplayMode } from "@/lib/display";
import { isNative, type AskedOption } from "@/lib/exercises";

/** An answer in the language, with the reading the learner asked for when the corpus gives one. */
export default function OptionText({ option, bare }: { option: AskedOption; bare?: boolean }) {
  const mode = useDisplayMode();
  const { text, romanization, reading } = option;
  if (!isNative(text)) return <Inline>{text}</Inline>;
  const readings = bare
    ? []
    : [mode !== "reading" && romanization, mode !== "romanization" && reading].filter((r): r is string => !!r && r !== text);
  return (
    <>
      <span className={HAND}>{text}</span>
      {readings.length > 0 && (
        <span className="block font-sans text-sm font-normal opacity-75 [-webkit-text-stroke-width:0]">{readings.join(", ")}</span>
      )}
    </>
  );
}
