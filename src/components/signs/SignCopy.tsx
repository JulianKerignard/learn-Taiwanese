import type { CSSProperties, ReactNode } from "react";
import Mixed from "@/components/Mixed";
import PageHead from "@/components/PageHead";
import { ScoreMark, TopMark } from "@/components/RedPen";
import { LANGUAGES, type LanguageSegment, type SignKey } from "@/lib/language";
import { SignGrid, SignSquare } from "./Ink";
import type { QuizResult, SignEntry, SignProgress } from "./quiz";
import Stage from "./Stage";

/**
 * A sitting, handed back marked: the grade in red and the way on, then the
 * signs it was about in the ink they have earned. The missed ones come first,
 * their reading in red, and again below with what helps to remember them.
 */
export default function SignCopy({
  lang,
  title,
  head,
  results,
  signs,
  progress,
  note,
  actions,
}: {
  lang: LanguageSegment;
  title: string;
  /** The page's own word. */
  head: SignKey;
  results: QuizResult[];
  /** Everything there was to know. */
  signs: SignEntry[];
  progress: SignProgress;
  /** Under the grade. */
  note?: ReactNode;
  actions: ReactNode;
}) {
  const language = LANGUAGES[lang];
  const right = results.filter((result) => result.correct).length;
  const wrong = new Set(results.filter((result) => !result.correct).map((result) => result.id));
  const missed = signs.filter(({ id }) => wrong.has(id));
  const sorted = [...missed, ...signs.filter(({ id }) => !wrong.has(id))];
  const reminders = missed.filter((sign) => sign.note);
  return (
    <>
      <PageHead lang={lang} title={title} sign={head} tabs={null} />
      <Stage at="copy">
        <div className="grid gap-x-16 gap-y-12 md:grid-cols-2">
          <div className="flex flex-col items-start gap-8">
            {right === results.length ? (
              <TopMark language={language} />
            ) : (
              <ScoreMark value={right} total={results.length} lang={language.contentLang} />
            )}
            {note}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4 max-md:w-full max-md:flex-col max-md:items-stretch max-md:text-center">
              {actions}
            </div>
          </div>
          <section>
            <h2 className="text-xl md:text-2xl">{missed.length > 0 ? "En rouge, à reprendre" : "Rien à reprendre"}</h2>
            <SignGrid className="mt-4 [--size:6rem]" style={{ "--n": Math.min(sorted.length, 5) } as CSSProperties}>
              {sorted.map(({ id, text, caption }) => (
                <SignSquare key={id} text={text} mastery={progress[id]} caption={caption} corrected={wrong.has(id)} />
              ))}
            </SignGrid>
          </section>
        </div>
        {reminders.length > 0 && (
          <section className="mt-14">
            <h2 className="text-xl md:text-2xl">{reminders.length > 1 ? "Pour les retenir" : "Pour le retenir"}</h2>
            <ul className="ruled mt-4">
              {reminders.map(({ id, text, label, note: reminder }) => (
                <li key={id} className="grid grid-cols-[4rem_1fr] items-center gap-x-4 py-4 md:grid-cols-[4rem_10rem_1fr]">
                  <span className="chinese text-3xl leading-none max-md:row-span-2 max-md:self-start" lang={language.contentLang}>
                    {text}
                  </span>
                  <strong className="text-lg leading-snug">
                    <Mixed>{label}</Mixed>
                  </strong>
                  <p>
                    <Mixed>{reminder ?? ""}</Mixed>
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </Stage>
    </>
  );
}
