"use client";

import { useRef, useState } from "react";
import Mixed from "@/components/Mixed";
import PageHead from "@/components/PageHead";
import { Thumb } from "@/components/Question";
import { cn } from "@/lib/cn";
import type { LanguageSegment } from "@/lib/language";
import { useClientState } from "@/lib/use-client-state";
import { useHashView } from "@/lib/use-hash-view";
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
 * The page of the day, the same until midnight. The stride is a prime: every
 * anecdote has its day before one comes back, and two days running are far
 * apart in a list that goes by category.
 */
function today(facts: readonly FunFactView[]) {
  const now = new Date();
  const day = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000;
  const date = now.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }).replace(/\b1 /, "1er ");
  return { fact: facts[(day * 1009) % facts.length], date: date[0].toUpperCase() + date.slice(1) };
}

/** An almanac: the page of the day, then any other. */
export default function FunFactsContent({
  lang,
  funFacts,
  categories,
}: {
  lang: LanguageSegment;
  funFacts: readonly FunFactView[];
  categories: readonly FunFactCategoryView[];
}) {
  const [{ fact: ofTheDay, date }, , ready] = useClientState(() => today(funFacts), { fact: funFacts[0], date: "" });
  const [hash, open] = useHashView();
  const [category, setCategory] = useState<string | null>(null);
  const [read, setRead] = useState<string[]>([]);
  const page = useRef<HTMLElement>(null);

  const fact = funFacts.find((f) => f.id === hash) ?? ofTheDay;

  function show(id: string) {
    const start = page.current!.getBoundingClientRect().top + window.scrollY - 16;
    const position = Math.min(window.scrollY, start);
    setRead([...read, fact.id]);
    // Goes back to the top of the window. The reader who had scrolled down to
    // the anecdote finds the next one in its place.
    open(id);
    window.scrollTo(0, position);
  }

  /** Any of those not read yet. Once all are, the one read the longest ago. */
  function another() {
    const pool = funFacts.filter((f) => f.id !== fact.id && (!category || f.category === category));
    const lastRead = (f: FunFactView) => read.lastIndexOf(f.id);
    const oldest = Math.min(...pool.map(lastRead));
    const next = pool.filter((f) => lastRead(f) === oldest);
    show(next[Math.floor(Math.random() * next.length)].id);
  }

  return (
    <>
      <PageHead lang={lang} title="Anecdotes" sign="funfacts">
        <p>Une par jour, ou les {funFacts.length} d’affilée.</p>
      </PageHead>
      <div className="page grid gap-x-12 gap-y-10 max-md:pb-40 md:grid-cols-[17rem_1fr]">
        {/* The prerender knows neither the day nor the address: it only holds the place. */}
        <article ref={page} tabIndex={-1} className={cn("min-w-0 focus-visible:outline-none", !ready && "invisible")}>
          <p className="mb-6 flex justify-between gap-4 border-b border-rule pb-2 text-sm text-soft">
            <span>{categories.find((c) => c.key === fact.category)?.label}</span>
            <span className="tabular-nums">
              {fact === ofTheDay ? date : `${funFacts.indexOf(fact) + 1} / ${funFacts.length}`}
            </span>
          </p>
          {fact.native && <FactWord key={fact.id} lang={lang} native={fact.native} romanization={fact.romanization} />}
          <h2 className="mt-6 max-w-[32ch] text-2xl text-balance md:text-3xl">
            <Mixed>{fact.title}</Mixed>
          </h2>
          <p className="mt-4 max-w-[60ch] md:text-lg md:leading-relaxed">
            <Mixed>{fact.text}</Mixed>
          </p>
        </article>
        <div className="flex flex-col gap-8 md:order-first">
          <Thumb>
            <button type="button" onClick={another} className="btn-primary w-full">
              {category ? "Une autre de cette rubrique" : "Une autre anecdote"}
            </button>
          </Thumb>
          <FactIndex
            facts={funFacts}
            categories={categories}
            category={category}
            current={ready ? fact.id : undefined}
            onCategory={setCategory}
            onOpen={(id) => {
              show(id);
              page.current?.focus({ preventScroll: true });
            }}
          />
        </div>
        <p role="status" className="sr-only">
          {read.length > 0 && fact.title}
        </p>
      </div>
    </>
  );
}
