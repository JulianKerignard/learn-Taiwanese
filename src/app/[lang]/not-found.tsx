"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { DEFAULT_LANGUAGE, isLanguageSegment, langHref } from "@/lib/language";

/** An unknown page inside an edition: the navbar stays, and so does the edition. */
export default function NotFound() {
  const { lang } = useParams<{ lang: string }>();
  const segment = isLanguageSegment(lang) ? lang : DEFAULT_LANGUAGE;
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <p className="text-5xl font-bold text-primary">404</p>
      <h1 className="text-display font-bold text-stone-900">Page introuvable</h1>
      <p className="max-w-md text-stone-600">Cette page n&apos;existe pas, ou elle a changé d&apos;adresse.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href={langHref(segment)} className="btn-primary">
          Accueil
        </Link>
        <Link href={langHref(segment, "/path")} className="btn-secondary">
          Voir le parcours
        </Link>
      </div>
    </div>
  );
}
