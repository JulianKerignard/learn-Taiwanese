"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Mixed from "@/components/Mixed";
import PageHead from "@/components/PageHead";
import PinyinDisplay from "@/components/PinyinDisplay";
import Tabs from "@/components/Tabs";
import { createCard } from "@/lib/cards";
import { cn } from "@/lib/cn";
import { useDisplayMode } from "@/lib/display";
import { count } from "@/lib/french";
import { LANGUAGES, levelName, levelShortName, type LanguageSegment } from "@/lib/language";
import { SKIP_OFFSCREEN } from "@/lib/offscreen";
import { getCards, upsertCard } from "@/lib/storage";
import { useStoredState } from "@/lib/use-client-state";
import Entry from "./Entry";
import Nothing from "./Nothing";
import SearchField from "./SearchField";
import {
  indexEntries,
  initialOf,
  ordersOf,
  searchEntries,
  sectionsOf,
  sortEntries,
  type DictionaryEntry,
  type Order,
  type SourceKind,
} from "./search";

// Everything this component knows about the corpus arrives as props. It is a
// client component: importing @/data/<lang>/dictionary here would ship *both*
// dictionaries to the browser, some 270 kB each. The server page resolves the
// edition's entries and passes them down — see ./page.tsx.

/** Both dictionaries hold hundreds of entries; rendering them all blows up the HTML. */
const PAGE_SIZE = 100;

const NO_CARDS = new Set<string>();

/** The list and the open entry; at full width, the entry starts on the heading's fifth square. */
const TWO_PAGES = "md:grid md:grid-cols-[minmax(18rem,2fr)_3fr] md:gap-x-10 lg:grid-cols-[25rem_1fr] lg:gap-x-12";

const PLACES: { value: SourceKind | "all"; label: string }[] = [
  { value: "all", label: "partout" },
  { value: "course", label: "dans le parcours" },
  { value: "lesson", label: "dans les thèmes" },
  { value: "reading", label: "dans les lectures" },
];

