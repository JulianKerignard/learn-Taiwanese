import AudioButton from "@/components/AudioButton";
import MarkedCopy, { TO_REDO } from "@/components/MarkedCopy";
import Mixed from "@/components/Mixed";
import { count } from "@/lib/french";
import { LANGUAGES, type LanguageSegment } from "@/lib/language";
import { RATE, isRight, type Marked } from "./Questions";
import type { GradedText, ReadingSentence } from "./text";

/** The questions on a text handed back: the sentences missed put right, then the text again or the next one. */
export default function QuestionsCopy({
  lang,
  text,
  glyph,
  marked: { answers, stamped },
  isRead,
  textsRead,
  next,
  onReread,
  onRedo,
  onOpen,
}: {
  lang: LanguageSegment;
  text: GradedText;
  glyph: string;
  marked: Marked;
  isRead: boolean;
  /** "3 / 10", of the edition. */
  textsRead: string;
  /** The text to read after this one, if one is left. */
  next?: GradedText;
  onReread: () => void;
  onRedo: (sentences: ReadingSentence[]) => void;
  onOpen: (id: string | null) => void;
}) {
  const { contentLang } = LANGUAGES[lang];
  const missed = answers.filter((answer) => !isRight(answer));
  const right = answers.length - missed.length;
  const redo = right / answers.length < TO_REDO;

  const reread = (look: string) => (
    <button type="button" onClick={onReread} className={look}>
      Relire le texte
    </button>
  );
  const onward = (look: string) => (
    <button type="button" onClick={() => onOpen(next?.id ?? null)} className={look}>
      {next ? "Texte suivant" : "Revenir aux textes"}
    </button>
  );

  return (
    <MarkedCopy
      lang={lang}
      title={redo ? "Texte à relire" : "Texte compris"}
      above={<Mixed>{text.titleFr}</Mixed>}
      sign={{ text: glyph, readings: [] }}
      right={right}
      total={answers.length}
      stamped={stamped}
      note={
        (!redo || !isRead) && (
          <p className="text-balance">{isRead ? "Ce texte est marqué comme lu." : "Ce texte n’est pas encore marqué comme lu."}</p>
        )
      }
      figures={[["Textes lus", textsRead]]}
      actions={
        redo ? (
          <>
            {reread("btn-primary")}
            {onward("btn-secondary")}
          </>
        ) : (
          <>
            {onward("btn-primary")}
            {reread("btn-secondary")}
          </>
        )
      }
    >
      {missed.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl md:text-2xl">{count(missed.length, "phrase à reprendre", "phrases à reprendre")}</h2>
          <ul className="ruled">
            {missed.map(({ sentence, picked }) => (
              <li key={sentence.native} className="flex items-start gap-2 py-4">
                <AudioButton text={sentence.native} rate={RATE} className="-ml-1.5" />
                <div className="min-w-0 pt-1">
                  <p className="chinese text-xl leading-normal" lang={contentLang}>
                    {sentence.native}
                  </p>
                  <p className="mt-2">
                    <del className="text-soft decoration-pen decoration-[1.5px]">
                      <span className="sr-only">Ta réponse&nbsp;:{" "}</span>
                      <Mixed>{picked}</Mixed>
                    </del>
                  </p>
                  <p className="mt-1 font-semibold">
                    <Mixed>{sentence.french}</Mixed>
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => onRedo(missed.map(({ sentence }) => sentence))} className="btn-secondary mt-5">
            {missed.length > 1 ? `Reprendre ces ${count(missed.length, "phrase")}` : "Reprendre cette phrase"}
          </button>
        </section>
      )}
    </MarkedCopy>
  );
}
