import type { SM2Card } from "@/types";
import { countToReview, newCardsLeftToday } from "@/lib/cards";
// Metadata only: grouping needs a unit's number, title and chapter, never its
// sections or exercises. /revision is a client route, so importing
// @/data/server here would ship the whole catalogue to the browser.
import { courseMeta, getUnitMetaById, getLevelForUnit, unitPosition } from "@/data/meta";
import { getLanguage, levelName, type LanguageCode, type LanguageSegment } from "@/lib/language";

// ── Revision context ────────────────────────────────────────────────

/**
 * What a lesson contributes to a group label. The lesson modules themselves are
 * hundreds of kilobytes of vocabulary and dialogue, so the caller — a server
 * component — resolves them and passes down only these four fields.
 */
export interface LessonRef {
  id: string;
  slug: string;
  title: string;
  titleNative?: string;
}

/**
 * Everything grouping needs about the edition being revised. One object rather
 * than two positional arguments, because every exported function takes it.
 */
export interface RevisionContext {
  code: LanguageCode;
  lessons: LessonRef[];
  /** The learner's quota of new cards a day: a count of cards to review stops there. */
  dailyNewCards: number;
}

// ── Card source parsing ─────────────────────────────────────────────

interface CardSource {
  unitId?: string;
  chapterNum?: number;
  level?: number;
  lessonSlug?: string;
}

function getCardSource(ctx: RevisionContext, card: SM2Card): CardSource {
  const result: CardSource = {};

  // Course cards: id = "course-unit-XX-character" and lessonId = "unit-XX"
  if (card.id.startsWith("course-")) {
    const match = card.id.match(/^course-(unit-\d+)-/);
    if (match) result.unitId = match[1];
  }

  // Fallback: use lessonId field
  if (!result.unitId && card.lessonId?.startsWith("unit-")) {
    result.unitId = card.lessonId;
  }

  // Lesson cards: id = "lessonSlug-character" or lessonId = "lesson-slug"
  if (!result.unitId && card.lessonId) {
    const lesson = ctx.lessons.find((l) => l.id === card.lessonId || l.slug === card.lessonId);
    if (lesson) result.lessonSlug = lesson.slug;
  }

  // Reading cards: id = "reading-character-timestamp"
  if (!result.unitId && !result.lessonSlug && card.id.startsWith("reading-")) {
    result.lessonSlug = "__reading__";
  }

  // Resolve chapter and proficiency level from unit
  if (result.unitId) {
    const unit = getUnitMetaById(ctx.code, result.unitId);
    if (unit) {
      result.chapterNum = unit.chapter;
      const level = getLevelForUnit(ctx.code, unit);
      if (level) result.level = level.level;
    }
  }

  return result;
}

function isWeak(card: SM2Card): boolean {
  const fsrs = card.fsrs;
  if (!fsrs) return card.interval < 5;
  return fsrs.stability < 5;
}

// ── Grouping ────────────────────────────────────────────────────────

export interface TopicGroup {
  /** A unit id, a lesson slug, "chapter-2", "level-5"…: how a group is named is the page's business. */
  id: string;
  cards: SM2Card[];
  dueCount: number;
  weakCount: number;
  masteredCount: number;
}

export interface RevisionTopic extends TopicGroup {
  score: number;
}

function groupBy(ctx: RevisionContext, cards: SM2Card[], idOf: (source: CardSource) => string): TopicGroup[] {
  const groups = new Map<string, SM2Card[]>();
  for (const card of cards) {
    const id = idOf(getCardSource(ctx, card));
    const group = groups.get(id);
    if (group) group.push(card);
    else groups.set(id, [card]);
  }
  const newLeft = newCardsLeftToday(cards, ctx.dailyNewCards);
  return [...groups].map(([id, group]) => ({
    id,
    cards: group,
    dueCount: countToReview(group, newLeft),
    weakCount: group.filter(isWeak).length,
    masteredCount: group.filter((c) => c.interval >= 21).length,
  }));
}

export function groupCardsByUnit(ctx: RevisionContext, cards: SM2Card[]): TopicGroup[] {
  return groupBy(ctx, cards, (source) => source.unitId || source.lessonSlug || "__other__").sort(
    (a, b) => b.dueCount - a.dueCount
  );
}

/** In the order of the course, "chapter-0" being what lies outside it. */
export function groupCardsByChapter(ctx: RevisionContext, cards: SM2Card[]): TopicGroup[] {
  const number = (group: TopicGroup) => parseInt(group.id.replace("chapter-", ""));
  return groupBy(ctx, cards, (source) => `chapter-${source.chapterNum ?? 0}`).sort((a, b) => number(a) - number(b));
}

