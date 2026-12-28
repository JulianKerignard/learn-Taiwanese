import { useContentLang } from "@/components/ContentLanguage";
import Squares from "@/components/Squares";
import type { TonePair, TonePairWord } from "@/data/zh/tone-pairs";
import { cn } from "@/lib/cn";
import ToneStaff from "./ToneStaff";
import { pairTones } from "./tones";

/** A word under its melody, one square per syllable. */
export default function SungWord({
  word,
  pair,
  blankMelody,
  blankWord,
  fresh,
  className,
}: {
  word: TonePairWord;
  pair: TonePair;
  blankMelody?: boolean;
  blankWord?: boolean;
  fresh?: boolean;
  className?: string;
}) {
  const lang = useContentLang();
  return (
    <div className={cn("w-44 md:w-56", className)}>
      <ToneStaff tones={pairTones(pair)} lines blank={blankMelody} fresh={fresh} className="border border-b-0 border-rule" />
      <Squares text={word.native} lang={lang} readings={word.reading.split(" ")} blank={blankWord} size="8rem" />
    </div>
  );
}
