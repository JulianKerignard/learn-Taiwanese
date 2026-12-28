"use client";

import { useState, type ReactNode } from "react";
import PinyinDisplay from "@/components/PinyinDisplay";
import { Tick } from "@/components/RedPen";
import { cn } from "@/lib/cn";
import {
  BASIC_HIRAGANA_IDS,
  DEFAULT_DAILY_NEW_CARDS,
  DEFAULT_DISPLAY_MODE,
  HIRAGANA_READY,
  MAX_DAILY_NEW_CARDS,
  MIN_DAILY_NEW_CARDS,
  clampDailyNewCards,
  isWeaned,
  masteredBasicHiragana,
  readKanaProgress,
  readSettings,
  type DisplayMode,
} from "@/lib/display";
import type { LanguageConfig } from "@/lib/language";
import { saveSettings } from "@/lib/storage";
import { useStoredState } from "@/lib/use-client-state";
import type { Segment, UserSettings } from "@/types";
import type { KanaProgress } from "@/types/kana";

/** A word of the course, to show what an annotation looks like. */
export interface SampleWord {
  term: string;
  reading: string;
  romanization: string;
  segments?: Segment[];
}

const NOTHING_READ: { settings: UserSettings; kana: KanaProgress } = {
  settings: {
    displayMode: DEFAULT_DISPLAY_MODE,
    dailyNewCards: DEFAULT_DAILY_NEW_CARDS,
    showEnglish: true,
    autoPlayAudio: false,
    theme: "light",
  },
  kana: {},
};

/**
 * Saved at each change. The controls stay disabled until localStorage has been
 * read, so the prerender never presents the defaults as the learner's choice.
 */
export default function Settings({ language, sample }: { language: LanguageConfig; sample: SampleWord | null }) {
  const [{ settings, kana }, setState, ready] = useStoredState(
    () => ({ settings: readSettings(), kana: readKanaProgress(language) }),
    NOTHING_READ
  );
  const { copy, readingCourse } = language;

  function update(patch: Partial<UserSettings>) {
    const next = { ...readSettings(), ...patch };
    saveSettings(next);
    setState((prev) => ({ ...prev, settings: next }));
  }

  const modes: { value: DisplayMode; label: string }[] = [
    { value: "romanization", label: capitalize(copy.readingPrimary) },
    { value: "reading", label: capitalize(copy.readingSecondary) },
    { value: "both", label: "Les deux" },
  ];
  const weaned = ready && isWeaned(settings, language, kana);
  const mastered = masteredBasicHiragana(kana);

  return (
    <div className="ruled">
      <FormRow
        id="annotation"
        label="Prononciation sous les mots"
        help={
          weaned
            ? `Tu lis les ${copy.readingSecondary} : le ${copy.readingPrimary} est masqué dans tes révisions et tes lectures, seuls les ${copy.readingSecondary} restent.`
            : "Affichée en révision, dans le dictionnaire et dans les lectures."
        }
        group
      >
        {modes.map(({ value, label }) => (
          <label key={value} className="cursor-pointer py-1">
            <span className="flex items-center gap-2">
              <input
                type="radio"
                name="annotation"
                value={value}
                checked={settings.displayMode === value}
                disabled={!ready}
                onChange={() => update({ displayMode: value })}
                className={cn(box, "bg-clip-content p-1 checked:bg-spot")}
              />
              <span className="font-semibold whitespace-nowrap max-md:text-sm">{label}</span>
            </span>
            {sample && (
              <span aria-hidden="true" className="mt-3 block">
                <span lang={language.contentLang} className="chinese block text-3xl leading-tight">
                  {sample.term}
                </span>
                {/* Apart, so that a narrow column breaks between the two, never inside one. */}
                {(["romanization", "reading"] as const).map(
                  (mode) =>
                    (value === mode || value === "both") && (
                      <PinyinDisplay
                        key={mode}
                        romanization={sample.romanization}
                        reading={sample.reading}
                        mode={mode}
                        className="mr-3 inline-block"
                      />
                    )
                )}
              </span>
            )}
          </label>
        ))}
      </FormRow>

      {readingCourse && (
        <FormRow
          id="wean"
          label={`Masquer le ${copy.readingPrimary} quand je sais lire les ${copy.readingSecondary}`}
          help={
            mastered >= HIRAGANA_READY
              ? `C’est le cas : tu connais ${mastered} des ${BASIC_HIRAGANA_IDS.length} signes de base du cours ${readingCourse.label}.`
              : `À partir de ${HIRAGANA_READY} signes de base acquis sur ${BASIC_HIRAGANA_IDS.length} dans le cours ${readingCourse.label}.${ready ? ` Tu en es à ${mastered}.` : ""}`
          }
        >
          <span className="relative grid size-6">
            <input
              id="wean"
              type="checkbox"
              checked={settings.weanRomanization !== false}
              disabled={!ready}
              onChange={(e) => update({ weanRomanization: e.target.checked })}
              aria-describedby="wean-help"
              className={cn(box, "peer checked:border-spot checked:bg-spot")}
            />
            <Tick className="pointer-events-none absolute inset-0.5 hidden size-5 text-white peer-checked:block" />
          </span>
        </FormRow>
      )}

      <FormRow
        id="daily-new-cards"
        label="Cartes nouvelles par jour"
        help="Pour la journée entière, même si tu fais plusieurs séances."
      >
        <DailyNewCards value={settings.dailyNewCards} disabled={!ready} onChange={(dailyNewCards) => update({ dailyNewCards })} />
      </FormRow>
    </div>
  );
}

