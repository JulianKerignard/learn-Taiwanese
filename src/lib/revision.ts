// The decks of the review page: which cards belong together, and what each deck
// owes. cards.ts says whether one card is owed, review.ts runs a sitting; this
// module only sorts cards into decks, so that /revision/<deck id> opens exactly
// the cards its line on the page has counted.

// Metadata only: @/data/server would ship the whole catalogue to the browser.
import { courseMeta, getLevelForUnit, getUnitMetaById, unitPosition } from "@/data/meta";
import { countToReview, isDue, newCardsLeftToday, recallChance } from "@/lib/cards";
import { LANGUAGES, levelName, type LanguageCode, type LanguageSegment } from "@/lib/language";
import type { SM2Card } from "@/types";

/** What a deck needs from a lesson: the page resolves it, the lesson modules being far too heavy for the browser. */
export interface LessonRef {
  id: string;
  slug: string;
  title: string;
  titleNative?: string;
}

export interface RevisionContext {
  code: LanguageCode;
  lessons: LessonRef[];
  /** The learner's quota of new cards a day: a count of cards to review stops there. */
  dailyNewCards: number;
}

// ── Where a card comes from ─────────────────────────────────────────

type Grouping = "unit" | "chapter" | "level";

/** The unit a card was added from, or else its lesson, its text, or nothing known (the dictionary). */
function sourceOf(ctx: RevisionContext, { id, lessonId }: SM2Card): string {
  const unit = id.match(/^course-(unit-\d+)-/)?.[1] ?? (lessonId?.startsWith("unit-") ? lessonId : undefined);
  if (unit) return unit;
  const lesson = lessonId && ctx.lessons.find((l) => l.id === lessonId || l.slug === lessonId);
  if (lesson) return lesson.slug;
  return id.startsWith("reading-") ? "__reading__" : "__other__";
}

/**
 * The deck of a card: "unit-07", a lesson's slug, "chapter-2", "level-5". What
 * lies outside the course is in "chapter-0" and "level-0". A level is its bare
 * number, the name of the scale belongs to the edition.
 */
function deckOf(ctx: RevisionContext, card: SM2Card, by: Grouping): string {
  const source = sourceOf(ctx, card);
  if (by === "unit") return source;
  const unit = getUnitMetaById(ctx.code, source);
  if (by === "chapter") return `chapter-${unit?.chapter ?? 0}`;
  return `level-${(unit && getLevelForUnit(ctx.code, unit)?.level) ?? 0}`;
}

/** The cards of a deck, from the id its line links to. */
export function filterCardsByTopic(ctx: RevisionContext, cards: SM2Card[], topicId: string): SM2Card[] {
  if (topicId === "all") return cards;
  const by = topicId.startsWith("chapter-") ? "chapter" : topicId.startsWith("level-") ? "level" : "unit";
  return cards.filter((card) => deckOf(ctx, card, by) === topicId);
}

// ── Decks ───────────────────────────────────────────────────────────

export interface TopicGroup {
  /** See deckOf(). How a deck is named is the page's business. */
  id: string;
  cards: SM2Card[];
  dueCount: number;
  masteredCount: number;
}

function groupBy(ctx: RevisionContext, cards: SM2Card[], by: Grouping): TopicGroup[] {
  const groups = new Map<string, SM2Card[]>();
  for (const card of cards) {
    const id = deckOf(ctx, card, by);
    const group = groups.get(id);
    if (group) group.push(card);
    else groups.set(id, [card]);
  }
  const newLeft = newCardsLeftToday(cards, ctx.dailyNewCards);
  return [...groups].map(([id, group]) => ({
    id,
    cards: group,
    dueCount: countToReview(group, newLeft),
    masteredCount: group.filter((c) => c.interval >= 21).length,
  }));
}

/** In the order of `ids`, then the rest. */
function inOrder(groups: TopicGroup[], ids: string[]): TopicGroup[] {
  const rank = ({ id }: TopicGroup) => (ids.includes(id) ? ids.indexOf(id) : ids.length);
  return groups.sort((a, b) => rank(a) - rank(b));
}

export const groupCardsByUnit = (ctx: RevisionContext, cards: SM2Card[]): TopicGroup[] =>
  groupBy(ctx, cards, "unit").sort((a, b) => b.dueCount - a.dueCount);

export const groupCardsByChapter = (ctx: RevisionContext, cards: SM2Card[]): TopicGroup[] =>
  inOrder(groupBy(ctx, cards, "chapter"), courseMeta(ctx.code).chapters.map(({ number }) => `chapter-${number}`));

/** The easiest level first, as the table has them: JLPT counts down, HSK counts up. */
export const groupCardsByLevel = (ctx: RevisionContext, cards: SM2Card[]): TopicGroup[] =>
  inOrder(groupBy(ctx, cards, "level"), courseMeta(ctx.code).levels.map(({ level }) => `level-${level}`));

/**
 * The decks to open first: those where the most words are being lost. Each card
 * owed counts for the chance that it is already forgotten, so ten words a month
 * late come before fifteen due this morning. New words have nothing to lose:
 * they only settle a tie.
 */
export function getRecommendedTopics(ctx: RevisionContext, cards: SM2Card[], maxTopics = 5): TopicGroup[] {
  const now = Date.now();
  const losses = (group: TopicGroup) => group.cards.filter(isDue).reduce((sum, card) => sum + 1 - recallChance(card, now), 0);
  return groupCardsByUnit(ctx, cards)
    .filter((group) => group.dueCount > 0)
    .map((group) => ({ group, lost: losses(group) }))
    .sort((a, b) => b.lost - a.lost)
    .slice(0, maxTopics)
    .map(({ group }) => group);
}

/** The heading of a sitting. A lesson's deck takes the lesson's title, which the page has. */
export function topicLabel(segment: LanguageSegment, topicId: string): string {
  const language = LANGUAGES[segment];
  if (topicId === "all") return "Toutes les cartes";
  if (topicId === "chapter-0" || topicId === "level-0") return "Hors parcours";
  if (topicId === "__reading__") return "Mots de tes lectures";
  if (topicId === "__other__") return "Autres cartes";
  if (topicId.startsWith("chapter-")) return `Chapitre ${topicId.slice("chapter-".length)}`;
  if (topicId.startsWith("level-")) return levelName(language, Number(topicId.slice("level-".length)));
  const position = unitPosition(language.code, topicId);
  return position > 0 ? `Unité ${position}` : topicId;
}
