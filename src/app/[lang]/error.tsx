"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Cross } from "@/components/RedPen";
import { DEFAULT_LANGUAGE, isLanguageSegment, langHref } from "@/lib/language";
import SpoiltPage from "./SpoiltPage";

/** A page that crashed. The navigation survives it; answers already given are in localStorage. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { lang } = useParams<{ lang: string }>();
  const segment = isLanguageSegment(lang) ? lang : DEFAULT_LANGUAGE;

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert">
      <SpoiltPage
        lang={segment}
        title="Cette page a planté"
        corrected={(char) => (
          <>
            {char}
            <Cross className="absolute inset-0 m-auto size-[84%] stroke-1 text-pen" />
          </>
        )}
      >
        <p className="text-pretty">
          L’erreur vient de l’application, pas de toi. Ta progression s’enregistre à chaque réponse{"\u00a0"}: au pire, la séance en cours est à
          refaire.
        </p>
        <p className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={reset} className="btn-primary">
            Réessayer
          </button>
          <Link href={langHref(segment)} className="btn-secondary">
            Aller à l’accueil
          </Link>
        </p>
      </SpoiltPage>
    </div>
  );
}
