import Link from "next/link";
import PageHead from "@/components/PageHead";
import { readSettings } from "@/lib/display";
import { langHref, type LanguageSegment } from "@/lib/language";
import { getPathProgress } from "@/lib/progress";
import { nextReturn, returning } from "@/lib/schedule";
import type { SM2Card } from "@/types";
import NextUnit from "../NextUnit";

/** A deck with no card to review: up to date, or empty. */
export default function NothingDue({ lang, deck }: { lang: LanguageSegment; deck: SM2Card[] }) {
  const next = nextReturn(deck, readSettings().dailyNewCards);
  const [title, text] =
    deck.length > 0
      ? ["Tout est à jour", next ? returning(next) : ""]
      : ["Pas encore de cartes ici", "Une unité, un thème ou un texte ajoute les siennes d’un bouton."];
  return (
    <PageHead lang={lang} title={title} sign="revision">
      <p>{text}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <NextUnit lang={lang} unitId={getPathProgress().currentUnit} />
        <Link href={langHref(lang, "/revision")} className="btn-secondary">
          Toutes tes cartes
        </Link>
      </div>
    </PageHead>
  );
}
