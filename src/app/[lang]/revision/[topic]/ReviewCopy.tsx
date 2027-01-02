import Link from "next/link";
import MarkedCopy from "@/components/MarkedCopy";
import { readSettings, usesFurigana } from "@/lib/display";
import { count } from "@/lib/french";
import { LANGUAGES, langHref, type LanguageSegment } from "@/lib/language";
import { nextReturn, returning, when } from "@/lib/schedule";
import { getCards } from "@/lib/storage";
import { formatDuration } from "@/lib/utils";
import WordRow from "./WordRow";
import type { Review } from "./useReview";

/** Waited three weeks or more: known for good, as far as a card can tell. */
const ACQUIRED = 21;

/** The review handed back: what was forgotten, and when it returns. Each word has already been asked again. */
export default function ReviewCopy({ lang, title, review }: { lang: LanguageSegment; title: string; review: Review }) {
  const language = LANGUAGES[lang];
  const { cards, outcomes, fresh, seconds, stamped, achievements } = review;
  const missed = cards.filter(({ id }) => !outcomes[id].right);
  const acquired = cards.filter(({ id, interval }) => interval < ACQUIRED && outcomes[id].card.interval >= ACQUIRED).length;
  const next = nextReturn(getCards(), readSettings().dailyNewCards);

  const figures: [string, string][] = [["Temps", formatDuration(Math.round(seconds))]];
  if (acquired > 0) figures.unshift(["Mots acquis", String(acquired)]);
  if (fresh > 0) figures.unshift(["Mots nouveaux", String(fresh)]);

  return (
    <MarkedCopy
      lang={lang}
      title="Révision terminée"
      above={title}
      sign="revision"
      right={cards.length - missed.length}
      total={cards.length}
      stamped={stamped}
      note={
        <>
          {achievements.map(({ id, description }) => (
            <p key={id} className="mb-2">
              <strong>Nouveau tampon&nbsp;:</strong> {description.charAt(0).toLowerCase() + description.slice(1)}.
            </p>
          ))}
          {next && <p>{returning(next)}</p>}
        </>
      }
      figures={figures}
      actions={
        <Link href={langHref(lang)} className="btn-primary">
          Retour à l’accueil
        </Link>
      }
    >
      {missed.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl md:text-2xl">{count(missed.length, "mot oublié", "mots oubliés")}</h2>
          <ul className="ruled">
            {missed.map((card) => (
              <WordRow
                key={card.id}
                card={outcomes[card.id].card}
                furigana={usesFurigana(language)}
                aside={<span className="text-sm text-soft">{when(new Date(outcomes[card.id].card.nextReview))}</span>}
              />
            ))}
          </ul>
        </section>
      )}
    </MarkedCopy>
  );
}
