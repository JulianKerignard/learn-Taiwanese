"use client";

import { Fragment } from "react";
import { useContentLang } from "@/components/ContentLanguage";
import IntentLink from "@/components/IntentLink";
import Mixed from "@/components/Mixed";
import Native, { HAND } from "@/components/Native";
import { unitPosition } from "@/data/meta";
import { cn } from "@/lib/cn";
import { BLANK, askExercise, fillings, isNative } from "@/lib/exercises";
import { count } from "@/lib/french";
import { LANGUAGES, langHref, type LanguageSegment } from "@/lib/language";
import { PER_SITTING, countToRedo, dueMistakes, unsettled } from "@/lib/mistakes";
import type { Learner } from "./learner";
import { missedToday, useQuestionIndex, type Missed } from "./mistakes";

/** What was missed in the exercises, answered, and the sitting that asks it again: the list is what the button starts. */
export default function Corrections({
  lang,
  learner,
  onRedo,
  className,
}: {
  lang: LanguageSegment;
  learner: Learner;
  onRedo: () => void;
  className?: string;
}) {
  const { mistakes, path } = learner;
  const due = dueMistakes(mistakes).length;
  const index = useQuestionIndex(lang, due > 0);
  const missed = index && missedToday(index, learner);
  // While the questions are on their way, they keep their room.
  const all = missed?.length ?? due;
  const asked = Math.min(all, PER_SITTING);
  const total = countToRedo(mistakes, path);
  const later = unsettled(mistakes).length - due;
  return (
    <section className={className}>
      <h2 className="text-xl md:text-2xl">À reprendre</h2>
      <p className="mt-2 max-w-[62ch]">
        {due > 0
          ? `${all > asked ? `Les ${asked} questions que tu manques le plus, sur ${all}. ` : ""}Un trait rouge par erreur. Une question réussie revient trois jours après, puis une semaine, avant de quitter la liste.`
          : later > 0
            ? `Aucune erreur à reprendre aujourd’hui. ${later > 1 ? `${later} questions reviendront` : "Une question reviendra"} dans les prochains jours.`
            : "Aucune erreur à reprendre."}
        {total > due && " Des questions de tes anciennes unités, pour ne pas les oublier."}
      </p>
      {total > 0 && (
        <button type="button" onClick={onRedo} disabled={due > 0 && !missed} className="btn-primary mt-5 mb-7">
          {total > due ? `Répondre à ${total} questions` : asked > 1 ? `Refaire ces ${asked} questions` : "Refaire cette question"}
        </button>
      )}
      {due === 0 ? null : missed ? (
        <ol className="ruled">
          {missed.slice(0, asked).map((question) => (
            <Row key={question.answer} lang={lang} question={question} />
          ))}
        </ol>
      ) : (
        <div style={{ height: `${asked * 5}rem` }} />
      )}
    </section>
  );
}

/** What was asked, small, then what had to be answered. */
function Row({ lang, question: { answer, times, exercise, unitId } }: { lang: LanguageSegment; question: Missed }) {
  const { title, subject, context, spoken } = askExercise(exercise);
  const words = subject && BLANK.test(subject) ? fillings(subject, answer) : null;
  const about = words ? context : subject?.replace(new RegExp(BLANK, "g"), "…");
  return (
    <li className="grid grid-cols-[1fr_auto] gap-x-5 py-3">
      <div className="min-w-0">
        {/* "Traduis" goes without saying; a question does not. */}
        <div className="text-sm text-soft">
          {(!(about || words) || /[?？]$/.test(title)) && (
            <p>
              <Mixed>{title}</Mixed>
            </p>
          )}
          {about && !title.includes(about) && (
            <p>
              <Mixed>{about}</Mixed>
            </p>
          )}
        </div>
        {spoken && <Native native={spoken} size="md" className="text-soft" />}
        {subject && words ? (
          <Completed sentence={subject} words={words} />
        ) : isNative(answer) ? (
          <Native native={answer} size="md" />
        ) : (
          <p>
            <Mixed>{answer}</Mixed>
          </p>
        )}
      </div>
      <div className="flex flex-col items-end justify-between gap-1">
        {unitId && (
          <IntentLink href={langHref(lang, `/path/${unitId}`)} className="link tap-target text-sm">
            unité {unitPosition(LANGUAGES[lang].code, unitId)}
          </IntentLink>
        )}
        <Strokes times={times} />
      </div>
    </li>
  );
}

/** Set against what it follows. */
const PUNCTUATION = /^[.,、。，！？]/;

/** The printed sentence, and in black what goes on its lines. */
function Completed({ sentence, words }: { sentence: string; words: string[] }) {
  const contentLang = useContentLang();
  const native = isNative(sentence);
  const parts = sentence.split(BLANK).map((part) => part.trim());
  return (
    <p lang={native ? contentLang : undefined} className={cn("text-soft", native && [HAND, "text-xl leading-relaxed"])}>
      {parts.map((part, i) => (
        <Fragment key={i}>
          {i > 0 && (
            <span
              lang={isNative(words[i - 1]) ? contentLang : undefined}
              className={cn(
                "ml-1 inline-block border-b-2 border-current leading-snug text-ink",
                !PUNCTUATION.test(part) && "mr-1",
                isNative(words[i - 1]) ? "chinese text-xl" : native && "font-sans text-base"
              )}
            >
              {words[i - 1]}
            </span>
          )}
          {native ? part : <Mixed>{part}</Mixed>}
        </Fragment>
      ))}
    </p>
  );
}

/** 正 in writing order, in a square of 100. */
const STROKES = ["M18 20L84 18", "M51 19L51 84", "M52 50L79 48", "M27 44L28 85", "M7 87L94 85"];

/** Counted the way both countries count, a stroke of 正 each time; the strokes to come are only printed. */
function Strokes({ times }: { times: number }) {
  return (
    <span className="mt-auto flex max-w-18 flex-wrap justify-end">
      <span className="sr-only">Manquée {count(times, "fois", "fois")}</span>
      {Array.from({ length: Math.ceil(times / 5) }, (_, i) => (
        <svg key={i} viewBox="0 0 100 100" className="size-6" fill="none" strokeWidth="8" strokeLinecap="round" aria-hidden="true">
          <path d={STROKES.slice(times - i * 5).join("")} className="stroke-rule" />
          <path d={STROKES.slice(0, times - i * 5).join("")} className="stroke-pen" />
        </svg>
      ))}
    </span>
  );
}
