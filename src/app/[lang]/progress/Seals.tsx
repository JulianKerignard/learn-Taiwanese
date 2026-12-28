import Tally from "@/components/Tally";
import { cn } from "@/lib/cn";
import { count } from "@/lib/french";
import { ACHIEVEMENT_DEFS, getLevelFromTotalXP, xpForLevel } from "@/lib/gamification";
import { LANGUAGES, type LanguageSegment } from "@/lib/language";
import type { GamificationData } from "@/types";
import ReportLine from "./ReportLine";

/** What a seal is given for, as `condition` names it. */
type Kind = "characters" | "streak" | "reviews" | "level" | "perfect";

/** Numbers as both languages write them; 優, "excellent", is the top grade in both countries. */
const NUMERALS: Record<string, string> = {
  1: "一", 5: "五", 7: "七", 10: "十", 20: "二十", 30: "三十", 50: "五十", 100: "百", 500: "五百", 1000: "千", session: "優",
};

const seals = ACHIEVEMENT_DEFS.map(({ id, name, condition }) => {
  const [kind, goal] = condition.split("_");
  return { id, name, kind: kind as Kind, goal: Number(goal), char: NUMERALS[goal] };
});

/** The level, then the seals to earn: one line per thing counted, from the first to the last. */
export default function Seals({
  lang,
  gamification,
  streak,
}: {
  lang: LanguageSegment;
  gamification: GamificationData;
  /** The one of the day: the copy kept with the points outlives a streak that is over. */
  streak: number;
}) {
  const { copy, contentLang } = LANGUAGES[lang];
  const { level, currentLevelXP, xpToNextLevel } = getLevelFromTotalXP(gamification.totalXP);
  const earnedOn = new Map(gamification.achievements.map(({ id, unlockedAt }) => [id, unlockedAt]));

  const kinds: { kind: Kind; title: string; now: number; one: string; many?: string }[] = [
    { kind: "characters", title: `${capitalize(copy.terms)} appris`, now: gamification.totalTermsLearned, one: copy.term },
    { kind: "reviews", title: "Cartes révisées", now: gamification.totalReviews, one: "carte" },
    { kind: "streak", title: "Jours d’affilée", now: streak, one: "jour" },
    { kind: "level", title: "Niveaux", now: level, one: "niveau", many: "niveaux" },
    { kind: "perfect", title: "Révision sans faute", now: 0, one: "" },
  ];

  return (
    <section>
      <div className="mb-5 grid gap-x-12 gap-y-3 md:grid-cols-[17rem_1fr]">
        <h2 className="text-xl md:text-2xl">Niveau {level}</h2>
        <div className="max-w-[38rem]">
          <Tally value={currentLevelXP} max={xpForLevel(level)} />
          <p className="mt-2 text-soft">
            {xpToNextLevel > 0
              ? `Encore ${count(xpToNextLevel, "point")} pour le niveau ${level + 1}. Chaque carte révisée et chaque unité réussie en rapporte.`
              : `${count(gamification.totalXP, "point")}. C’est le dernier niveau.`}
          </p>
        </div>
      </div>
      <div className="ruled">
        {kinds.map(({ kind, title, now, one, many }) => {
          const line = seals.filter((seal) => seal.kind === kind);
          const next = line.find((seal) => !earnedOn.has(seal.id));
          return (
            <ReportLine key={kind} title={title} note={noteFor({ kind, now, next, one, many })}>
              <ul className="grid grid-cols-3 gap-y-5 md:grid-cols-[repeat(auto-fill,8.5rem)]">
                {line.map((seal, i) => {
                  const date = earnedOn.get(seal.id);
                  return (
                    <li key={seal.id} className="pr-2 text-sm">
                      <Seal char={seal.char} lang={contentLang} tilt={((i * 7) % 13) - 8} state={date ? "earned" : seal === next ? "next" : "ahead"} />
                      <p className={cn("mt-2 leading-tight", date ? "font-semibold" : "text-soft")}>
                        {!date && <span className="sr-only">À gagner : </span>}
                        {seal.name}
                      </p>
                      <p className="text-xs text-soft">
                        {date ? (
                          <>
                            <span className="sr-only">Gagné en </span>
                            {new Date(date).toLocaleDateString("fr-FR", { month: "short", year: "numeric" })}
                          </>
                        ) : (
                          seal.goal > 0 && kind !== "level" && count(seal.goal, one, many)
                        )}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </ReportLine>
          );
        })}
      </div>
    </section>
  );
}

function noteFor({ kind, now, next, one, many }: { kind: Kind; now: number; next?: { goal: number }; one: string; many?: string }): string {
  if (kind === "perfect") return next ? "Toutes les cartes sues, de la première à la dernière" : "Toutes les cartes étaient sues";
  if (!next) return `${now.toLocaleString("fr-FR")}, tous les tampons gagnés`;
  // Reached outside a review, a seal is only given at the next one.
  if (now >= next.goal) return `${now.toLocaleString("fr-FR")}, tampon à ta prochaine révision`;
  return `${now.toLocaleString("fr-FR")}, encore ${count(next.goal - now, one, many)} pour le prochain`;
}

/** The seal itself: stamped once earned, only traced before. */
function Seal({ char, lang, tilt, state }: { char: string; lang: string; tilt: number; state: "earned" | "next" | "ahead" }) {
  return (
    <span
      aria-hidden="true"
      lang={lang}
      className={cn(
        "chinese grid size-16 place-items-center rounded-full border-2 leading-none",
        { earned: "border-pen text-pen", next: "border-dashed border-spot text-spot", ahead: "border-dashed border-rule text-soft" }[state]
      )}
      style={state === "earned" ? { transform: `rotate(${tilt}deg)` } : undefined}
    >
      <span className={[...char].length > 1 ? "text-[1.4rem] [writing-mode:vertical-rl]" : "text-[2.1rem]"}>{char}</span>
    </span>
  );
}

const capitalize = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);
