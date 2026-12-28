"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import PageHead from "@/components/PageHead";
import { langHref, type LanguageSegment } from "@/lib/language";

/** An address that leads to no test: the list is one step away. */
export default function TestNotFound() {
  const { lang } = useParams<{ lang: LanguageSegment }>();
  return (
    <>
      <PageHead lang={lang} title="Ce test n’existe pas" sign="tests" />
      <div className="page">
        <Link href={langHref(lang, "/tests")} className="btn-primary">
          Voir les tests
        </Link>
      </div>
    </>
  );
}
