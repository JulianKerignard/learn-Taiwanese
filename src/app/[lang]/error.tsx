"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { DEFAULT_LANGUAGE, isLanguageSegment, langHref } from "@/lib/language";

/** A page that crashed. The navbar survives it; answers already given are in localStorage. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { lang } = useParams<{ lang: string }>();
  const segment = isLanguageSegment(lang) ? lang : DEFAULT_LANGUAGE;

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="flex flex-col items-center gap-4 py-16 text-center">
      <h1 className="text-display font-bold text-stone-900">Cette page a planté</h1>
      <p className="max-w-md text-stone-600">
        L&apos;erreur vient de l&apos;application, pas de toi. Ta progression enregistrée n&apos;est pas touchée.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="btn-primary">
          Réessayer
        </button>
        <Link href={langHref(segment)} className="btn-secondary">
          Accueil
        </Link>
      </div>
    </div>
  );
}
