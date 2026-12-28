import { useContentLang } from "@/components/ContentLanguage";
import { PITCH_LABELS, type PitchPattern } from "@/lib/japanese";

/** "Aigu final 尾高": each pattern has one French name, always with the Japanese one beside it. */
export default function PatternName({ pattern }: { pattern: PitchPattern }) {
  const lang = useContentLang();
  const { fr, ja } = PITCH_LABELS[pattern];
  return (
    <>
      {fr}{" "}
      <span className="chinese whitespace-nowrap" lang={lang}>
        {ja}
      </span>
    </>
  );
}
