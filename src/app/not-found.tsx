import type { Metadata } from "next";
import Link from "next/link";
import { LANGUAGES, LANGUAGE_SEGMENTS, langHref, type LanguageCode } from "@/lib/language";
import jaIcon from "./[lang]/icons/ja.svg";
import zhIcon from "./[lang]/icons/zh.svg";

export const metadata: Metadata = { title: "Page introuvable" };

/** Drawn: this page belongs to no edition, and loads the handwriting of neither. */
const GLYPHS: Record<LanguageCode, string> = { ja: jaIcon.src, zh: zhIcon.src };

/** An address outside both editions: neither can be assumed, so both are offered, as two exercise books. */
export default function NotFound() {
  return (
    <main className="page grid min-h-dvh content-center gap-x-16 gap-y-10 md:grid-cols-2 md:items-end">
      <div>
        <h1 className="text-3xl md:text-4xl">Page introuvable</h1>
        <p className="mt-3 max-w-[40ch] text-soft">
          Le lien est peut-être incomplet, ou la page a changé d’adresse. Reprends dans l’un des deux cahiers.
        </p>
      </div>
      <ul className="grid grid-cols-2 gap-4 md:gap-6">
        {LANGUAGE_SEGMENTS.map((segment) => {
          const { code, name } = LANGUAGES[segment];
          return (
            <li key={segment}>
              <Link
                href={langHref(segment)}
                data-edition={code}
                className="sheet flex h-full flex-col rounded-md transition-[filter] [--cols:1] [--page:100cqw] hover:brightness-75"
              >
                <span aria-hidden="true" className="squares squares-sheet border-r-0">
                  {/* The icon's own background sinks into the cover: the square shows through. */}
                  <span>
                    <span className="size-[84%] bg-cover mix-blend-lighten" style={{ backgroundImage: `url(${GLYPHS[code]})` }} />
                  </span>
                </span>
                <span className="p-4 text-lg leading-tight font-bold md:px-6 md:py-5 md:text-2xl">{name}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
