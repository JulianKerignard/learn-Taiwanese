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
        <Game
          href={langHref(segment, "/games/matching")}
          name="Associations"
          rule="Relie d’un trait chaque mot à sa traduction."
          action="Relier 6 mots"
        >
          <LinkBoard rows={3} pairs={[{ from: 0, to: 2 }, { from: 2, to: 1 }]} className="grid-cols-[4.75rem_1fr_auto] md:grid-cols-[7rem_1fr_auto]">
            {link.map((w, row) => (
              <span key={w.term} className="relative py-1 pr-6 md:py-1.5" style={linkCell("left", row)}>
                <Squares text={w.term} lang={contentLang} size="6rem" />
                <Dot side="left" className={row === 1 ? "bg-white" : "bg-spot text-spot"} />
              </span>
            ))}
            {[link[1], link[2], link[0]].map((w, row) => (
              <span key={w.term} className="relative flex items-center pl-6 font-semibold md:text-xl" style={linkCell("right", row)}>
                <Dot side="right" className={row === 0 ? "bg-white" : "bg-spot text-spot"} />
                <Mixed>{w.french}</Mixed>
              </span>
            ))}
          </LinkBoard>
        </Game>

        <Game
          href={langHref(segment, "/games/speed-quiz")}
          name="Quiz éclair"
          rule="Traduis le plus de mots possible avant la fin du temps."
          note={<SpeedRecord />}
          action="Jouer 60 secondes"
        >
          <Countdown left={38} total={60} className="text-spot" />
          <div className="mt-4 grid items-center gap-4 md:mt-6 md:gap-6 lg:grid-cols-[auto_1fr] lg:gap-10">
            <span className="w-44 md:w-64">
              <Squares text={asked.term} lang={contentLang} size="8rem" />
            </span>
            <span className="grid grid-cols-2 gap-2.5">
              {[others[0], asked, others[1], others[2]].map((w) => (
                <span key={w.term} className="flex min-h-12 items-center rounded-md border-[1.5px] border-soft/50 px-4 font-semibold md:min-h-14">
                  <Mixed>{w.french}</Mixed>
                </span>
              ))}
            </span>
          </div>
        </Game>

        <Game
          href={langHref(segment, "/games/hangman")}
          name="Le mot caché"
          rule={`Retrouve chaque mot ${code === "ja" ? "kana par kana" : "caractère par caractère"}. Une erreur ajoute un trait à 正, et la sixième fait perdre le mot.`}
          action="Trouver 10 mots"
        >
          <p className="mb-3 font-semibold md:mb-4 md:text-xl"><Mixed>{hidden.french}</Mixed></p>
          <div className="flex items-end gap-5 md:gap-10">
            <span className="min-w-0 flex-1 md:max-w-96">
              <Squares text={units.map((unit, i) => (i === 1 ? "\u3000" : unit)).join("")} lang={contentLang} size="8rem" />
            </span>
            <StrokeCount count={3} max={6} size="clamp(3.25rem, 6vw, 4.5rem)" />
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
  action,
  children,
}: {
  href: string;
  name: string;
  rule: string;
  note?: ReactNode;
  /** What pressing it does: "Relier 6 mots". */
  action: string;
  children: ReactNode;
}) {
  return (
    <li className="border-b border-rule last:border-0">
      <IntentLink
        href={href}
        className="group grid py-7 md:grid-cols-[19rem_1fr] md:grid-rows-[1fr_auto_1fr] md:gap-x-16 md:py-14"
      >
        <h2 className="self-end text-2xl group-hover:text-spot md:text-3xl">{name}</h2>
        <div className="mt-1.5 md:mt-3">
          <p>
            <Mixed>{rule}</Mixed>
          </p>
          {note}
        </div>
        <span className="btn-secondary mt-6 group-hover:bg-wash max-md:order-last md:mt-5 md:place-self-start">{action}</span>
        <div aria-hidden="true" className="mt-5 min-w-0 md:col-start-2 md:row-span-3 md:row-start-1 md:mt-0 md:self-center">
          {children}
        </div>
      </IntentLink>
    </li>
  );
}