export default function DictionaryContent({
  lang,
  entries,
  levels,
  links,
}: {
  lang: LanguageSegment;
  entries: DictionaryEntry[];
  /** Level numbers offered as filters, in table order, unreleased ones removed. */
  levels: number[];
  /** Where each source of an entry leads, by its label. */
  links: Record<string, string>;
}) {
  const language = LANGUAGES[lang];
  const { contentLang, copy } = language;
  const orders = ordersOf(language);

  const [query, setQuery] = useState("");
  const [order, setOrder] = useState<Order>(orders[0]);
  const [source, setSource] = useState<SourceKind | "all">("all");
  const [level, setLevel] = useState<number | null>(null);
  const [tab, setTab] = useState<string | null>(null);
  const [opened, setOpened] = useState<string | null>(null);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const field = useRef<HTMLInputElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const displayMode = useDisplayMode();
  const [inCards, setInCards] = useStoredState(() => new Set(getCards().map((card) => card.front)), NO_CARDS);

  const index = useMemo(() => indexEntries(entries), [entries]);
  const sorted = useMemo(
    () =>
      sortEntries(
        entries.filter(
          (entry) =>
            (level === null || entry.level === level) &&
            (source === "all" || entry.sources.some(({ kind }) => kind === source))
        ),
        order,
        language
      ),
    [entries, level, source, order, language]
  );
  const searching = query.trim() !== "";
  // The index is what a paper dictionary has instead of a search field, and a
  // list that fits on one page needs neither.
  const sections = useMemo(
    () => (searching || sorted.length <= PAGE_SIZE ? [] : sectionsOf(sorted, order, language)),
    [searching, sorted, order, language]
  );
  const section = sections.find(({ id }) => id === tab) ?? sections[0];
  const found = useMemo(
    () => (searching ? searchEntries(sorted, index, query, language) : (section?.entries ?? sorted)),
    [searching, sorted, index, query, language, section]
  );
  const visible = found.slice(0, limit);
  const total = searching ? found.length : sorted.length;
  const narrowed = level !== null || source !== "all";
  const next = section && sections[sections.indexOf(section) + 1];

  // Any change to what is listed starts it again at its first page.
  const listKey = [query, order, source, level, section?.id].join("|");
  const [lastListKey, setLastListKey] = useState(listKey);
  if (lastListKey !== listKey) {
    setLastListKey(listKey);
    setLimit(PAGE_SIZE);
    setOpened(null);
  }

  // One thing to do on arrival. Not on a phone, whose keyboard would cover the page.
  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) field.current?.focus({ preventScroll: true });
  }, []);

  /** How far the first word is from the bar, once this one is stuck to the top: under 0, it is behind it. */
  function distanceToList() {
    if (!bar.current || !page.current) return 0;
    const stuckAt = parseFloat(getComputedStyle(bar.current).top) + bar.current.offsetHeight;
    return page.current.getBoundingClientRect().top - stuckAt;
  }

  /** The keyboard takes half of a phone: the field goes up to the top, and what it finds follows. */
  function makeRoom() {
    if (window.matchMedia("(pointer: coarse)").matches) window.scrollBy(0, Math.max(0, distanceToList()));
  }

  /** Whatever the list holds next, it is read from its first word. */
  const toFirstWord = () => window.scrollBy(0, Math.min(0, distanceToList()));

  function search(value: string) {
    setQuery(value);
    toFirstWord();
  }

  function clear() {
    search("");
    field.current?.focus();
  }

  function openSection(id: string) {
    setTab(id);
    toFirstWord();
  }

  const hasCard = ({ term, kanaForm }: DictionaryEntry) => inCards.has(term) || (kanaForm !== undefined && inCards.has(kanaForm));

  function add(entry: DictionaryEntry) {
    if (hasCard(entry)) return;
    saveCard(entry);
    setInCards((prev) => new Set(prev).add(entry.term));
  }

  /** ↓ from the search field goes down the list, opening each word on the way. */
  function onKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step || event.nativeEvent.isComposing) return;
    const rows = [...(page.current?.querySelectorAll<HTMLButtonElement>("[data-row]") ?? [])];
    const at = rows.indexOf(event.target as HTMLButtonElement);
    if (at < 0 && event.target !== field.current) return;
    event.preventDefault();
    const row = rows[at + step];
    if (!row) return at === 0 && step < 0 ? field.current?.focus() : undefined;
    row.focus();
    setOpened(row.dataset.row!);
  }

  const orderLabels: Record<Order, string> = {
    reading: copy.readingSecondary,
    romanization: copy.readingPrimary,
    strokes: "nombre de traits",
    level: "niveau",
  };
  const example = entries.find(({ term, french }) => french === "Boire" && [...term].length <= 2) ?? entries[0];
  const current = opened ?? visible[0]?.term;
  const initials = new Set(section?.entries.map((entry) => initialOf(entry, order)));

  return (
    // Scroll anchoring would hold the list still when the index over it goes, and let the bar come down.
    <div onKeyDown={onKeyDown} className="[overflow-anchor:none]">
      <PageHead lang={lang} title="Dictionnaire" sign="dictionary" tabs={null} />

      <div ref={bar} className="sheet sticky top-0 z-20 lg:top-14">
        <div className="sheet-in lg:flex lg:items-end lg:justify-between">
          <SearchField
            value={query}
            onChange={search}
            onClear={clear}
            onFocus={makeRoom}
            placeholder={`${example.french.toLowerCase()}, ${example.romanization}, ${example.term}`}
            field={field}
          />
          {section && (
            <Tabs
              variant="head"
              label="Index"
              items={sections.map(({ id, label }) => ({
                id,
                label: (
                  <span className={cn(order === "reading" && "chinese text-xl leading-none")} lang={order === "reading" ? contentLang : undefined}>
                    {label}
                  </span>
                ),
              }))}
              value={section.id}
              onChange={openSection}
              className="max-md:px-1 lg:mx-0 lg:w-auto [&>button]:justify-center [&>button]:px-0 max-md:[&>button]:min-w-0 max-md:[&>button]:flex-1 max-md:[&>button]:text-sm max-[380px]:[&>button]:text-xs md:[&>button]:w-13"
            />
          )}
        </div>
      </div>

      {/* As tall as the window at least: a list that gets shorter while a word is typed must not bring the field down. */}
      <div
        ref={page}
        className="page min-h-lvh pt-5 md:pt-8"
        {...(section && { id: `panel-${section.id}`, role: "tabpanel", "aria-labelledby": `tab-${section.id}` })}
      >
        <p className="mb-4 text-soft md:mb-6">
          <span role="status" className={cn(found.length === 0 && "sr-only")}>
            {total === 0 ? "Aucun mot" : count(total, "mot")}.
          </span>{" "}
          {/* Nothing to change when nothing narrows the search. */}
          {(found.length > 0 || narrowed) && (
            <>
              <Pick
                label="Niveau"
                value={String(level ?? "")}
                onChange={(value) => setLevel(value ? Number(value) : null)}
                options={[
                  { value: "", label: "Tous les niveaux" },
                  ...levels.map((item) => ({ value: String(item), label: `Niveau ${levelName(language, item)}` })),
                ]}
              />
              , <Pick label="Provenance" value={source} onChange={setSource} options={PLACES} />
              {searching ? (
                found.length > 1 && ", les plus proches d’abord"
              ) : (
                <>
                  , par ordre de{" "}
                  <Pick
                    label="Ordre"
                    value={order}
                    onChange={setOrder}
                    options={orders.map((item) => ({ value: item, label: orderLabels[item] }))}
                  />
                </>
              )}
            </>
          )}
        </p>

        {found.length === 0 && (
          <Nothing
            className={TWO_PAGES}
            query={query.trim()}
            // The word may be there, under another level or in another place.
            elsewhere={searching && narrowed ? searchEntries(entries, index, query, language).length : 0}
            example={example}
            language={language}
            onClear={clear}
            onWiden={() => {
              setLevel(null);
              setSource("all");
            }}
          />
        )}

        <ul
          className={TWO_PAGES}
          style={{ gridTemplateRows: `repeat(${visible.length + initials.size}, auto) 1fr` }}
        >
          {visible.map((entry, i) => {
            const isOpen = opened === entry.term;
            const initial = initialOf(entry, order);
            const heading = !searching && initials.size > 1 && (i === 0 || initial !== initialOf(visible[i - 1], order));
            return (
              <li key={entry.term} className="md:contents">
                {heading && (
                  <h2 className={cn("border-b border-rule pb-1 text-2xl text-spot md:col-start-1", i > 0 && "pt-8", order === "reading" && "chinese")} lang={order === "reading" ? contentLang : undefined}>
                    {initial}
                  </h2>
                )}
                <button
                  type="button"
                  data-row={entry.term}
                  aria-expanded={isOpen}
                  onClick={() => setOpened(isOpen ? null : entry.term)}
                  className={cn(
                    SKIP_OFFSCREEN,
                    // The tint runs past the text on both sides, the rule does not.
                    "flex w-full scroll-mt-36 cursor-pointer items-baseline gap-3 border-b border-rule py-2.5 text-left [--offscreen-size:4.6rem] hover:bg-wash hover:shadow-[-0.75rem_0_var(--wash),0.75rem_0_var(--wash)] md:col-start-1",
                    isOpen && "max-md:border-0 max-md:bg-transparent max-md:shadow-none",
                    entry.term === current && "md:bg-wash md:shadow-[-0.75rem_0_var(--wash),0.75rem_0_var(--wash)]"
                  )}
                >
                  {/* On a phone the open entry takes the place of its row. */}
                  {isOpen && (
                    <span className="flex flex-1 items-center justify-end gap-1.5 text-sm font-semibold text-spot md:hidden">
                      Fermer
                      <svg viewBox="0 0 24 24" className="size-5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                        <path d="m6 6 12 12M18 6 6 18" />
                      </svg>
                    </span>
                  )}
                  <span className={cn("min-w-0 flex-1", isOpen && "max-md:hidden")}>
                    <span className="flex flex-wrap items-baseline gap-x-3">
                      <span className="chinese text-xl leading-snug" lang={contentLang}>
                        {entry.term}
                      </span>
                      <PinyinDisplay romanization={entry.romanization} reading={entry.reading} mode={displayMode} />
                    </span>
                    <span className="block truncate first-letter:uppercase">
                      <Mixed>{entry.french}</Mixed>
                    </span>
                  </span>
                  {entry.level && (
                    <span className={cn("shrink-0 text-sm text-soft", isOpen && "max-md:hidden")}>{levelShortName(language, entry.level)}</span>
                  )}
                </button>
                {entry.term === current && (
                  <div className={cn("md:col-start-2 md:row-[1/-1]", isOpen ? "max-md:border-b max-md:border-rule max-md:pb-8" : "max-md:hidden")}>
                    <div className="md:sticky md:top-36 lg:top-38">
                      <Entry entry={entry} language={language} links={links} inCards={hasCard(entry)} onAdd={() => add(entry)} />
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        {found.length > visible.length && (
          <button type="button" onClick={() => setLimit((shown) => shown + PAGE_SIZE)} className="btn-secondary mt-6">
            Afficher les {Math.min(PAGE_SIZE, found.length - visible.length)} suivants
          </button>
        )}
        {next && found.length === visible.length && (
          <button type="button" onClick={() => openSection(next.id)} className="btn-secondary mt-6">
            <span>
              Passer à <Mixed>{next.label}</Mixed>
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

/** The timestamp tells a word added again from the card that was deleted. */
function saveCard({ term, french, romanization, reading, segments }: DictionaryEntry) {
  upsertCard(
    createCard({ id: `dict-${term}-${Date.now()}`, front: term, back: french, romanization, reading, segments, type: "vocabulary" })
  );
}

/** A word of the sentence that can be changed: the browser's own list, under the text and its arrow. */
function Pick<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <span className="relative inline-flex items-center gap-1 rounded-sm font-semibold whitespace-nowrap text-spot hover:text-spot-ink has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-spot">
      <span aria-hidden="true">{options.find((option) => option.value === value)?.label}</span>
      <svg viewBox="4 7 16 10" className="mt-0.5 h-1.5" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m6 9 6 6 6-6" />
      </svg>
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
        className="absolute -inset-x-1 -inset-y-2.5 cursor-pointer text-base text-ink opacity-0"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </span>
  );
}
