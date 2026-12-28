import { useContentLang } from "@/components/ContentLanguage";
import Squares from "@/components/Squares";
import { cn } from "@/lib/cn";
import ToneStaff from "./ToneStaff";

/** Words under their melody, one square per syllable. */
export default function SungWord({
  text,
  reading,
  tones,
  blankMelody,
  blankWord,
  fresh,
  className,
}: {
  text: string;
  /** Zhuyin, a space between two syllables. */
  reading: string;
  tones: number[];
  blankMelody?: boolean;
  blankWord?: boolean;
  fresh?: boolean;
  /** Sets the width: the squares fill it. */
  className?: string;
}) {
  const lang = useContentLang();
  return (
    <div className={cn("w-44 md:w-56", className)}>
      <ToneStaff tones={tones} lines blank={blankMelody} fresh={fresh} className="w-[calc(100%-1px)] border border-b-0 border-rule" />
      <Squares text={text} lang={lang} readings={reading.split(" ")} blank={blankWord} size="8rem" />
    </div>
  );
}
