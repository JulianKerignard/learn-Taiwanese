import { useContentLang } from "@/components/ContentLanguage";
import Mixed from "@/components/Mixed";
import { Glyph } from "@/components/Squares";
import type { Kana } from "@/types/kana";
import { describeSign, signsOf } from "./kana-ui";

/** How to remember a sign, and the ones it is mistaken for. */
export default function SignNotes({ sign, kana, onSelect }: { sign: Kana; kana: Kana[]; onSelect?: (id: string) => void }) {
  const contentLang = useContentLang();
  const description = describeSign(sign);
  const confusables = signsOf(kana, sign.confusables ?? []);
  return (
    <div className="max-w-[54ch]">
      {description && (
        <p>
          <Mixed>{description}</Mixed>
        </p>
      )}
      {confusables.length > 0 && (
        <div className="mt-5">
          <p className="text-sm font-semibold">À ne pas confondre avec</p>
          <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-3">
            {confusables.map((k) => {
              const body = (
                <>
                  <Glyph char={k.char} lang={contentLang} size="3.25rem" />
                  <span className="sr-only">{k.char}</span>
                  <strong className="group-hover:underline group-hover:underline-offset-4">{k.romaji}</strong>
                </>
              );
              return (
                <li key={k.id}>
                  {onSelect ? (
                    <button type="button" onClick={() => onSelect(k.id)} className="group flex cursor-pointer items-center gap-2.5">
                      {body}
                    </button>
                  ) : (
                    <span className="flex items-center gap-2.5">{body}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