/**
 * Groups by proficiency level — HSK for Mandarin, JLPT for Japanese.
 *
 * The topic id carries the bare level number ("level-5"), never the scale's
 * name: the scale belongs to the edition, the id is only a key.
 */
export function groupCardsByLevel(ctx: RevisionContext, cards: SM2Card[]): TopicGroup[] {
  // Table order, not numeric order: JLPT counts down, HSK counts up, and the
  // reader expects the easiest level first either way. Cards with no level
  // ("level-0") sit at the end.
  const order = courseMeta(ctx.code).levels.map((level) => `level-${level.level}`);
  const rank = (group: TopicGroup) => order.indexOf(group.id) + 1 || Infinity;
  return groupBy(ctx, cards, (source) => `level-${source.level ?? 0}`).sort((a, b) => rank(a) - rank(b));
}

// ── Smart recommendation algorithm ──────────────────────────────────

export function getRecommendedTopics(
  ctx: RevisionContext,
  cards: SM2Card[],
  maxTopics = 5
): RevisionTopic[] {
  const unitGroups = groupCardsByUnit(ctx, cards);

  const scored: RevisionTopic[] = unitGroups
    // Nothing to serve, nothing to recommend: a tiebreaker on the card count used
    // to list every topic, up to date or not.
    .filter((g) => g.dueCount > 0)
    .map((g) => ({
      ...g,
      // Score: due cards matter most, then weak cards, then total cards for tiebreaking
      score: g.dueCount * 3 + g.weakCount * 2 + Math.min(g.cards.length, 5),
    }))
    .sort((a, b) => b.score - a.score);

  if (scored.length <= maxTopics) return scored;

  // Diversify: avoid 2 consecutive topics from same chapter — as long as there
  // is another one to pick. A lesson outside the parcours has no chapter to repeat.
  const selected: RevisionTopic[] = [];
  let lastChapter: number | undefined;
  const chapterOf = (topic: RevisionTopic) => getCardSource(ctx, topic.cards[0]).chapterNum;

  while (selected.length < maxTopics) {
    const other = scored.findIndex((t) => lastChapter === undefined || chapterOf(t) !== lastChapter);
    const [topic] = scored.splice(Math.max(0, other), 1);
    selected.push(topic);
    lastChapter = chapterOf(topic);
  }

  return selected;
}

// ── Filter cards by topic ID ────────────────────────────────────────

export function filterCardsByTopic(
  ctx: RevisionContext,
  cards: SM2Card[],
  topicId: string
): SM2Card[] {
  if (topicId === "all") return cards;

  if (topicId === "recommended") {
    const topics = getRecommendedTopics(ctx, cards);
    const ids = new Set(topics.flatMap((t) => t.cards.map((c) => c.id)));
    return cards.filter((c) => ids.has(c.id));
  }

  if (topicId.startsWith("unit-")) {
    return cards.filter((c) => getCardSource(ctx, c).unitId === topicId);
  }

  if (topicId.startsWith("chapter-")) {
    const num = parseInt(topicId.replace("chapter-", ""));
    return cards.filter((c) => (getCardSource(ctx, c).chapterNum ?? 0) === num);
  }

  if (topicId.startsWith("level-")) {
    const num = parseInt(topicId.replace("level-", ""));
    return cards.filter((c) => (getCardSource(ctx, c).level ?? 0) === num);
  }

  // Lesson slug, "__reading__" or "__other__": the key groupCardsByUnit gave it.
  return cards.filter((c) => {
    const source = getCardSource(ctx, c);
    return !source.unitId && (source.lessonSlug ?? "__other__") === topicId;
  });
}

/** Label of a revision topic id, for a heading. Mirrors the ids built above. */
export function topicLabel(segment: LanguageSegment, topicId: string): string {
  if (topicId === "all") return "Toutes les cartes";
  if (topicId === "recommended") return "Recommandé";
  if (topicId === "chapter-0" || topicId === "level-0") return "Hors parcours";
  if (topicId === "__other__" || topicId === "__reading__") return "Autres";
  if (topicId.startsWith("unit-")) {
    const code = getLanguage(segment)?.code;
    const position = code ? unitPosition(code, topicId) : 0;
    return position > 0 ? `Unité ${position}` : topicId;
  }
  if (topicId.startsWith("chapter-")) return `Chapitre ${topicId.replace("chapter-", "")}`;
  if (topicId.startsWith("level-")) {
    const language = getLanguage(segment);
    if (!language) return topicId;
    return levelName(language, parseInt(topicId.replace("level-", "")));
  }
  return topicId;
}
