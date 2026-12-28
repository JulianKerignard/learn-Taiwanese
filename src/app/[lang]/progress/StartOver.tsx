"use client";

import { useEffect, useRef, useState } from "react";
import { count, list, typeset } from "@/lib/french";
import { LANGUAGES, LANGUAGE_SEGMENTS, type LanguageSegment } from "@/lib/language";
import { checkUser, resetEdition } from "@/lib/sync";

/** The view of the page once everything is erased. */
export const ERASED = "efface";

/** What the learner would lose, counted. */
export interface AtStake {
  cards: number;
  units: number;
  streak: number;
}

/** Where the progress is kept, and how to erase this edition's. */
export default function StartOver({
  lang,
  subjects,
  atStake,
}: {
  lang: LanguageSegment;
  /** What only this edition teaches: "kana, kanji", "tons". */
  subjects: string;
  atStake: AtStake;
}) {
  const language = LANGUAGES[lang].shortName.toLowerCase();
  const others = LANGUAGE_SEGMENTS.filter((segment) => segment !== lang).map((segment) => LANGUAGES[segment].shortName.toLowerCase());

  // undefined until the server has answered.
  const [account, setAccount] = useState<string | null>();
  const [asking, setAsking] = useState(false);
  const [erasing, setErasing] = useState(false);
  const [failed, setFailed] = useState(false);
  const open = useRef<HTMLButtonElement>(null);
  const keep = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    checkUser().then((user) => setAccount(user?.username ?? null));
  }, []);

  useEffect(() => {
    if (asking) keep.current?.focus();
  }, [asking]);

  function cancel() {
    setAsking(false);
    setFailed(false);
    // Once the button is back in the page.
    requestAnimationFrame(() => open.current?.focus());
  }

  async function erase() {
    setErasing(true);
    setFailed(false);
    // The account's copy first: erased here only, the next login would merge it
    // back and undo the reset without a word.
    try {
      await resetEdition(lang);
    } catch {
      setErasing(false);
      setFailed(true);
      return;
    }
    // Every part of the page forgets what it had read, and the report says that it is done.
    window.scrollTo(0, 0);
    window.history.replaceState(null, "", `#${ERASED}`);
    window.location.reload();
  }

  const lost = [
    atStake.cards > 0 && count(atStake.cards, "carte"),
    atStake.units > 0 && count(atStake.units, "unité réussie", "unités réussies"),
    atStake.streak > 1 && `une série de ${count(atStake.streak, "jour")}`,
  ].filter((part) => part !== false);

  return (
    <section className="mt-14 grid gap-x-16 gap-y-6 md:grid-cols-[17rem_1fr] lg:grid-cols-[28rem_1fr]">
      <div>
        <h2 className="text-xl md:text-2xl">Repartir de zéro</h2>
        <p className="mt-2">
          {typeset(
            `Efface tout ce que tu as fait en ${language}\u00a0: cartes et dates de révision, unités, ${subjects}, tests, lectures, favoris, série, points, tampons et réglages.`
          )}
        </p>
        <p className="mt-2 text-soft">
          Ta progression en {others.join(" et en ")} n’est pas touchée.{" "}
          {account === undefined
            ? null
            : account
              ? `La copie gardée sur le compte ${account} est effacée aussi, donc sur tes autres appareils.`
              : "Sans compte, ce qui est effacé ici ne reviendra pas. Si tu en as un, connecte-toi d’abord\u00a0: sa copie sera effacée aussi."}
        </p>
      </div>
      {!asking ? (
        <div>
          <button ref={open} type="button" onClick={() => setAsking(true)} className="btn-secondary">
            Effacer ta progression
          </button>
        </div>
      ) : (
        <div role="group" aria-labelledby="erase-question">
          <p id="erase-question" className="text-lg font-bold">
            {typeset(`Effacer ${lost.length > 0 ? list(lost) : `ta progression en ${language}`} ?`)}
          </p>
          {failed && (
            <p role="alert" className="mt-2 font-semibold text-pen">
              Le serveur ne répond pas&nbsp;: rien n’a été effacé, ni ici ni sur ton compte. Réessaie plus tard.
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-3">
            <button ref={keep} type="button" onClick={cancel} disabled={erasing} className="btn-primary">
              Tout garder
            </button>
            <button type="button" onClick={erase} disabled={erasing} className="btn-secondary">
              {erasing ? "Effacement…" : "Effacer pour toujours"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
