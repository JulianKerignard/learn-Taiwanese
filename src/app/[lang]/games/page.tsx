import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import IntentLink from "@/components/IntentLink";
import Mixed from "@/components/Mixed";
import PageHead from "@/components/PageHead";
import Squares from "@/components/Squares";
import { gameWordsData } from "@/data/server";
import { splitMora } from "@/lib/japanese";
import { getLanguage, langHref, type LanguageCode } from "@/lib/language";
import SpeedRecord from "./SpeedRecord";
import { Countdown, Dot, LinkBoard, StrokeCount, linkCell } from "./pieces";

/** The words each sample is drawn with, looked up in the list the games run on. */
const SAMPLES: Record<LanguageCode, { link: string[]; quiz: string[]; hidden: string }> = {
  zh: { link: ["魚", "貓", "鳥"], quiz: ["朋友", "老師", "花", "傘"], hidden: "圖書館" },
  ja: { link: ["駅", "水", "本"], quiz: ["電車", "春", "鍵", "傘"], hidden: "魚" },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const language = getLanguage(lang);
  return language
    ? { title: "Jeux", description: `Trois jeux pour réviser le vocabulaire en ${language.shortName.toLowerCase()}.` }
    : {};
}

export default async function GamesPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const language = getLanguage(lang);
  if (!language) notFound();

  const { contentLang, segment, code } = language;
  const { gameWords } = await gameWordsData(code);
  const word = (term: string) => gameWords.find((w) => w.term === term) ?? gameWords[0];
  const link = SAMPLES[code].link.map(word);
  const [asked, ...others] = SAMPLES[code].quiz.map(word);
  const hidden = word(SAMPLES[code].hidden);
  const units = code === "ja" ? splitMora(hidden.reading) : [...hidden.term];

  return (
    <>
      <PageHead lang={segment} title="Jeux" sign="games">
        {gameWords.length} mots du parcours et des thèmes, tirés au hasard.
      </PageHead>
      <ul className="page py-0! md:py-0!">
        <Game href={langHref(segment, "/games/matching")} name="Associations" rule="Relie d’un trait chaque mot à sa traduction.">
          <LinkBoard rows={3} pairs={[{ from: 0, to: 2 }, { from: 2, to: 1 }]} className="grid-cols-[4.5rem_1fr_auto] md:grid-cols-[6rem_1fr_auto]">
            {link.map((w, row) => (
              <span key={w.term} className="relative py-1.5 pr-6" style={linkCell("left", row)}>
                <Squares text={w.term} lang={contentLang} size="6rem" />
                <Dot side="left" className={row === 1 ? "bg-white" : "bg-spot text-spot"} />
              </span>
            ))}
            {[link[1], link[2], link[0]].map((w, row) => (
              <span key={w.term} className="relative flex items-center pl-6 font-semibold md:text-lg" style={linkCell("right", row)}>
                <Dot side="right" className={row === 0 ? "bg-white" : "bg-spot text-spot"} />
                {w.french}
              </span>
            ))}
          </LinkBoard>
        </Game>

        <Game
          href={langHref(segment, "/games/speed-quiz")}
          name="Quiz éclair"
          rule={"Traduis le plus de mots possible en 60\u00a0secondes."}
          note={<SpeedRecord />}
        >
          <Countdown left={38} total={60} className="text-spot" />
          <div className="mt-6 grid items-center gap-6 sm:grid-cols-[auto_1fr] md:gap-10">
            <span className="w-52 md:w-64">
              <Squares text={asked.term} lang={contentLang} size="8rem" />
            </span>
            <span className="grid grid-cols-2 gap-2.5">
              {[others[0], asked, others[1], others[2]].map((w) => (
                <span key={w.term} className="flex min-h-14 items-center rounded-md border-[1.5px] border-soft/50 px-4 font-semibold">
                  {w.french}
                </span>
              ))}
            </span>
          </div>
        </Game>

        <Game
          href={langHref(segment, "/games/hangman")}
          name="Le mot caché"
          rule={`Retrouve un mot ${code === "ja" ? "kana par kana" : "caractère par caractère"}. Chaque erreur ajoute un trait à 正, et la sixième termine la partie.`}
        >
          <p className="mb-4 text-lg font-semibold md:text-xl">{hidden.french}</p>
          <div className="flex flex-wrap items-end gap-x-10 gap-y-6">
            <span className="w-full max-w-96 min-w-0">
              <Squares text={units.map((unit, i) => (i === 1 ? "\u3000" : unit)).join("")} lang={contentLang} size="8rem" />
            </span>
            <StrokeCount count={3} max={6} size="4.5rem" />
          </div>
        </Game>
      </ul>
    </>
  );
}

/** A game on the page: a piece of it, and its rule. */
function Game({
  href,
  name,
  rule,
  note,
  children,
}: {
  href: string;
  name: string;
  rule: string;
  note?: ReactNode;
  children: ReactNode;
}) {
  return (
    <li className="border-b border-rule last:border-0">
      <IntentLink href={href} className="group grid items-center gap-x-16 gap-y-8 py-10 md:grid-cols-[19rem_1fr] md:py-16">
        <div className="max-md:order-last">
          <h2 className="text-2xl group-hover:text-spot md:text-3xl">{name}</h2>
          <p className="mt-3">
            <Mixed>{rule}</Mixed>
          </p>
          {note}
          <span className="btn-secondary mt-5 group-hover:bg-wash">Jouer</span>
        </div>
        <div aria-hidden="true" className="min-w-0">
          {children}
        </div>
      </IntentLink>
    </li>
  );
}
