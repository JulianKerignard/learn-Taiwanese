"use client";

import { useState, type ReactNode } from "react";
import PinyinDisplay from "@/components/PinyinDisplay";
import { Tick } from "@/components/RedPen";
import Pick from "@/components/signs/Pick";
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
import { typeset } from "@/lib/french";
import type { LanguageConfig } from "@/lib/language";
import { saveSettings } from "@/lib/storage";
import { canMixWithMusic } from "@/lib/tts";
import { useStoredState } from "@/lib/use-client-state";
import type { UserSettings } from "@/types";
import type { KanaProgress } from "@/types/kana";

/** A word of the course, to show what an annotation looks like. */
export interface SampleWord {
  term: string;
  reading: string;
  romanization: string;
}

const NOTHING_READ: { settings: UserSettings; kana: KanaProgress; canMix: boolean } = {
  settings: {
    displayMode: DEFAULT_DISPLAY_MODE,
    dailyNewCards: DEFAULT_DAILY_NEW_CARDS,
    autoPlayAudio: false,
  },
  kana: {},
  canMix: false,
};

/**
 * Saved at each change. The controls stay disabled until localStorage has been
 * read, so the prerender never presents the defaults as the learner's choice.
 */
export default function Settings({ language, sample }: { language: LanguageConfig; sample: SampleWord | null }) {
  const [{ settings, kana, canMix }, setState, ready] = useStoredState(
    () => ({ settings: readSettings(), kana: readKanaProgress(language), canMix: canMixWithMusic() }),
    NOTHING_READ
  );
  const { copy, readingCourse } = language;

  function update(patch: Partial<UserSettings>) {
    const next = { ...readSettings(), ...patch };
    saveSettings(next);
    setState((prev) => ({ ...prev, settings: next }));
  }

  const modes: { id: DisplayMode; label: string; readings: DisplayMode[] }[] = [
    { id: "romanization", label: capitalize(copy.readingPrimary), readings: ["romanization"] },
    { id: "reading", label: capitalize(copy.readingSecondary), readings: ["reading"] },
    { id: "both", label: "Les deux", readings: ["romanization", "reading"] },
  ];
  const weaned = ready && isWeaned(settings, language, kana);
  const mastered = masteredBasicHiragana(kana);

  return (
    <div className="ruled">
      <FormRow
        label="Prononciation sous les mots"
        help={
          weaned
            ? `Tu lis les ${copy.readingSecondary}\u00a0: le ${copy.readingPrimary} est masqué dans tes révisions et tes lectures, seuls les ${copy.readingSecondary} restent.`
            : "Affichée en révision, dans le dictionnaire et dans les lectures."
        }
      >
        <Pick
          legend="Prononciation sous les mots"
          hideLegend
          value={settings.displayMode}
          onChange={(displayMode) => update({ displayMode })}
          options={modes.map(({ id, label, readings }) => ({
            id,
            label,
            disabled: !ready,
            note: sample && <Sample word={sample} readings={readings} lang={language.contentLang} />,
          }))}
          className="sm:max-md:grid-cols-3 lg:grid-cols-3"
        />
      </FormRow>

      {readingCourse && (
        <FormRow
          id="wean"
          label={`Masquer le ${copy.readingPrimary} quand tu sais lire les ${copy.readingSecondary}`}
          help={
            mastered >= HIRAGANA_READY
              ? `C’est le cas\u00a0: tu connais ${mastered} des ${BASIC_HIRAGANA_IDS.length} signes de base du cours ${readingCourse.label}.`
              : `À partir de ${HIRAGANA_READY} signes de base acquis sur ${BASIC_HIRAGANA_IDS.length} dans le cours ${readingCourse.label}.${ready ? ` Tu en es à ${mastered}.` : ""}`
          }
          className="max-md:grid-cols-[1fr_auto]"
        >
          <Checkbox
            id="wean"
            checked={settings.weanRomanization !== false}
            disabled={!ready}
            onChange={(weanRomanization) => update({ weanRomanization })}
          />
        </FormRow>
      )}

      <FormRow
        id="daily-new-cards"
        label="Cartes nouvelles par jour"
        help="Pour la journée entière, même si tu fais plusieurs séances. Tu en vois moins les jours où tu as beaucoup à revoir."
      >
        <DailyNewCards value={settings.dailyNewCards} disabled={!ready} onChange={(dailyNewCards) => update({ dailyNewCards })} />
      </FormRow>

      {/* Last: it appears once the browser is known. */}
      {canMix && (
        <FormRow
          id="mix"
          label="Garder ma musique pendant les voix"
          help="Les voix se posent dessus au lieu de la couper, mais le mode silencieux du téléphone les rend muettes. Décoche pour les entendre même en silencieux."
          className="max-md:grid-cols-[1fr_auto]"
        >
          <Checkbox id="mix" checked={settings.mixWithMusic !== false} onChange={(mixWithMusic) => update({ mixWithMusic })} />
        </FormRow>
      )}
    </div>
  );
}

/** A word of the course, annotated as the option would. */
function Sample({ word, readings, lang }: { word: SampleWord; readings: DisplayMode[]; lang: string }) {
  return (
    <span className="flex flex-wrap items-baseline gap-x-3 pt-1">
      <span lang={lang} className="chinese text-2xl leading-tight text-ink lg:w-full">
        {word.term}
      </span>
      {readings.map((mode) => (
        <PinyinDisplay key={mode} romanization={word.romanization} reading={word.reading} mode={mode} />
      ))}
    </span>
  );
}

/** The box of a FormRow of the same `id`, which names and explains it. */
function Checkbox({ id, checked, disabled, onChange }: { id: string; checked: boolean; disabled?: boolean; onChange: (checked: boolean) => void }) {
  return (
    <span className="relative grid size-6">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        aria-describedby={`${id}-help`}
        className="tap-target peer size-6 shrink-0 cursor-pointer appearance-none rounded-sm border-[1.5px] border-soft bg-white checked:border-spot checked:bg-spot disabled:cursor-default disabled:opacity-40"
      />
      <Tick className="pointer-events-none absolute inset-0.5 hidden size-5 text-white peer-checked:block" />
    </span>
  );
}

/** What is asked on the left, the answer on the right. */
function FormRow({
  id,
  label,
  help,
  className,
  children,
}: {
  /** Of the field, when there is a single one to name. */
  id?: string;
  label: string;
  help: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("grid gap-x-16 gap-y-4 py-6 md:grid-cols-[17rem_1fr] lg:grid-cols-[28rem_1fr]", className)}>
      <div>
        <h2 className="text-lg">{id ? <label htmlFor={id}>{label}</label> : label}</h2>
        <p id={id && `${id}-help`} className="mt-1 text-sm text-soft">
          {typeset(help)}
        </p>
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
