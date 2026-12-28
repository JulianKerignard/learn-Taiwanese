"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import AudioButton from "@/components/AudioButton";
import Mixed from "@/components/Mixed";
import PageHead from "@/components/PageHead";
import PinyinDisplay from "@/components/PinyinDisplay";
import type { GameWord } from "@/lib/game-data";
import { useDisplayMode } from "@/lib/display";
import { LANGUAGES, langHref, type LanguageSegment } from "@/lib/language";

/** What a finished game hands back: the mark, the figures, the words missed. */
export default function GameCopy({
  lang,
  game,
  figures,
  missed,
  onReplay,
  children,
}: {
  lang: LanguageSegment;
  /** Its name, over the title. */
  game: string;
  figures: [label: string, value: string][];
  missed: GameWord[];
  onReplay: () => void;
  /** The mark, in red. */
  children: ReactNode;
}) {
  // The board it replaces may have been scrolled.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <PageHead lang={lang} title="Partie terminée" above={game} sign="games" />
      <div className="page">
        <div className="grid gap-x-16 gap-y-10 md:grid-cols-2">
          <div className="flex flex-col items-start gap-8">
            <div role="status" className="flex flex-col items-start gap-8">
              {children}
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <button type="button" autoFocus onClick={onReplay} className="btn-primary">
                Rejouer
              </button>
              <Link href={langHref(lang, "/games")} className="link tap-target">
                Retour aux jeux
              </Link>
            </div>
          </div>
          <dl className="ruled self-start">
            {figures.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-6 py-3">
                <dt>{label}</dt>
                <dd className="font-bold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        {missed.length > 0 && (
          <section className="mt-14">
            <h2 className="mb-3 text-xl md:text-2xl">{missed.length > 1 ? "Les mots à reprendre" : "Le mot à reprendre"}</h2>
            <ul className="ruled">
              {missed.map((word) => (
                <MissedWord key={word.term} word={word} contentLang={LANGUAGES[lang].contentLang} />
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}

function MissedWord({ word, contentLang }: { word: GameWord; contentLang: string }) {
  const mode = useDisplayMode();
  return (
    <li className="flex items-center gap-4 py-3">
      <AudioButton text={word.term} />
      <span className="min-w-0 flex-1 md:grid md:grid-cols-2 md:items-center md:gap-8">
        <span className="flex flex-wrap items-baseline gap-x-4">
          <span className="chinese text-2xl" lang={contentLang}>
            {word.term}
          </span>
          {/* A word written in kana is its own reading. */}
          <PinyinDisplay romanization={word.romanization} reading={word.reading === word.term ? undefined : word.reading} mode={mode} size="lg" />
        </span>
        <span className="block">
          <Mixed>{word.french}</Mixed>
        </span>
      </span>
    </li>
  );
}
