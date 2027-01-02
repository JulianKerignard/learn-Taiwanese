"use client";

import { useMemo, useState } from "react";
import AudioButton from "@/components/AudioButton";
import { useContentLang } from "@/components/ContentLanguage";
import Mixed from "@/components/Mixed";
import Pick from "@/components/signs/Pick";
import { cn } from "@/lib/cn";
import { count } from "@/lib/french";
import { kanaIndex, readableWords } from "@/lib/kana";
import { SKIP_OFFSCREEN } from "@/lib/offscreen";
import type { KanaProgress, KanaScript, KanaWord } from "@/types/kana";
import { seenIds, wordScript, type KanaCourse } from "./kana-ui";

type Filter = "all" | KanaScript;

const PAGE = 24;
const FEW_WORDS = 5;

/** Words made only of signs already practised, to read aloud and then check. */
export default function ReadingPractice({
  course: { kana, words },
  progress,
  ready,
  onFirstLesson,
}: {
  course: KanaCourse;
  progress: KanaProgress;
  ready: boolean;
  onFirstLesson: () => void;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [shown, setShown] = useState(PAGE);

  const readable = useMemo(() => readableWords(words, seenIds(progress), kana), [words, progress, kana]);
  const scripts = useMemo(() => {
    const index = kanaIndex(kana);
    return new Map(words.map((word) => [word.term, wordScript(word, index)]));
  }, [kana, words]);
  const pool = (by: Filter) => (by === "all" ? readable : readable.filter((word) => scripts.get(word.term) === by));
  const list = pool(filter);

  if (readable.length === 0) {
    return (
      <div className={cn("page pt-10 md:pt-12", !ready && "until-ready")}>
        <h2 className="text-2xl md:text-3xl">Aucun mot à ta portée pour l’instant</h2>
        <p className="mt-3 max-w-[54ch]">
          Les mots arrivent ici dès que tu connais tous leurs signes. Les cinq voyelles de la première leçon suffisent
          pour les premiers.
        </p>
        <button type="button" onClick={onFirstLesson} className="btn-primary mt-6">
          Commencer la première leçon
        </button>
      </div>
    );
  }

  return (
    <div className="page pt-10 md:pt-12">
      <div className="grid gap-x-14 gap-y-6 md:grid-cols-2 md:items-end">
        <div>
          <h2 className="text-2xl md:text-3xl">
            {count(readable.length, "mot")} à ta portée
          </h2>
          <p className="mt-2 max-w-[54ch]">
            {readable.length < FEW_WORDS
              ? "Chaque leçon en apporte de nouveaux. "
              : `Sur ${words.length}, ceux dont tu as déjà travaillé tous les signes. `}
            Lis à voix haute, puis vérifie.
          </p>
        </div>
        <Pick
          legend="Quels mots&nbsp;?"
          hideLegend
          className="grid-cols-3"
          options={[
            { id: "all", label: "Tous", note: pool("all").length },
            { id: "hiragana", label: "Hiragana", note: pool("hiragana").length, disabled: pool("hiragana").length === 0 },
            { id: "katakana", label: "Katakana", note: pool("katakana").length, disabled: pool("katakana").length === 0 },
          ]}
          value={filter}
          onChange={(id) => {
            setFilter(id);
            setShown(PAGE);
          }}
        />
      </div>
      <ul className="mt-8 md:grid md:grid-cols-2 md:gap-x-14">
        {list.slice(0, shown).map((word) => (
          <WordRow key={word.term} word={word} />
        ))}
      </ul>
      {list.length > shown && (
        <button type="button" onClick={() => setShown((n) => n + PAGE)} className="btn-secondary mt-8 max-md:w-full">
          Afficher {Math.min(PAGE, list.length - shown)} mots de plus
        </button>
      )}
    </div>
  );
}

function WordRow({ word }: { word: KanaWord }) {
  const contentLang = useContentLang();
  const [checked, setChecked] = useState(false);
  return (
    <li
      className={cn(
        SKIP_OFFSCREEN,
        "flex items-center border-b border-rule [--offscreen-size:6rem] first:border-t md:[&:nth-child(2)]:border-t"
      )}
    >
      <button
        type="button"
        aria-expanded={checked}
        onClick={() => setChecked((was) => !was)}
        className="group flex min-h-24 min-w-0 flex-1 cursor-pointer flex-col justify-center gap-x-6 gap-y-1 py-3 text-left hover:bg-wash focus-visible:-outline-offset-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <span lang={contentLang} className="chinese text-3xl leading-tight whitespace-nowrap md:text-4xl">
          {word.term}
        </span>
        {checked ? (
          <span className="min-w-0 sm:text-right">
            <strong className="text-lg leading-tight sm:block">{word.romaji}</strong>
            <span className="text-sm max-sm:ml-2">
              <Mixed>{word.french}</Mixed>
            </span>
          </span>
        ) : (
          <span className="text-sm text-soft underline decoration-rule decoration-2 underline-offset-4 group-hover:text-spot">Vérifier</span>
        )}
      </button>
      {/* Hearing it is an answer too. */}
      {checked && <AudioButton text={word.term} className="ml-3" />}
    </li>
  );
}
