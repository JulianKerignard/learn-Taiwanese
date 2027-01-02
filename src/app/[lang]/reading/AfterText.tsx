import { useRef, useState, type ReactNode, type Ref } from "react";
import CardsButton from "@/components/CardsButton";
import Mixed from "@/components/Mixed";
import { Stamp } from "@/components/RedPen";
import { count } from "@/lib/french";
import type { LanguageConfig } from "@/lib/language";
import { QUESTIONS } from "./Questions";
import Words, { type WordShelf } from "./Words";
import { newWords, type GradedText } from "./text";

/** What the reader does once the text is over. */
export interface EndProps {
  isRead: boolean;
  onRead: (read: boolean) => void;
  /** The text to read after this one, if one is left. */
  next?: GradedText;
  /** Opens the questions. */
  onAsk: () => void;
  /** Opens another text, or the list. */
  onOpen: (id: string | null) => void;
}

/** What comes after a text: its words, its note, and the way on. */
export default function AfterText({
  text: { vocabulary, culturalNote },
  added,
  shelf,
  ...end
}: EndProps & {
  text: GradedText;
  /** Put in the cards since the text was opened: they stay where they were listed. */
  added: string[];
  shelf: WordShelf;
}) {
  const left = newWords(vocabulary, shelf.known);
  const fresh = vocabulary.filter((word) => left.includes(word) || (word.isNew && added.includes(word.term)));
  const others = vocabulary.filter((word) => !fresh.includes(word));
  return (
    <>
      <Part
        title={fresh.length ? count(fresh.length, "mot nouveau", "mots nouveaux") : "Aucun mot nouveau"}
        aside={
          fresh.length > 0 && (
            <>
              <p className="text-sm text-soft">
                En couleur dans le texte, tant {fresh.length > 1 ? "qu’ils ne sont" : "qu’il n’est"} pas dans tes cartes.
              </p>
              <CardsButton done={!left.length} onClick={() => shelf.add(left)} className="mt-4">
                {addLabel(left.length, fresh.length)}
              </CardsButton>
            </>
          )
        }
      >
        {fresh.length > 0 && <Words words={fresh} {...shelf} className="mb-4" />}
        {others.length > 0 && (
          <details className="group">
            <summary className="link tap-target w-fit list-none [&::-webkit-details-marker]:hidden">
              <span className="group-open:hidden">Voir</span>
              <span className="hidden group-open:inline">Masquer</span>{" "}
              {!fresh.length ? `les ${others.length} mots` : others.length > 1 ? `les ${others.length} autres mots` : "l’autre mot"} du texte
            </summary>
            <Words words={others} {...shelf} className="mt-4" />
          </details>
        )}
      </Part>

      {culturalNote && (
        <Part title="Note culturelle">
          <p className="max-w-[62ch]">
            <Mixed>{culturalNote}</Mixed>
          </p>
        </Part>
      )}

      <End language={shelf.language} {...end} />
    </>
  );
}

/** Whoever has added a word on its own adds the rest of them. */
function addLabel(left: number, listed: number): string {
  if (left === 0) return listed > 1 ? "Tous dans tes cartes" : "Dans tes cartes";
  if (left === listed) return left > 1 ? `Ajouter ces ${count(left, "mot")}` : "Ajouter ce mot";
  return left > 1 ? `Ajouter les ${left} autres` : "Ajouter le dernier";
}

/** The text is over: understood or not, read or not, and what comes next. */
function End({
  language,
  isRead,
  onRead,
  next,
  onAsk,
  onOpen,
}: EndProps & { language: LanguageConfig }) {
  /** The stamp falls on the page under the reader's eyes. Found there on coming back, it is still. */
  const [stamped, setStamped] = useState(false);
  const part = useRef<HTMLElement>(null);

  /** The button pressed gives way to another: the focus stays with them. */
  function mark(read: boolean) {
    setStamped(read);
    onRead(read);
    part.current?.focus({ preventScroll: true });
  }

  return (
    <Part
      ref={part}
      title={isRead ? "Texte lu" : "As-tu compris\u00a0?"}
      aside={
        isRead ? (
          <Stamp char={language.marks.stamp} lang={language.contentLang} size="4.5rem" fresh={stamped} className="mt-4" />
        ) : (
          <p className="text-sm text-soft">{QUESTIONS} phrases du texte à comprendre sans aide.</p>
        )
      }
    >
      <div className="flex flex-wrap gap-3">
        {isRead && (
          <button type="button" onClick={() => onOpen(next?.id ?? null)} className="btn-primary">
            {next ? <Mixed>{`Lire «\u00a0${next.titleFr} »`}</Mixed> : "Revenir aux textes"}
          </button>
        )}
        <button type="button" onClick={onAsk} className={isRead ? "btn-secondary" : "btn-primary"}>
          Répondre aux questions
        </button>
        {!isRead && (
          <button type="button" onClick={() => mark(true)} className="btn-secondary">
            Marquer comme lu
          </button>
        )}
      </div>
      {isRead && (
        <button type="button" onClick={() => mark(false)} className="link tap-target mt-6 text-sm">
          Marquer comme non lu
        </button>
      )}
    </Part>
  );
}

/** What follows the text: its title on the left, as on the other pages. */
function Part({ ref, title, aside, children }: { ref?: Ref<HTMLElement>; title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section
      ref={ref}
      tabIndex={ref ? -1 : undefined}
      className="mt-12 grid gap-x-12 gap-y-4 focus-visible:outline-none md:mt-14 md:grid-cols-[17rem_1fr]"
    >
      <div className="md:sticky md:top-6 md:self-start lg:top-20">
        <h2 className="text-xl md:text-2xl">{title}</h2>
        {aside && <div className="mt-2">{aside}</div>}
      </div>
      <div>{children}</div>
    </section>
  );
}
