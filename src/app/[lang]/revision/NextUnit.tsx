import Link from "next/link";
import { getUnitMetaById, unitPosition } from "@/data/meta";
import { LANGUAGES, langHref, type LanguageSegment } from "@/lib/language";

/** Reviews done, the next thing to do is to learn new words. */
export default function NextUnit({ lang, unitId }: { lang: LanguageSegment; unitId: string }) {
  const { code } = LANGUAGES[lang];
  const unit = getUnitMetaById(code, unitId);
  return (
    <Link href={langHref(lang, unit ? `/path/${unit.id}` : "/path")} className="btn-primary">
      {unit ? `Continuer l’unité ${unitPosition(code, unit.id)}` : "Ouvrir le parcours"}
    </Link>
  );
}
