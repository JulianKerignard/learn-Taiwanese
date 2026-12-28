"use client";

import { memo, useMemo, useState } from "react";
import { useContentLang } from "@/components/ContentLanguage";
import Mixed from "@/components/Mixed";
import { EDGE_TO_EDGE, InkGlyph, InkKey, SignButton, SignGrid } from "@/components/signs/Ink";
import InkCount from "@/components/signs/InkCount";
import Pick from "@/components/signs/Pick";
import { scoreLine } from "@/components/signs/quiz";
import SignSheet from "@/components/signs/SignSheet";
import { useSheetSign } from "@/components/signs/useSheetSign";
import { cn } from "@/lib/cn";
import { kanjiReadings } from "@/lib/kanji";
import { LANGUAGES, levelName, type LanguageSegment } from "@/lib/language";
import { SKIP_OFFSCREEN } from "@/lib/offscreen";
import type { KanaMastery } from "@/types/kana";
import type { KanjiProgress } from "@/types/kanji";
import { NOUN, cardsOf, kanjiSearch, lessonGroups, lessonTitle, meaningLabel, type KanjiCard, type KanjiCourse } from "./kanji-ui";
import KanjiNotes, { Meaning } from "./KanjiNotes";

type Order = "path" | "level";

/** Squares skipped together while off screen: whole lines of 6, 12 and 20. */
const CHUNK = 60;

const chunksOf = (kanji: KanjiCard[]) =>
  Array.from({ length: Math.ceil(kanji.length / CHUNK) }, (_, i) => kanji.slice(i * CHUNK, (i + 1) * CHUNK));

/** Every kanji on one wall, in the order they are learned, filled in with ink as they are known. */
export default function KanjiWall({ lang, course, progress }: { lang: LanguageSegment; course: KanjiCourse; progress: KanjiProgress }) {
  const { kanji, words, lessons } = course;
  const language = LANGUAGES[lang];
  const [order, setOrder] = useState<Order>("path");
  const [query, setQuery] = useState("");
  const [selected, show] = useSheetSign();

  // The lessons already are in the order of the path.
  const inOrder = useMemo(() => cardsOf(kanji, lessons.flatMap((lesson) => lesson.kanji)), [kanji, lessons]);
  const blocks = useMemo(
    () =>
      order === "path"
        ? lessonGroups(lessons).map(({ level, lessons: own }) => ({
            title: level === null ? "Hors parcours" : `Parcours ${levelName(language, level)}`,
            kanji: cardsOf(kanji, own.flatMap((lesson) => lesson.kanji)),
          }))
        : ([5, 4, 3, 2, 1] as const)
            .map((level) => ({ title: levelName(language, level), kanji: inOrder.filter((k) => k.jlpt === level) }))
            .filter((block) => block.kanji.length > 0),
    [order, kanji, lessons, inOrder, language]
  );

  const rank = kanjiSearch(query);
  const found =
    rank &&
    inOrder
      .map((card) => ({ card, distance: rank(card) }))
      .filter((hit): hit is { card: KanjiCard; distance: number } => hit.distance !== null)
      .sort((a, b) => a.distance - b.distance)
      .map(({ card }) => card);

  const current = kanji.find((k) => k.char === selected);
  const lesson = current && lessons.find((other) => other.kanji.includes(current.char));
  const count = (own: KanjiCard[]) => <InkCount ids={own.map((k) => k.char)} noun={NOUN} progress={progress} className="shrink-0" />;

  return (
    <div className="page pt-6 md:pt-10">
      <div className="grid gap-x-14 gap-y-4 md:grid-cols-2 md:items-end">
        <div>
          <div className="mb-2 flex items-baseline justify-between gap-6">
            <label htmlFor="kanji-search" className="font-semibold">
              Chercher un kanji
            </label>
            {count(kanji)}
          </div>
          <input
            id="kanji-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Sens, lecture (みず, mizu) ou kanji"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            className="field"
          />
        </div>
        {!found && (
          <Pick
            legend="Ranger les kanji"
            hideLegend
            className="grid-cols-2"
            options={[
              { id: "path", label: "Par leçon" },
              { id: "level", label: "Par niveau" },
            ]}
            value={order}
            onChange={setOrder}
          />
        )}
      </div>

      <div className={cn(current && "pb-[60svh]")}>
        {found ? (
          <Results query={query.trim()} kanji={found} progress={progress} selected={selected} onSelect={show} />
        ) : (
          <>
            <InkKey text={language.signs.kanji.text[0]} className="mt-4 md:mt-5" />
            {blocks.map((block) => (
              <section key={block.title} className="mt-8 md:mt-10">
                <div className="flex items-baseline justify-between gap-6">
                  <h2 className="text-xl md:text-2xl">{block.title}</h2>
                  {count(block.kanji)}
                </div>
                <div className="mt-3">
                  {chunksOf(block.kanji).map((chunk) => (
                    <Squares key={chunk[0].char} kanji={chunk} progress={progress} selected={selected} onSelect={show} />
                  ))}
                </div>
              </section>
            ))}
          </>
        )}

        <SignSheet
          sign={current?.char}
          onClose={() => show(null)}
          title={
            current && (
              <>
                <Meaning card={current} language={language} className="[--size:1.875rem] md:[--size:2.5rem]" />
                <p className="mt-3 text-sm text-pretty text-white/85">
                  {lesson && <Mixed>{lessonTitle(lesson)}</Mixed>}
                  <br />
                  {scoreLine(progress[current.char])}
                </p>
              </>
            )
          }
        >
          {current && <KanjiNotes card={current} words={words} />}
        </SignSheet>
      </div>
    </div>
  );
}

