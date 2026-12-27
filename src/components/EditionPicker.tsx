import IntentLink from "@/components/IntentLink";
import { LANGUAGES, LANGUAGE_SEGMENTS, langHref, type LanguageSegment } from "@/lib/language";
import { cn } from "@/lib/cn";

/**
 * The editions by name, on the home page. The two flags of the navbar did not
 * tell anyone that a second language was there to learn.
 */
export default function EditionPicker({ lang, className }: { lang: LanguageSegment; className?: string }) {
  return (
    <nav aria-labelledby="edition-picker" className={cn("mx-auto w-full max-w-md", className)}>
      <p id="edition-picker" className="mb-2 text-sm font-medium text-stone-600">
        Quelle langue veux-tu apprendre ?
      </p>
      <div className="grid grid-cols-2 gap-2">
        {LANGUAGE_SEGMENTS.map((segment) => {
          const edition = LANGUAGES[segment];
          const active = segment === lang;
          return (
            <IntentLink
              key={segment}
              href={langHref(segment)}
              aria-current={active ? "true" : undefined}
              className={cn(
                "flex flex-col items-center gap-0.5 rounded-xl border-2 px-2 py-2.5 transition-colors",
                active ? "border-primary bg-primary/5" : "border-stone-200 bg-white hover:border-primary/50"
              )}
            >
              <span className={cn("text-sm font-bold", active ? "text-primary-dark" : "text-stone-800")}>
                <span aria-hidden="true">{edition.flag}</span> {edition.name}
              </span>
              <span className="text-xs text-stone-500">{active ? "Édition ouverte" : "Ouvrir cette édition"}</span>
            </IntentLink>
          );
        })}
      </div>
    </nav>
  );
}
