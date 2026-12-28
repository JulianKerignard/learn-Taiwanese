"use client";

import { useContentLang } from "./ContentLanguage";

/** Kana, zhuyin, hanzi and kanji, with the punctuation that goes between them. */
const NATIVE = /([\u3005-\u3007\u3040-\u30ff\u3105-\u312f\u3400-\u4dbf\u4e00-\u9fff](?:[\u3001-\u3003\u3005-\u3015\u301c\u3040-\u30ff\u3105-\u312f\u3400-\u4dbf\u4e00-\u9fff\uff01-\uff0f\uff1a-\uff20～]*[\u3005-\u3007\u3040-\u30ff\u3105-\u312f\u3400-\u4dbf\u4e00-\u9fff])?)/;

/** French puts a space before « : ; ? ! » and inside « »: it must not become a line break. */
const tight = (text: string) => text.replace(/ (?=[:;?!»])/g, "\u00a0").replace(/« /g, "«\u00a0");

/**
 * French text with words of the language in it ("La forme en て"): each is set
 * in the edition's hand and tagged with its language. A word breaks across two
 * lines only when it is longer than the line.
 */
export default function Mixed({ children }: { children: string }) {
  const contentLang = useContentLang();
  return tight(children).split(NATIVE).map((part, i) =>
    i % 2 ? (
      <span key={i} className="chinese break-keep wrap-anywhere" lang={contentLang}>
        {part}
      </span>
    ) : (
      part
    )
  );
}
