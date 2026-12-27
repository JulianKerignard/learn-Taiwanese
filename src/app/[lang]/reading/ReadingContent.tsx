"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { storageGet, storageSet, KEYS } from "@/lib/storage";
import ReadingText, { type GradedText } from "@/components/ReadingText";
import { LANGUAGES, type LanguageSegment } from "@/lib/language";
import { BookOpen, Check, ChevronRight, Filter } from "lucide-react";
import { useClientState } from "@/lib/use-client-state";
import { useHashView } from "@/lib/use-hash-view";

const READ_KEY = KEYS.readingCompleted;

function getReadTexts(): Set<string> {
  const arr = storageGet<string[]>(READ_KEY, []);
  return new Set(arr);
}

function saveReadTexts(ids: Set<string>) {
  storageSet(READ_KEY, [...ids]);
}

const levelConfig = {
  1: { label: "Niveau 1", color: "bg-green-100 text-green-700 border-green-200", dot: "bg-green-500" },
  2: { label: "Niveau 2", color: "bg-amber-100 text-amber-700 border-amber-200", dot: "bg-amber-500" },
  3: { label: "Niveau 3", color: "bg-red-100 text-red-700 border-red-200", dot: "bg-red-500" },
} as const;

/**
 * The graded reading library of one edition.
 *
 * The texts arrive as props: the page above resolves them on the server so that
 * neither corpus is imported from the browser bundle.
 */
const NO_TEXTS_READ = new Set<string>();

export default function ReadingContent({
  lang,
  gradedTexts,
}: {
  lang: LanguageSegment;
  gradedTexts: GradedText[];
}) {
  const [selectedLevel, setSelectedLevel] = useState<1 | 2 | 3 | null>(null);
  // In the URL: Back returns to the list, a refresh stays on the text.
  const [activeReading, setActiveReading] = useHashView();
  const [readTexts, setReadTexts] = useClientState<Set<string>>(getReadTexts, NO_TEXTS_READ);

  const language = LANGUAGES[lang];

  const filteredTexts = selectedLevel
    ? gradedTexts.filter((t) => t.level === selectedLevel)
    : gradedTexts;

  const activeText = gradedTexts.find((t) => t.id === activeReading);

  const countByLevel = (level: 1 | 2 | 3) =>
    gradedTexts.filter((t) => t.level === level && readTexts.has(t.id)).length;

  const totalByLevel = (level: 1 | 2 | 3) =>
    gradedTexts.filter((t) => t.level === level).length;

  function markAsRead(id: string) {
    const updated = new Set(readTexts);
    if (updated.has(id)) {
      updated.delete(id);
    } else {
      updated.add(id);
    }
    setReadTexts(updated);
    saveReadTexts(updated);
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <BookOpen className="text-primary" size={22} />
          </div>
          <div>
            <h1 className="text-display font-bold text-stone-900">Lecture gradée</h1>
            <p className="text-sm text-stone-500">
              Apprends par l&apos;immersion avec des textes adaptés à ton niveau
            </p>
          </div>
        </div>

        {/* Progress counters */}
        <div className="mt-4 flex flex-wrap gap-3">
          {([1, 2, 3] as const).map((level) => (
            <div
              key={level}
              className="flex items-center gap-2 rounded-lg border border-stone-100 bg-white px-3 py-2"
            >
              <div className={cn("h-2 w-2 rounded-full", levelConfig[level].dot)} />
              <span className="text-xs text-stone-500">{levelConfig[level].label}</span>
              <span className="text-xs font-bold text-stone-700">
                {countByLevel(level)}/{totalByLevel(level)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Active reading view */}
      {activeText ? (
        <div className="space-y-4">
          <ReadingText
            // One instance per text: the sentence reached in a long text does
            // not exist in a shorter one, and crashed the page.
            key={activeText.id}
            lang={lang}
            reading={activeText}
            onClose={() => setActiveReading(null)}
          />
          <div className="flex items-center justify-between">
            {/* Suggest next text */}
            {(() => {
              // From the text after this one, then around: always starting at the
              // first sent the reader back and forth between the same two texts.
              const at = gradedTexts.indexOf(activeText);
              const sameLevel = [...gradedTexts.slice(at + 1), ...gradedTexts.slice(0, at)].filter(
                (t) => t.level === activeText.level && !readTexts.has(t.id)
              );
              const nextLevel = gradedTexts.filter(
                (t) => t.level === activeText.level + 1 && !readTexts.has(t.id)
              );
              const suggestion = sameLevel[0] || nextLevel[0];
              if (!suggestion) return <div />;
              return (
                <button
                  onClick={() => setActiveReading(suggestion.id)}
                  className="tap-target flex items-center gap-1 text-sm text-stone-500 hover:text-primary transition-colors"
                >
                  Texte suivant
                  <ChevronRight size={14} />
                </button>
              );
            })()}
            <button
              onClick={() => markAsRead(activeText.id)}
              aria-pressed={readTexts.has(activeText.id)}
              className={cn(
                "btn-secondary gap-1.5",
                readTexts.has(activeText.id) && "border-success text-success-ink"
              )}
            >
              <Check size={16} />
              {readTexts.has(activeText.id) ? "Lu" : "Marquer comme lu"}
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <Filter size={16} className="text-stone-400" />
            <button
              onClick={() => setSelectedLevel(null)}
              aria-pressed={selectedLevel === null}
              className={cn(
                "badge border transition-colors",
                selectedLevel === null
                  ? "border-primary bg-primary/10 text-primary-dark"
                  : "border-stone-200 bg-white text-stone-500 hover:border-stone-300"
              )}
            >
              Tous
            </button>
            {([1, 2, 3] as const).map((level) => (
              <button
                key={level}
                onClick={() => setSelectedLevel(selectedLevel === level ? null : level)}
                aria-pressed={selectedLevel === level}
                className={cn(
                  "badge border transition-colors",
                  selectedLevel === level
                    ? levelConfig[level].color
                    : "border-stone-200 bg-white text-stone-500 hover:border-stone-300"
                )}
              >
                {levelConfig[level].label}
              </button>
            ))}
          </div>

          {/* Text cards grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTexts.map((text) => {
              const isRead = readTexts.has(text.id);
              return (
                <button
                  key={text.id}
                  onClick={() => setActiveReading(text.id)}
                  className={cn(
                    "card text-left transition-all hover:border-primary/30 hover:shadow-md",
                    isRead && "border-success/30 bg-success/5"
                  )}
                >
                  <div className="flex items-start justify-between">
                    <span className={cn("badge border", levelConfig[text.level].color)}>
                      Niveau {text.level}
                    </span>
                    {isRead && (
                      <span className="flex items-center gap-1 text-xs text-success-ink">
                        <Check size={12} />
                        Lu
                      </span>
                    )}
                  </div>
                  <h3 className="chinese mt-3 text-xl font-bold text-stone-900" lang={language.contentLang}>
                    {text.title}
                  </h3>
                  <p className="mt-1 text-sm text-stone-500">{text.titleFr}</p>
                  <div className="mt-3 flex items-center gap-3 text-xs text-stone-400">
                    <span>{text.sentences.length} phrases</span>
                    <span>{text.vocabulary.length} mots</span>
                    <span>{text.text.length} caractères</span>
                  </div>
                  {text.vocabulary.filter((v) => v.isNew).length > 0 && (
                    <div className="mt-2 text-xs text-warning-ink">
                      {text.vocabulary.filter((v) => v.isNew).length} mots nouveaux
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
