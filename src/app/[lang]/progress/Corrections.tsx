"use client";

import { useEffect, useState } from "react";
import AudioButton from "@/components/AudioButton";
import IntentLink from "@/components/IntentLink";
import Mixed from "@/components/Mixed";
import { useContentLang } from "@/components/ContentLanguage";
import { unitPosition } from "@/data/meta";
import { cn } from "@/lib/cn";
import { count } from "@/lib/french";
import { LANGUAGES, langHref, type LanguageSegment } from "@/lib/language";
import { SKIP_OFFSCREEN } from "@/lib/offscreen";
import type { SM2Card } from "@/types";
import type { PathProgress } from "@/types/course";
import type { AskedQuestion, QuestionIndex } from "./questions/route";

const SHOWN_FIRST = 6;

/** The button that shows the rest goes away: the reader lands on the first of them. */
const focusOnMount = (item: HTMLElement | null) => item?.focus();

/** The answers missed in the exercises, most often first, each in the question that expects it. */
export default function Corrections({
  lang,
  mistakes,
  cards,
  path,
}: {
  lang: LanguageSegment;
  mistakes: Record<string, number>;
  cards: SM2Card[];
  path: PathProgress;
}) {
  const [index, setIndex] = useState<QuestionIndex | null>(null);
  const [all, setAll] = useState(false);
  const missed = Object.entries(mistakes).sort(([, a], [, b]) => b - a);
  const empty = missed.length === 0;

  useEffect(() => {
    if (empty) return;
    let gone = false;
    fetch(langHref(lang, "/progress/questions"))
      .then((res) => (res.ok ? res.json() : {}))
      // Offline, an answer still shows, with its meaning if a card has it.
      .catch(() => ({}))
      .then((found: QuestionIndex) => {
        if (!gone) setIndex(found);
      });
    return () => {
      gone = true;
    };
  }, [lang, empty]);

  /** Among the exercises that share an answer, one of a unit the learner has reached. */
  function questionOf(answer: string): AskedQuestion | undefined {
    const asked = index?.[answer];
    return asked?.find(({ unitId }) => unitId === path.currentUnit || path.completedUnits.includes(unitId)) ?? asked?.[0];
  }

  return (
    <section>
      <h2 className="text-xl md:text-2xl">À reprendre</h2>
      <p className="mt-2 mb-5 max-w-[62ch] text-soft">
        {empty ? (
          <>
            Rien pour l’instant. Les réponses que tu manques dans les exercices d’une <IntentLink href={langHref(lang, "/path")} className="link">unité</IntentLink> s’écrivent ici, corrigées.
          </>
        ) : (
          "Les réponses que tu as manquées dans les exercices, en rouge dans une question qui les attend."
        )}
      </p>
      {!empty && (
        <ol className="ruled">
          {(all ? missed : missed.slice(0, SHOWN_FIRST)).map(([answer, times], i) => {
            const asked = questionOf(answer);
            return (
              <li
                key={answer}
                {...(i === SHOWN_FIRST && { ref: focusOnMount, tabIndex: -1 })}
                className={cn("grid gap-x-12 gap-y-1 py-4 md:grid-cols-[17rem_1fr]", i >= SHOWN_FIRST && [SKIP_OFFSCREEN, "[--offscreen-size:10rem] md:[--offscreen-size:6.4rem]"])}
              >
                <p className="text-sm text-soft md:pt-1.5">
                  Manquée {count(times, "fois", "fois")}
                  {asked && (
                    <>
                      {", "}
                      <IntentLink href={langHref(lang, `/path/${asked.unitId}`)} className="link tap-target">
                        unité {unitPosition(LANGUAGES[lang].code, asked.unitId)}
                      </IntentLink>
                    </>
                  )}
                </p>
                <Corrected answer={answer} asked={asked} meaning={cards.find((card) => card.front === answer)?.back} />
              </li>
            );
          })}
        </ol>
      )}
      {!all && missed.length > SHOWN_FIRST && (
        <button type="button" onClick={() => setAll(true)} className="link tap-target mt-5">
          Voir les {missed.length - SHOWN_FIRST} autres
        </button>
      )}
    </section>
  );
}

const BLANK = /\s*_{2,}\s*/;
const NATIVE = /[\u3005-\u3007\u3040-\u30ff\u3400-\u9fff]/g;

/** Carried by the language, so worth hearing: "WiFi的密碼" is, "買 mǎi (ton 3)" is not. */
function isNative(text: string): boolean {
  const native = text.match(NATIVE)?.length ?? 0;
  return native > 0 && native >= (text.match(/\p{Script=Latin}/gu)?.length ?? 0);
}

/** A question and, by the teacher's hand, the answer it expects. */
function Corrected({ answer, asked, meaning }: { answer: string; asked?: AskedQuestion; meaning?: string }) {
  const contentLang = useContentLang();
  const inHand = isNative(answer);
  const parts = asked?.question.split(BLANK) ?? [];

  if (parts.length === 2) {
    // 我___法國人。(Je suis français.): the translation goes under the sentence.
    const [, end, translation] = parts[1].match(/^([^(«]*)([^]*)$/) ?? [];
    return (
      <div className="min-w-0">
        <p className={cn("leading-relaxed", isNative(parts[0] + end) ? "text-2xl" : "text-lg")}>
          <Mixed>{parts[0]}</Mixed>
          <span lang={inHand ? contentLang : undefined} className={cn("mx-1 border-b-2 border-pen text-pen", inHand ? "chinese text-2xl" : "font-medium")}>
            {answer}
          </span>
          <Mixed>{end}</Mixed>
        </p>
        {translation && (
          <p className="text-soft">
            <Mixed>{translation.replace(/^\(([^()]*)\)$/, "$1")}</Mixed>
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="min-w-0">
      {asked?.heard && (
        <p className="flex items-center gap-2">
          <AudioButton text={asked.heard} size="sm" />
          <span lang={contentLang} className="chinese text-xl">
            {asked.heard}
          </span>
        </p>
      )}
      {(asked?.question || meaning) && (
        <p className="max-w-[62ch]">
          <Mixed>{asked?.question || (meaning ?? "")}</Mixed>
        </p>
      )}
      <p className="flex items-center gap-2 text-pen">
        <span lang={inHand ? contentLang : undefined} className={inHand ? "chinese text-2xl leading-relaxed" : "max-w-[62ch] font-medium"}>
          {inHand ? answer : <Mixed>{answer}</Mixed>}
        </span>
        {inHand && <AudioButton text={answer} size="sm" />}
      </p>
    </div>
  );
}
