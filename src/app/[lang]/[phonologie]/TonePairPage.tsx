"use client";

import { useState } from "react";
import AudioButton from "@/components/AudioButton";
import { useContentLang } from "@/components/ContentLanguage";
import Mixed from "@/components/Mixed";
import PageHead from "@/components/PageHead";
import Squares from "@/components/Squares";
import type { TonePair } from "@/data/zh/tone-pairs";
import type { Tries } from "@/lib/drills";
import type { LanguageSegment } from "@/lib/language";
import { Arrival } from "./ear";
import ToneStaff from "./ToneStaff";
import { isAcquired, pairName, pairTones, scoreOf } from "./tones";

/** What the drawing shows that the numbers of the tones do not say. */
function remarks({ tone1, tone2 }: TonePair): string[] {
  return [
    ...(tone1 === 3 && tone2 === 3
      ? ["Deux 3e tons de suite\u00a0: le premier se dit comme un 2e. En pointillé, le ton écrit."]
      : tone1 === 3
        ? ["Devant une autre syllabe, le 3e ton reste dans les graves\u00a0: il ne remonte presque pas."]
        : []),
    ...(tone2 === 0 ? ["Le ton neutre est court, et prend sa hauteur du ton d’avant."] : []),
  ];
}

/** One pair of tones: its melody, and the words that follow it. */
export default function TonePairPage({
  lang,
  pair,
  progress,
  onBack,
  onPractise,
}: {
  lang: LanguageSegment;
  pair: TonePair;
  progress?: Tries;
  onBack: () => void;
  onPractise: () => void;
}) {
  const contentLang = useContentLang();
  const [heard, setHeard] = useState(0);
  const model = pair.words[0];

  return (
    <Arrival>
      <PageHead
        lang={lang}
        title={pairName(pair)}
        sign={{ text: model.native, readings: model.reading.split(" ") }}
        above={
          <button type="button" onClick={onBack} className="tap-target cursor-pointer font-semibold hover:underline hover:underline-offset-4">
            ← Toutes les paires
          </button>
        }
        tabs={null}
      >
        <p>
          {pair.words.length} mots suivent cette mélodie.{" "}
          {progress && <Mixed>{isAcquired(progress) ? `Paire acquise\u00a0: ${scoreOf(progress)}.` : `${scoreOf(progress)} jusqu’ici.`}</Mixed>}
        </p>
      </PageHead>
      <div className="page grid gap-x-16 gap-y-8 md:grid-cols-2 md:grid-rows-[auto_1fr]">
        <div>
          <ToneStaff key={heard} tones={pairTones(pair)} lines fresh={heard > 0} className="border border-rule" />
          {remarks(pair).map((remark) => (
            <p key={remark} className="mt-4 max-w-[48ch]">
              <Mixed>{remark}</Mixed>
            </p>
          ))}
        </div>
        <ul className="ruled self-start md:col-start-2 md:row-span-2 md:row-start-1">
          {pair.words.map((word) => (
            <li key={word.native} className="flex items-center gap-4 py-3" onClickCapture={() => setHeard(heard + 1)}>
              <Squares text={word.native} lang={contentLang} readings={word.reading.split(" ")} size="4.5rem" className="w-36 shrink-0" />
              <p className="min-w-0 flex-1">
                <strong className="block text-lg leading-tight">{word.romanization}</strong>
                <Mixed>{word.french}</Mixed>
              </p>
              <AudioButton text={word.native} />
            </li>
          ))}
        </ul>
        <button type="button" onClick={onPractise} className="btn-primary self-start md:justify-self-start">
          S’exercer sur cette paire
        </button>
      </div>
    </Arrival>
  );
}