/** A square to tick, in place of the browser's own. */
const box =
  "tap-target size-6 shrink-0 cursor-pointer appearance-none rounded-sm border-[1.5px] border-soft bg-white checked:border-spot disabled:cursor-default disabled:opacity-40";

/** What is asked on the left, the answer on the right. */
function FormRow({ id, label, help, group, children }: { id: string; label: string; help: string; group?: boolean; children: ReactNode }) {
  const row = "grid gap-x-16 gap-y-4 py-6 md:grid-cols-[17rem_1fr] lg:grid-cols-[28rem_1fr]";
  const helpText = (
    <p id={`${id}-help`} className="mt-1 text-sm text-soft">
      {help}
    </p>
  );
  return group ? (
    <div role="radiogroup" aria-labelledby={`${id}-label`} aria-describedby={`${id}-help`} className={row}>
      <div>
        <h2 id={`${id}-label`} className="text-lg">
          {label}
        </h2>
        {helpText}
      </div>
      <div className="grid max-w-[34rem] grid-cols-3 gap-4">{children}</div>
    </div>
  ) : (
    <div className={row}>
      <div>
        <h2 className="text-lg">
          <label htmlFor={id}>{label}</label>
        </h2>
        {helpText}
      </div>
      <div>{children}</div>
    </div>
  );
}

/** Typed freely: saved as soon as it is a possible number, brought back within bounds on leaving the field. */
function DailyNewCards({ value, disabled, onChange }: { value: number; disabled: boolean; onChange: (value: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <div className="flex items-center gap-3">
      <input
        id="daily-new-cards"
        type="number"
        inputMode="numeric"
        min={MIN_DAILY_NEW_CARDS}
        max={MAX_DAILY_NEW_CARDS}
        value={disabled ? "" : (draft ?? value)}
        disabled={disabled}
        aria-describedby="daily-new-cards-help daily-new-cards-bounds"
        onChange={(e) => {
          setDraft(e.target.value);
          const typed = e.target.valueAsNumber;
          if (typed === clampDailyNewCards(typed)) onChange(typed);
        }}
        onBlur={() => {
          if (draft) onChange(clampDailyNewCards(Number(draft)));
          setDraft(null);
        }}
        className="field w-24 text-lg font-bold tabular-nums"
      />
      <span id="daily-new-cards-bounds" className="text-sm text-soft">
        de {MIN_DAILY_NEW_CARDS} à {MAX_DAILY_NEW_CARDS}
      </span>
    </div>
  );
}

/** The registry stores the nouns lowercase ("pinyin", "kana"). */
const capitalize = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);