function Squares({
  kanji,
  progress,
  selected,
  onSelect,
}: {
  kanji: KanjiCard[];
  progress: KanjiProgress;
  selected: string | null;
  onSelect: (char: string) => void;
}) {
  return (
    <SignGrid
      className={cn(
        SKIP_OFFSCREEN,
        EDGE_TO_EDGE,
        // The next block draws the rule between them.
        "not-last:*:border-b-0 [--n:6] [--offscreen-size:40.5rem] md:[--n:12] md:[--offscreen-size:22rem] lg:[--n:20] lg:[--offscreen-size:10.6rem]"
      )}
    >
      {kanji.map((k) => (
        <SignButton
          key={k.char}
          id={k.char}
          text={k.char}
          label={meaningLabel(k)}
          mastery={progress[k.char]}
          selected={k.char === selected}
          onSelect={onSelect}
        />
      ))}
    </SignGrid>
  );
}

/** What the search finds, the closest first, with enough to tell them apart. */
function Results({
  query,
  kanji,
  progress,
  selected,
  onSelect,
}: {
  query: string;
  kanji: KanjiCard[];
  progress: KanjiProgress;
  selected: string | null;
  onSelect: (char: string) => void;
}) {
  return (
    <>
      <p role="status" className="mt-6">
        {kanji.length > 0
          ? `${kanji.length} kanji pour «\u00a0${query}\u00a0».`
          : `Ce cours n’a pas de kanji pour «\u00a0${query}\u00a0».`}
      </p>
      <ul className="mt-4 md:grid md:grid-cols-2 md:gap-x-14">
        {kanji.map((k) => (
          <Result key={k.char} card={k} mastery={progress[k.char]} selected={k.char === selected} onSelect={onSelect} />
        ))}
      </ul>
    </>
  );
}

const Result = memo(function Result({
  card,
  mastery,
  selected,
  onSelect,
}: {
  card: KanjiCard;
  mastery: KanaMastery | undefined;
  selected: boolean;
  onSelect: (char: string) => void;
}) {
  const contentLang = useContentLang();
  return (
    <li className={cn(SKIP_OFFSCREEN, "border-b border-rule [--offscreen-size:5.6rem] first:border-t md:[&:nth-child(2)]:border-t")}>
      <button
        type="button"
        onClick={() => onSelect(card.char)}
        aria-pressed={selected}
        className={cn("flex w-full cursor-pointer items-center gap-4 py-2.5 text-left hover:bg-wash focus-visible:-outline-offset-3", selected && "bg-wash")}
      >
        <InkGlyph text={card.char} mastery={mastery} size="4.25rem" />
        <span className="min-w-0">
          <span className="sr-only">{card.char}, </span>
          <strong className="block text-lg leading-tight">
            <Mixed>{card.meanings.join(", ")}</Mixed>
          </strong>
          <span lang={contentLang} className="chinese block truncate text-soft">
            {kanjiReadings(card).join("、")}
          </span>
        </span>
      </button>
    </li>
  );
});
