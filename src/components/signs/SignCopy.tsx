import type { CSSProperties, ReactNode } from "react";
import AudioButton from "@/components/AudioButton";
import MarkedCopy, { TO_REDO } from "@/components/MarkedCopy";
import Mixed from "@/components/Mixed";
import Squares from "@/components/Squares";
import { LANGUAGES, type LanguageSegment, type SignKey } from "@/lib/language";
import type { SignAnswer, SignProgress } from "@/lib/mastery";
import { SignGrid, SignSquare } from "./Ink";
import { toRedo, type SignEntry } from "./quiz";

interface Action {
  label: string;
  onClick: () => void;
}

/**
 * A quiz, handed back marked: the signs to go over again, printed in black with
 * what helps to remember them, then the others in the ink they have earned.
 */
export default function SignCopy({
  lang,
  title,
  head,
  noun,
  results,
  signs,
  progress,
  stamped,
  note = "Un signe prend de l’encre chaque fois que tu le retrouves un autre jour. À la troisième, il est acquis.",
  figures,
  actions,
  onRedo,
  onLessons,
}: {
  lang: LanguageSegment;
  title: string;
  /** The page's own word. */
  head: SignKey;
  /** What the signs are called: one, several. */
  noun: [one: string, many: string];
  results: SignAnswer[];
  /** The ones asked are picked out. */
  signs: SignEntry[];
  progress: SignProgress;
  stamped: boolean;
  note?: string;
  figures?: [label: string, value: string][];
  /** Two, the main one first: after a poor grade, to do it again. */
  actions: (passed: boolean) => Action[];
  /** Starts a quiz on these signs and no other. */
  onRedo: (ids: string[]) => void;
  /** Back to the list, for the quiz of a lesson. */
  onLessons?: () => void;
}) {
  const { contentLang } = LANGUAGES[lang];
  const right = results.filter(({ correct }) => correct).length;
  const asked = new Set(results.map(({ id }) => id));
  const missed = toRedo(results);
  const again = signs.filter(({ id }) => missed.has(id));
  const known = signs.filter(({ id }) => asked.has(id) && !missed.has(id));
  return (
    <div data-stage="">
      <MarkedCopy
        lang={lang}
        title={title}
        above={
          onLessons && (
            <button type="button" onClick={onLessons} className="tap-target cursor-pointer font-semibold hover:underline hover:underline-offset-4">
              ← Toutes les leçons
            </button>
          )
        }
        sign={head}
        right={right}
        total={results.length}
        stamped={stamped}
        note={note}
        figures={figures}
        actions={actions(right >= results.length * TO_REDO).map(({ label, onClick }, i) => (
          <button key={label} type="button" onClick={onClick} className={i === 0 ? "btn-primary" : "btn-secondary"}>
            {label}
          </button>
        ))}
      >
        {again.length > 0 && (
          <section>
            <div className="mb-3 flex items-baseline justify-between gap-6">
              <h2 className="text-xl md:text-2xl">À reprendre</h2>
              <button type="button" onClick={() => onRedo(again.map(({ id }) => id))} className="link tap-target text-right">
                {again.length > 1 ? `Reprendre ces ${again.length} ${noun[1]}` : `Reprendre ce ${noun[0]}`}
              </button>
            </div>
            <ul className="ruled">
              {again.map((sign) => (
                <Correction key={sign.id} sign={sign} lang={contentLang} />
              ))}
            </ul>
          </section>
        )}
        {known.length > 0 && (
          <section>
            <h2 className="mb-3 text-xl md:text-2xl">Sus</h2>
            <SignGrid className="[--size:4rem]" style={{ "--n": Math.min(known.length, 7) } as CSSProperties}>
              {known.map(({ id, text }) => (
                <SignSquare key={id} text={text} mastery={progress[id]} />
              ))}
            </SignGrid>
          </section>
        )}
      </MarkedCopy>
    </div>
  );
}

function Correction({ sign: { text, label, notes, speech }, lang }: { sign: SignEntry; lang: string }): ReactNode {
  return (
    <li className="flex items-start gap-4 py-4">
      <div className="w-16 shrink-0">
        <Squares text={text} lang={lang} size="4rem" />
      </div>
      <div className="min-w-0 flex-1">
        <strong className="text-lg leading-snug">
          <Mixed>{label}</Mixed>
        </strong>
        {notes.map((note) => (
          <p key={note} className="mt-1">
            <Mixed>{note}</Mixed>
          </p>
        ))}
      </div>
      {speech && <AudioButton text={speech} className="-mr-1.5" />}
    </li>
  );
}
