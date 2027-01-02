import AudioButton from "@/components/AudioButton";
import IntentLink from "@/components/IntentLink";
import Mixed from "@/components/Mixed";
import Native from "@/components/Native";
import { unitPosition } from "@/data/meta";
import { count } from "@/lib/french";
import { LANGUAGES, langHref, type LanguageSegment } from "@/lib/language";
import type { SM2Card } from "@/types";
import { memoryOf } from "./memory";

/** What the cards say of the learner's memory, and the words repetition alone does not fix. */
export default function Words({ lang, cards, className }: { lang: LanguageSegment; cards: SM2Card[]; className?: string }) {
  const memory = memoryOf(cards);
  if (!memory) return null;
  const { met, today, inAMonth, stubborn } = memory;
  return (
    <section className={className}>
      <h2 className="text-xl md:text-2xl">Ce que tu retiens</h2>
      <p className="mt-2 max-w-[62ch]">
        Sur {count(met, "mot")} en révision, tu en sais encore environ <strong>{today}</strong>.
        {inAMonth < today && ` Sans réviser, il t’en resterait ${inAMonth} dans un mois.`}
      </p>
      {stubborn.length > 0 && (
        <>
          <h3 className="mt-7 text-lg">{stubborn.length > 1 ? "Les mots qui résistent" : "Le mot qui résiste"}</h3>
          <p className="mt-1 mb-4 max-w-[62ch] text-sm text-soft">
            Oubliés plusieurs fois. Relis-les dans une phrase, ou invente une image pour chacun.
          </p>
          <ul className="ruled">
            {stubborn.map((card) => (
              <Stubborn key={card.id} lang={lang} card={card} />
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

function Stubborn({ lang, card }: { lang: LanguageSegment; card: SM2Card }) {
  const { front, reading, romanization, segments, back, lessonId = "" } = card;
  const position = unitPosition(LANGUAGES[lang].code, lessonId);
  return (
    <li className="flex items-center gap-3 py-3">
      <AudioButton text={front} className="-ml-1.5" />
      <div className="min-w-0 flex-1">
        <Native native={front} reading={reading} romanization={romanization} segments={segments} size="md" audio={false} />
        <p>
          <Mixed>{back}</Mixed>
        </p>
      </div>
      {position > 0 && (
        <IntentLink href={langHref(lang, `/path/${lessonId}#vocabulaire`)} className="link tap-target shrink-0 text-sm">
          unité {position}
        </IntentLink>
      )}
    </li>
  );
}
