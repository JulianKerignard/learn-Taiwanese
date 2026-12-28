import { Stamp } from "@/components/RedPen";
import { ACHIEVEMENT_DEFS, totalXpForLevel } from "@/lib/gamification";
import type { GamificationData } from "@/types";

/** What a seal is given for, as `condition` names it, and the character that says so in both countries. */
const KINDS: Record<string, string> = { characters: "語", reviews: "習", streak: "日", level: "得", perfect: "優" };

const seals = ACHIEVEMENT_DEFS.map(({ id, name, condition }) => {
  const [kind, goal] = condition.split("_");
  return { id, name, kind, goal: kind === "level" ? totalXpForLevel(Number(goal) - 1) : Number(goal) };
});

/** The highest seal earned for each thing counted, then the one within reach. */
export default function Seals({
  gamification,
  streak,
  contentLang,
  className,
}: {
  gamification: GamificationData;
  /** The one of the day: the copy kept with the points outlives a streak that is over. */
  streak: number;
  contentLang: string;
  className?: string;
}) {
  const earned = new Set(gamification.achievements.map(({ id }) => id));
  const best = Object.keys(KINDS).flatMap((kind) => seals.findLast((seal) => seal.kind === kind && earned.has(seal.id)) ?? []);
  if (best.length === 0) return null;

  const reached: Record<string, number> = {
    characters: gamification.totalTermsLearned,
    reviews: gamification.totalReviews,
    streak,
    level: gamification.totalXP,
  };
  const [next] = seals
    .filter(({ id, kind }) => !earned.has(id) && kind in reached)
    .sort((a, b) => reached[b.kind] / b.goal - reached[a.kind] / a.goal);
  const missing = next && next.goal - reached[next.kind];

  return (
    <section className={className}>
      <h2 className="mb-4 text-xl md:text-2xl">Tampons gagnés</h2>
      <ul className="grid grid-cols-5 gap-x-1 lg:gap-x-4">
        {best.map(({ id, name, kind }, i) => (
          <li key={id} className="text-xs leading-tight font-semibold lg:text-sm">
            <Stamp char={KINDS[kind]} lang={contentLang} size="3.5rem" tilt={((i * 7) % 13) - 8} />
            <p className="mt-3">{name}</p>
          </li>
        ))}
      </ul>
      {next && (
        <p className="mt-5 text-sm text-soft">
          Le prochain&nbsp;:{" "}{next.name},{" "}
          {/* Reached outside a review, a seal is only given at the next one. */}
          {missing > 0 ? `encore ${missing.toLocaleString("fr-FR")}` : "à ta prochaine révision"}.
        </p>
      )}
    </section>
  );
}
