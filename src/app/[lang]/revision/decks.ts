// Metadata only: see src/lib/revision.ts.
import { courseMeta, getUnitMetaById, unitPosition } from "@/data/meta";
import { isNewCard } from "@/lib/cards";
import { levelName, type LanguageConfig } from "@/lib/language";
import {
  getRecommendedTopics,
  groupCardsByChapter,
  groupCardsByLevel,
  groupCardsByUnit,
  type RevisionContext,
  type TopicGroup,
} from "@/lib/revision";
import type { SM2Card } from "@/types";
import type { DeckLesson } from "./lessonRefs";

export type DeckView = "first" | "level" | "chapter" | "unit";

/** The views that follow the course, and print its numbers. */
export const NUMBERED: ReadonlySet<DeckView> = new Set(["chapter", "unit"]);

/** A group of cards, as a line of the list. */
export interface Deck {
  id: string;
  glyph: string;
  title: string;
  native?: string;
  /** Its number in the path; none for what lies outside. */
  number?: number;
  total: number;
  due: number;
  /** Three weeks or more before the next review. */
  mature: number;
  unseen: number;
}

const NUMERALS = "一二三四五六七八九十";

type Names = Pick<Deck, "glyph" | "title" | "native" | "number">;

/** Who a group is, from the id revision.ts gave it. */
function names(language: LanguageConfig, lessons: DeckLesson[], id: string): Names {
  const { code, signs } = language;
  if (id === "chapter-0" || id === "level-0") return { glyph: signs.lessons.text[0], title: "Hors parcours" };
  if (id === "__reading__") return { glyph: signs.reading.text[0], title: "Mots de tes lectures" };

  const unit = getUnitMetaById(code, id);
  if (unit) return { glyph: unit.icon, title: unit.title, native: unit.titleNative, number: unitPosition(code, id) };

  const number = Number(id.split("-")[1]);
  const { chapters, levels } = courseMeta(code);
  const chapter = id.startsWith("chapter-") && chapters.find((c) => c.number === number);
  if (chapter) return { glyph: NUMERALS[number - 1], title: chapter.title, native: chapter.titleNative, number };
  const level = id.startsWith("level-") && levels.find((l) => l.level === number);
  if (level) return { glyph: NUMERALS[number - 1], title: levelName(language, number), native: level.titleNative };

  const lesson = lessons.find((l) => l.slug === id);
  if (lesson) return { glyph: lesson.icon, title: lesson.title, native: lesson.titleNative };
  return { glyph: language.glyph, title: "Autres cartes" };
}

/** The decks of one view: the most pressing first, or in the order of the course, then what lies outside. */
export function listDecks(
  language: LanguageConfig,
  lessons: DeckLesson[],
  cards: SM2Card[],
  dailyNewCards: number,
  view: DeckView
): Deck[] {
  const context: RevisionContext = { code: language.code, lessons, dailyNewCards };
  const groups: TopicGroup[] =
    view === "first"
      ? getRecommendedTopics(context, cards)
      : { level: groupCardsByLevel, chapter: groupCardsByChapter, unit: groupCardsByUnit }[view](context, cards);

  const decks = groups.map(
    (group): Deck => ({
      id: group.id,
      ...names(language, lessons, group.id),
      total: group.cards.length,
      due: group.dueCount,
      mature: group.masteredCount,
      unseen: group.cards.filter(isNewCard).length,
    })
  );
  return NUMBERED.has(view) ? decks.sort((a, b) => (a.number ?? Infinity) - (b.number ?? Infinity)) : decks;
}
