"use client";

import { Fragment } from "react";
import { useContentLang } from "@/components/ContentLanguage";

/** Read as one: "三百塊", "星期六", "９：００〜２０：００". */
const WHOLE =
  /([０-９：]+〜[０-９：]+|星期[一二三四五六日天]|[一二兩三四五六七八九十百千萬零\d]+(?:分鐘|公尺|個月|點半|\p{sc=Han})?)/u;

/** Nothing in a Chinese sentence tells a line where to break. */
const segmenter = "Segmenter" in Intl ? new Intl.Segmenter("zh-Hant", { granularity: "word" }) : null;

/**
 * A text of the language, never cut inside a word at the end of a line.
 * Beginners' Japanese has spaces for that; Chinese is split into its words.
 */
export default function Words({ children }: { children: string }) {
  const chinese = useContentLang().startsWith("zh");
  if (!chinese && !WHOLE.test(children)) return children;
  return children.split(WHOLE).map((part, i) => (
    <Fragment key={i}>
      {i % 2 ? (
        <span className="whitespace-nowrap">{part}</span>
      ) : chinese && segmenter ? (
        [...segmenter.segment(part)].map(({ segment, isWordLike }, j) =>
          isWordLike && segment.length > 1 ? (
            <span key={j} className="whitespace-nowrap">
              {segment}
            </span>
          ) : (
            segment
          )
        )
      ) : (
        part
      )}
    </Fragment>
  ));
}

/** Goes with it on the element around: a Japanese line breaks at its spaces only. */
export const breaks = (text: string) => text.includes(" ") && "wrap-break-word [word-break:keep-all]";
