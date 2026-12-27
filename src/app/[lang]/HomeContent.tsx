"use client";

import Link from "next/link";
import AudioButton from "@/components/AudioButton";
import ContentsRow from "@/components/ContentsRow";
import IntentLink from "@/components/IntentLink";
import Mixed from "@/components/Mixed";
import PinyinDisplay from "@/components/PinyinDisplay";
import { Glyph } from "@/components/Squares";
import StampCard from "@/components/StampCard";
import { getStats } from "@/lib/cards";
import { cn } from "@/lib/cn";
// The same threshold weans the rōmaji: the home page stops leading with "learn
// to read" exactly when the cards stop showing it.
import { HIRAGANA_READY, readSettings, useDisplayMode } from "@/lib/display";
import { isMastered } from "@/lib/kana";
import { LANGUAGES, langHref, type LanguageSegment } from "@/lib/language";
import { EMPTY_PATH_PROGRESS, getPathProgress } from "@/lib/progress";
import { KEYS, defaultProgress, getCards, getProgress, storageGet } from "@/lib/storage";
import { readStudyDays } from "@/lib/study-days";
import { useStoredState } from "@/lib/use-client-state";
import { localDayKey } from "@/lib/utils";
import type { KanaDaily, KanaProgress } from "@/types/kana";

export interface HomeWord {
  term: string;
  reading: string;
  romanization: string;
  french: string;
}

export interface HomeUnit {
  /** Its number, as the learner counts. */
  position: number;
  title: string;
  /** "JLPT N5". */
  level: string;
  word?: HomeWord;
}

export interface HomeTheme {
  id: string;
  slug: string;
  title: string;
  titleNative: string;
  glyph: string;
  words: number;
}

export interface HomeText {
  id: string;
  title: string;
}

/** The basic tables of the reading course, in learning order. */
export interface KanaGoal {
  hiragana: { id: string; char: string }[];
  katakana: { id: string; char: string }[];
}

/** What one flashcard takes, answer and grade included. */
const SECONDS_PER_CARD = 14;

const EMPTY = {
  progress: defaultProgress,
  cards: { total: 0, due: 0, learned: 0, mature: 0, newCards: 0 },
  path: EMPTY_PATH_PROGRESS,
  kana: {} as KanaProgress,
  kanaDaily: null as KanaDaily | null,
  textsRead: [] as string[],
  days: null as Set<string> | null,
};

