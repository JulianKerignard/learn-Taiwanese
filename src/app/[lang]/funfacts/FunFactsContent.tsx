"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import Mixed from "@/components/Mixed";
import PageHead from "@/components/PageHead";
import { cn } from "@/lib/cn";
import { longDay } from "@/lib/french";
import type { LanguageSegment } from "@/lib/language";
import { useClientState } from "@/lib/use-client-state";
import { useHashView } from "@/lib/use-hash-view";
import { localDayKey } from "@/lib/utils";
import FactIndex from "./FactIndex";
import FactWord from "./FactWord";

/**
 * One anecdote, as both corpora expose it. `category` is a plain string here:
 * the two editions define different sets of them (Taipei and nature on one
 * side, écriture and histoire on the other), so nothing may enumerate them.
 */
export interface FunFactView {
  id: string;
  title: string;
  text: string;
  native?: string;
  romanization?: string;
  category: string;
}

export interface FunFactCategoryView {
  key: string;
  label: string;
}

/**
 * An almanac open at `day`, then leafed through backwards: the days to come
 * keep theirs. The stride is a prime: every anecdote has its day before one
 * comes back, and two days running are far apart in a list that goes by
 * category.
 */
function almanac(facts: readonly FunFactView[], day: string): FunFactView[] {
  const number = Date.parse(day) / 86_400_000;
  return facts.map((_, back) => facts[((number - back) * 1009) % facts.length]);
}

export default function FunFactsContent({
  lang,
  funFacts,
  categories,
}: {
  lang: LanguageSegment;
  funFacts: readonly FunFactView[];
  categories: readonly FunFactCategoryView[];
}) {
  const [day, , ready] = useClientState(() => localDayKey(new Date()), "2026-01-01");
  const [hash, open] = useHashView();
  const [category, setCategory] = useState<string | null>(null);
  const page = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const pages = almanac(funFacts, day);
  const fact = funFacts.find((f) => f.id === hash) ?? pages[0];
  // An open heading is read down its list, the almanac from page to page.
  const order = category ? funFacts.filter((f) => f.category === category) : pages;
  const next = order[(order.indexOf(fact) + 1) % order.length];

  /** In the place of the last one, for the reader who had scrolled down to it. */
  function show(id: string) {
    const top = page.current!.getBoundingClientRect().top + window.scrollY - 16;
    const position = Math.min(window.scrollY, top);
    flushSync(() => open(id));
    window.scrollTo(0, position);
    heading.current!.focus({ preventScroll: true });
  }

  return (
    <>
      <PageHead lang={lang} title="Anecdotes" sign="funfacts">
        Une par jour, ou les {funFacts.length} d’affilée : ce que la langue et le pays ont d’étonnant.
      </PageHead>
      <div className="page grid gap-x-12 gap-y-14 md:grid-cols-[minmax(0,38rem)_17rem] md:justify-between">
        {/* The prerender knows neither the day nor the address: it only holds the place. */}
        <article ref={page} className={cn(!ready && "invisible")}>
          <p className="mb-2 flex justify-between gap-4 text-sm text-soft">
            <span>{categories.find((c) => c.key === fact.category)?.label}</span>
            {fact === pages[0] && <span className="first-letter:uppercase">{longDay(day)}</span>}
          </p>
          <h2 ref={heading} tabIndex={-1} className="text-xl text-balance focus-visible:outline-none md:text-3xl">
            <Mixed>{fact.title}</Mixed>
          </h2>
          <p className="mt-3 md:mt-4 md:text-lg md:leading-relaxed">
            <Mixed>{fact.text}</Mixed>
          </p>
          {fact.native && <FactWord key={fact.id} lang={lang} native={fact.native} romanization={fact.romanization} />}
          <button type="button" onClick={() => show(next.id)} className="btn-primary mt-8">
            {category ? "Une autre de cette rubrique" : next === pages[0] ? "Revenir à celle du jour" : "Une autre anecdote"}
          </button>
        </article>
        <FactIndex
          facts={funFacts}
          categories={categories}
          category={category}
          current={ready ? fact.id : undefined}
          onCategory={setCategory}
          onOpen={show}
        />
      </div>
    </>
  );
}
