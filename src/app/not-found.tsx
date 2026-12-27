import type { Metadata } from "next";
import Link from "next/link";
import { LANGUAGES, LANGUAGE_SEGMENTS, langHref } from "@/lib/language";

export const metadata: Metadata = { title: "Page introuvable" };

/** An address outside both editions: neither can be assumed, so both are offered. */
export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-20 text-center">
      <p className="text-5xl font-bold text-primary">404</p>
      <h1 className="text-display font-bold text-stone-900">Page introuvable</h1>
      <p className="text-stone-600">Cette adresse ne mène à rien. Reprends depuis l&apos;accueil :</p>
      <div className="flex w-full flex-col gap-2">
        {LANGUAGE_SEGMENTS.map((segment) => (
          <Link key={segment} href={langHref(segment)} className="btn-secondary gap-2 py-3">
            <span aria-hidden="true">{LANGUAGES[segment].flag}</span>
            {LANGUAGES[segment].name}
          </Link>
        ))}
      </div>
    </main>
  );
}
