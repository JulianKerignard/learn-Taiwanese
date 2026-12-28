"use client";

import { useState } from "react";
import AudioButton from "@/components/AudioButton";
import { useContentLang } from "@/components/ContentLanguage";
import Mixed from "@/components/Mixed";
import { SideReading } from "@/components/Squares";
import { cn } from "@/lib/cn";
import ToneStaff from "./ToneStaff";
import { TONES, TONE_TEXT, toneName } from "./tones";

/** One syllable said five ways. */
const EXAMPLES: Record<number, { char: string; reading: string; pinyin: string; french: string; how: string }> = {
  1: { char: "媽", reading: "ㄇㄚ", pinyin: "mā", french: "mère", how: "La voix reste en haut, comme une note tenue." },
  2: { char: "麻", reading: "ㄇㄚˊ", pinyin: "má", french: "chanvre", how: "Elle monte, comme dans un « hein ? » surpris." },
  3: { char: "馬", reading: "ㄇㄚˇ", pinyin: "mǎ", french: "cheval", how: "Elle descend dans les graves, puis remonte. Dans une phrase, elle reste souvent en bas." },
  4: { char: "罵", reading: "ㄇㄚˋ", pinyin: "mà", french: "gronder", how: "Elle tombe d’un coup, comme dans un « non » sec." },
  0: { char: "嗎", reading: "˙ㄇㄚ", pinyin: "ma", french: "question", how: "Court et léger, il prend sa hauteur du ton d’avant. C’est celui de 嗎, 的 et 了." },
};

/** The five tones side by side on one staff: press a melody to hear it. */
export default function ToneScore() {
  const lang = useContentLang();
  // The stroke that draws itself, and how many times: a second press starts it again.
  const [heard, setHeard] = useState({ tone: -1, times: 0 });

  return (
    <>
      <ul className="grid grid-cols-5 border-l border-rule [container-type:inline-size]">
        {TONES.map((tone) => {
          const { char, reading, pinyin, french } = EXAMPLES[tone];
          const fresh = heard.tone === tone;
          const staff = { tones: [tone], lines: true, fresh };
          return (
            <li
              key={tone}
              className="relative border-r border-b border-rule"
              onClickCapture={() => setHeard(({ times }) => ({ tone, times: times + 1 }))}
            >
              {/* The whole column is the button: what it holds is laid over it. */}
              <AudioButton
                text={char}
                className="absolute inset-0 size-auto items-end justify-end rounded-none pr-1 pb-6 after:inset-0 md:pr-2.5 md:pb-2"
              />
              <div className="pointer-events-none relative">
                <ToneStaff key={`narrow-${fresh && heard.times}`} {...staff} across={2} className="md:hidden" />
                <ToneStaff key={`wide-${fresh && heard.times}`} {...staff} className="max-md:hidden" />
                {tone === 0 && (
                  <p aria-hidden="true" className="absolute inset-y-0 right-1.5 flex flex-col items-end justify-between py-[4%] text-xs leading-none text-soft">
                    <span>aigu</span>
                    <span>grave</span>
                  </p>
                )}
              </div>
              <div className="pointer-events-none relative md:flex">
                <span
                  className="squares shrink-0 max-md:border-r-0 [--cell:calc(20cqw-1px)] md:[--cell:10cqw]"
                  lang={lang}
                >
                  <span className="square-read">
                    {char}
                    <SideReading reading={reading} className="text-[0.27em] text-soft" />
                  </span>
                </span>
                <p className="p-1.5 leading-tight md:p-3">
                  <span className="sr-only">{toneName(tone)}, </span>
                  <span className="block font-semibold md:text-xl">{pinyin}</span>
                  <span className="text-xs md:text-base">{french}</span>
                </p>
              </div>
            </li>
          );
        })}
      </ul>
      <dl className="md:mt-4 md:grid md:grid-cols-5">
        {TONES.map((tone) => (
          <div key={tone} className="max-md:grid max-md:grid-cols-[5.5rem_1fr] max-md:border-b max-md:border-rule max-md:py-3 md:pr-6">
            <dt className={cn("font-bold first-letter:uppercase md:text-lg", TONE_TEXT[tone])}>{toneName(tone)}</dt>
            <dd className="max-md:text-sm">
              <Mixed>{EXAMPLES[tone].how}</Mixed>
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}
