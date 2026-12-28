"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { DEFAULT_LANGUAGE, isLanguageSegment, langHref } from "@/lib/language";
import SpoiltPage from "./SpoiltPage";

/** In the browser: a not-found page is given no params, and the edition is in the address. */
export default function MissingPage() {
  const { lang } = useParams<{ lang: string }>();
  const segment = isLanguageSegment(lang) ? lang : DEFAULT_LANGUAGE;
  return (
    <SpoiltPage lang={segment} title="Page introuvable" corrected={() => <span className="text-[0.6em] text-pen">?</span>}>
      <p>Le lien est peut-être incomplet, ou la page a changé d’adresse.</p>
      <p className="mt-6 flex flex-wrap gap-3">
        <Link href={langHref(segment)} className="btn-primary">
          Aller à l’accueil
        </Link>
        <Link href={langHref(segment, "/path")} className="btn-secondary">
          Ouvrir le parcours
        </Link>
      </p>
    </SpoiltPage>
  );
}
