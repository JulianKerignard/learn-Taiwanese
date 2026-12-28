"use client";

import AudioButton from "@/components/AudioButton";
import { useContentLang } from "@/components/ContentLanguage";
import IntentLink from "@/components/IntentLink";
import Mixed from "@/components/Mixed";
import { unitPosition } from "@/data/meta";
import { cn } from "@/lib/cn";
import { count } from "@/lib/french";
import { LANGUAGES, langHref, type LanguageSegment } from "@/lib/language";
import { BLANK, askExercise, isNative } from "./ask";
import { PER_SITTING, type Missed } from "./mistakes";

/** What was missed in the exercises, answered, and the sitting that asks it again: the list is what the button starts. */
export default function Corrections({
  lang,
  missed,
  expected,
  onRedo,
  className,
}: {
  lang: LanguageSegment;
  /** null while the questions are on their way. */
  missed: Missed[] | null;
  /** How many there should be: they keep their room. */
  expected: number;
  onRedo: () => void;
  className?: string;
}) {
  const all = missed?.length ?? expected;
  const asked = Math.min(all, PER_SITTING);
  return (
    <section className={className}>
      <h2 className="text-xl md:text-2xl">À reprendre</h2>
      <p className="mt-2 max-w-[62ch]">
        {all > asked && `Les ${asked} questions que tu manques le plus, sur ${all}. `}
        Un trait rouge par erreur. Une question réussie quitte la liste.
      </p>
      <button type="button" onClick={onRedo} disabled={!missed} className="btn-primary mt-5 mb-7">
        {asked > 1 ? `Refaire ces ${asked} questions` : "Refaire cette question"}
      </button>
      {missed ? (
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
export function Row({ lang, question: { answer, times, exercise, unitId } }: { lang: LanguageSegment; question: Missed }) {
  const { title, subject, context, spoken } = askExercise(exercise);
  const sentence = subject && BLANK.test(subject) ? subject : undefined;
  const about = sentence ? context : subject;
  return (
    <li className="grid grid-cols-[1fr_auto] gap-x-5 py-3">
      <div className="min-w-0">
        {/* "Traduis" goes without saying; a question does not. */}
        <div className="text-sm text-soft">
          {(!(about || sentence) || /[?？]$/.test(title)) && (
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
        {spoken && <Native text={spoken} className="text-lg text-soft" />}
        {sentence ? (
          <Completed sentence={sentence} answer={answer} />
        ) : isNative(answer) ? (
          <Native text={answer} className="text-xl" />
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

/** A long line breaks between phrases where the browser can tell them apart. */
const HAND = "chinese leading-relaxed wrap-anywhere [word-break:auto-phrase]";

function Native({ text, className }: { text: string; className: string }) {
  const contentLang = useContentLang();
  return (
    <p lang={contentLang} className={cn(HAND, className)}>
      {text}
      <AudioButton text={text} size="sm" className="ml-1 align-middle" />
    </p>
  );
}

/** Set against what it follows. */
const PUNCTUATION = /^[.,、。，！？]/;

/** The printed sentence, and in black what goes on its line. */
function Completed({ sentence, answer }: { sentence: string; answer: string }) {
  const contentLang = useContentLang();
  const [before, after] = sentence.split(BLANK).map((part) => part.trim());
  const native = isNative(before + after);
  const part = (text: string) => (native ? text : <Mixed>{text}</Mixed>);
  return (
    <p lang={native ? contentLang : undefined} className={cn("text-soft", native && [HAND, "text-xl"])}>
      {part(before)}
      <span
        lang={isNative(answer) ? contentLang : undefined}
        className={cn(
          "ml-1 inline-block border-b-2 border-current leading-snug text-ink",
          !PUNCTUATION.test(after) && "mr-1",
          isNative(answer) ? "chinese text-xl" : native && "font-sans text-base"
        )}
      >
        {answer}
      </span>
      {part(after)}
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