export default function HomeContent({
  lang,
  firstUnit,
  units,
  themes,
  texts,
  kanaGoal,
}: {
  lang: LanguageSegment;
  firstUnit: string;
  units: Record<string, HomeUnit>;
  themes: HomeTheme[];
  texts: HomeText[];
  /** Null for an edition without a reading course. */
  kanaGoal: KanaGoal | null;
}) {
  const language = LANGUAGES[lang];
  const href = (path: string) => langHref(lang, path);

  // The prerender is the page of someone who has never been here. An empty
  // localStorage at build time is an absence of data, not a learner at zero:
  // whatever counts something waits for `ready`.
  const [{ progress, cards, path, kana, kanaDaily, textsRead, days }, , ready] = useStoredState(
    () => ({
      progress: getProgress(),
      cards: getStats(getCards(), readSettings().dailyNewCards),
      path: getPathProgress(),
      kana: kanaGoal ? storageGet<KanaProgress>(KEYS.kanaProgress, {}) : {},
      kanaDaily: kanaGoal ? storageGet<KanaDaily | null>(KEYS.kanaDaily, null) : null,
      textsRead: storageGet<string[]>(KEYS.readingCompleted, []),
      days: readStudyDays(),
    }),
    EMPTY
  );

  const learned = (signs: KanaGoal["hiragana"]) => signs.filter(({ id }) => isMastered(kana[id])).length;
  const hiragana = kanaGoal ? learned(kanaGoal.hiragana) : 0;
  const katakana = kanaGoal ? learned(kanaGoal.katakana) : 0;
  const onPath = path.completedUnits.length > 0;
  const started = onPath || cards.total > 0 || Object.keys(kana).length > 0;

  // One next step. The path supposes that the script can be read, so reading
  // comes first, until the learner has gone ahead without it.
  const readFirst = kanaGoal !== null && language.readingCourse !== null && !onPath && hiragana < HIRAGANA_READY;
  const unitId = units[path.currentUnit] ? path.currentUnit : firstUnit;
  const unit = units[unitId];

  const today = days ? localDayKey(new Date()) : "";
  // A returning learner's page starts blank rather than as a first visitor's.
  const wait = ready ? undefined : "until-ready";
  const kanaDone = kanaGoal !== null && katakana >= Math.min(HIRAGANA_READY, kanaGoal.katakana.length);
  const nextText = texts.find((text) => !textsRead.includes(text.id));

  const tasks: Task[] = [];
  if (cards.due > 0) {
    tasks.push({
      key: "cards",
      href: href("/revision/all"),
      title: `Réviser ${cards.due} carte${cards.due > 1 ? "s" : ""}`,
      note: "Les mots que tu allais oublier",
      minutes: Math.max(1, Math.round((cards.due * SECONDS_PER_CARD) / 60)),
    });
  } else if (cards.total > 0) {
    tasks.push({
      key: "cards",
      href: href("/revision"),
      title: "Réviser tes cartes",
      note: progress.todayReviewedCards > 0 ? `${progress.todayReviewedCards} revues aujourd’hui` : "Rien à revoir aujourd’hui",
      done: true,
    });
  }
  if (language.readingCourse && kanaGoal && !readFirst && !kanaDone) {
    tasks.push({
      key: "kana",
      href: href(`/${language.readingCourse.slug}`),
      title: "Séance de kana",
      note: `${hiragana + katakana} signes sur ${kanaGoal.hiragana.length + kanaGoal.katakana.length} acquis`,
      minutes: kanaDaily?.minutes ?? 15,
      done: kanaDaily?.days?.[today]?.done,
    });
  }
  if (readFirst && unit) {
    tasks.push({ key: "path", href: href("/path"), title: `Unité ${unit.position}`, note: unit.title });
  }
  if (nextText) {
    tasks.push({ key: "text", href: href("/reading"), title: "Lire un texte court", note: nextText.title, minutes: 3 });
  }

  return (
    <>
      {readFirst && kanaGoal && language.readingCourse ? (
        <Hero
          lang={lang}
          className={wait}
          above={ready && hiragana > 0 ? `${hiragana} hiragana sur ${kanaGoal.hiragana.length}` : "Pour commencer"}
          title={ready && hiragana > 0 ? "Continue les hiragana" : "Apprends d’abord à lire"}
          note="Le japonais s’écrit d’abord avec deux jeux de 46 signes. Le parcours suppose que tu sais les lire."
          href={href(`/${language.readingCourse.slug}`)}
          action={ready && hiragana > 0 ? "Continuer" : `Commencer par ${kanaGoal.hiragana[0].char}`}
          word={nextSigns(kanaGoal.hiragana, kana)}
        />
      ) : (
        unit && (
          <Hero
            lang={lang}
            className={wait}
            above={ready && onPath ? `Unité ${unit.position}, ${unit.level}` : "Pour commencer"}
            title={unit.title}
            href={href(`/path/${unitId}`)}
            action={ready && onPath ? "Continuer" : "Commencer la première unité"}
            word={unit.word?.term ?? language.nameNative}
            caption={unit.word}
          />
        )
      )}

      <div className="page grid gap-x-16 gap-y-14 lg:grid-cols-[1.35fr_1fr]">
        <section className={wait}>
          <h2 className="mb-3 text-xl md:text-2xl">{started ? "Aujourd’hui" : "Comment ça marche"}</h2>
          {started ? (
            <ul className="ruled">
              {tasks.map((task) => (
                <TaskRow key={task.key} task={task} />
              ))}
            </ul>
          ) : (
            <Method lang={lang} units={Object.keys(units).length} />
          )}
        </section>

        <section>
          <div className="mb-3 flex items-baseline justify-between gap-4">
            <h2 className={cn("text-xl md:text-2xl", wait)}>
              {progress.currentStreak > 1 ? `${progress.currentStreak} jours d’affilée` : "Un tampon par jour"}
            </h2>
            <IntentLink href={href("/progress")} className="link tap-target text-sm">
              Progression
            </IntentLink>
          </div>
          <StampCard studied={days} language={language} />
          {ready && !started && <p className="mt-3 text-sm text-soft">Étudie aujourd’hui et tu gagnes le premier.</p>}
        </section>

        <section className="lg:col-span-2">
          <h2 className="mb-3 text-xl md:text-2xl">Le vocabulaire par thème</h2>
          <div className="grid gap-x-16 md:grid-cols-2">
            {themes.map((theme) => {
              const done = ready && progress.lessonsCompleted.includes(theme.id);
              return (
                <ContentsRow
                  key={theme.id}
                  href={href(`/lessons/${theme.slug}`)}
                  glyph={theme.glyph}
                  contentLang={language.contentLang}
                  title={theme.title}
                  native={theme.titleNative}
                  aside={done ? "terminé" : `${theme.words} mots`}
                  tone={done ? "done" : "open"}
                  className="border-b border-rule"
                />
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
}

/** The first signs still to learn, a line of the table's worth. */
function nextSigns(signs: KanaGoal["hiragana"], progress: KanaProgress): string {
  const from = Math.max(0, signs.findIndex(({ id }) => !isMastered(progress[id])));
  return signs
    .slice(from, from + 4)
    .map(({ char }) => char)
    .join("");
}

// ── The sheet ─────────────────────────────────────────────────────────

/**
 * What to do next, on a sheet of practice squares: the word is printed once,
 * then twice in grey to be traced over, as in an exercise book.
 */
function Hero({
  lang,
  className,
  above,
  title,
  note,
  href,
  action,
  word,
  caption,
}: {
  lang: LanguageSegment;
  className?: string;
  above: string;
  title: string;
  note?: string;
  href: string;
  action: string;
  word: string;
  caption?: HomeWord;
}) {
  const { contentLang } = LANGUAGES[lang];
  const displayMode = useDisplayMode();
  return (
    <section className="sheet [--cols:4] md:[--cols:10]">
      <div className={cn("sheet-in md:min-h-[calc(var(--cell)*4)]", className)}>
        <PracticeSheet word={word} lang={contentLang} />
        <div className="flex flex-col items-start px-(--gutter) pt-6 pb-8 md:absolute md:inset-y-0 md:left-0 md:w-[calc(var(--cell)*5.5)] md:justify-center md:px-0 md:py-8">
          <p className="mb-2 text-white/85">{above}</p>
          <h1 className={title.length > 34 ? "text-2xl md:text-[2.875rem]" : "text-3xl md:text-[3.5rem]"}>
            <Mixed>{title}</Mixed>
          </h1>
          {note && <p className="mt-3 max-w-[44ch] text-white/90">{note}</p>}
          <Link href={href} className="btn-primary mt-6 md:mt-8">
            {action}
          </Link>
          {caption && (
            <p className="mt-6 flex items-center gap-2 text-white/90 md:mt-8">
              <AudioButton text={caption.term} className="text-white hover:bg-white/15" />
              <span>
                <span className="chinese text-lg" lang={contentLang}>
                  {caption.term}
                </span>{" "}
                <PinyinDisplay
                  romanization={caption.romanization}
                  reading={caption.reading === caption.term ? undefined : caption.reading}
                  mode={displayMode}
                  className="text-white/90"
                />
                <span className="block text-sm">{caption.french}</span>
              </span>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

/** Lines of four on a phone; on a desktop, columns of four from the right. */
function PracticeSheet({ word, lang }: { word: string; lang: string }) {
  const chars = [...word];
  const lines = Math.ceil(chars.length / 4);
  // Two printed lines leave no room to trace on a phone, and little beside the title.
  const copies = lines > 1 ? [1] : [1, 0.3, 0.13];
  return (
    <span
      aria-hidden="true"
      lang={lang}
      className="chinese grid grid-cols-[repeat(4,var(--cell))] leading-none md:absolute md:top-0 md:right-0 md:auto-cols-(--cell) md:grid-flow-col md:grid-cols-none md:grid-rows-[repeat(4,var(--cell))] md:[direction:rtl]"
      style={{ fontSize: "calc(var(--cell) * 0.8)" }}
    >
      {copies.map((opacity, copy) =>
        Array.from({ length: lines * 4 }, (_, i) => (
          <span
            key={`${copy}-${i}`}
            className={cn(
              "grid size-(--cell) place-items-center",
              copy === 2 && "max-md:hidden",
              // The long-vowel mark stands up in a column.
              chars[i] === "ー" && "md:rotate-90 md:-scale-y-100"
            )}
            style={{ opacity }}
          >
            {chars[i] ?? ""}
          </span>
        ))
      )}
    </span>
  );
}

// ── Today ─────────────────────────────────────────────────────────────

interface Task {
  key: string;
  href: string;
  title: string;
  note: string;
  minutes?: number;
  done?: boolean;
}

function TaskRow({ task }: { task: Task }) {
  return (
    <li>
      <IntentLink href={task.href} className="group flex min-h-18 items-center gap-4 py-3 hover:bg-wash">
        {task.done ? (
          <svg viewBox="0 0 30 30" className="size-8 shrink-0 text-pen" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
            <path d="M21 5C13 1 4 6 4 15s8 12 14 11 10-8 8-14S18 3 12 4" />
          </svg>
        ) : (
          <span aria-hidden="true" className="mx-0.5 size-7 shrink-0 rounded-sm border-[1.5px] border-spot" />
        )}
        <span className="min-w-0 flex-1">
          <span className={cn("block font-bold", task.done ? "text-soft" : "group-hover:text-spot")}>{task.title}</span>
          <span className="block text-sm text-soft">{task.note}</span>
        </span>
        <span className="shrink-0 text-sm text-soft tabular-nums">{task.done ? "fait" : task.minutes && `${task.minutes} min`}</span>
      </IntentLink>
    </li>
  );
}

/** For someone who has never been here: the three things this site does. */
function Method({ lang, units }: { lang: LanguageSegment; units: number }) {
  const { contentLang, navGlyphs, phonology, readingCourse, levels, signs } = LANGUAGES[lang];
  const steps = [
    readingCourse
      ? { glyph: signs.kana.text[0], path: `/${readingCourse.slug}`, title: "Tu apprends à lire", note: "Les kana, signe par signe, avec leur son et un moyen de les retenir." }
      : { glyph: signs.phonology.text[0], path: `/${phonology.slug}`, title: "Tu entends les tons", note: "Une même syllabe change de sens selon son ton : l’oreille se forme en premier." },
    { glyph: navGlyphs.learn, path: "/path", title: "Tu suis le parcours", note: `${units} unités, des premiers mots au niveau ${levels.code} ${levels.ascending ? "4" : "N2"}, chacune avec un cours et des exercices.` },
    { glyph: navGlyphs.review, path: "/revision", title: "Tu révises quelques minutes par jour", note: "Chaque mot revient juste avant que tu l’oublies." },
  ];
  return (
    <ol className="ruled">
      {steps.map((step) => (
        <li key={step.path}>
          <IntentLink href={langHref(lang, step.path)} className="group flex items-center gap-4 py-4 hover:bg-wash">
            <Glyph char={step.glyph} lang={contentLang} />
            <span className="min-w-0">
              <span className="block font-bold group-hover:text-spot">{step.title}</span>
              <span className="block text-sm text-soft">{step.note}</span>
            </span>
          </IntentLink>
        </li>
      ))}
    </ol>
  );
}
