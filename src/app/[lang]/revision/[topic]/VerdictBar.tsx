import { Choices } from "@/components/Choices";
import { useContentLang } from "@/components/ContentLanguage";
import Mixed from "@/components/Mixed";
import { Thumb } from "@/components/Question";
import { Cross, Tick } from "@/components/RedPen";
import { cn } from "@/lib/cn";
import { delay } from "@/lib/french";
import { Rating, type Grade, type Schedule } from "@/lib/fsrs";
import type { gradesFor, Verdict } from "@/lib/review";
import type { SM2Card, SM2Grade } from "@/types";

/** `value`: the SM-2 grade the stored history is written in. */
const GRADES: { grade: Grade; value: SM2Grade; label: string }[] = [
  { grade: Rating.Again, value: 0, label: "Oublié" },
  { grade: Rating.Hard, value: 2, label: "Difficile" },
  { grade: Rating.Good, value: 3, label: "Correct" },
  { grade: Rating.Easy, value: 5, label: "Facile" },
];

/** Ref callback: the first thing a revealed answer brings, read out and scrolled into view. */
const focusOnMount = (el: HTMLElement | null) => el?.focus();

/**
 * After an answer: what it was, then the way on. With one grade possible there is
 * nothing to ask. Otherwise the learner says how it went, and each button how
 * long the word will wait.
 */
export default function VerdictBar({
  card,
  verdict,
  schedule,
  offered,
  suggested,
  onGrade,
}: {
  card: SM2Card;
  verdict: Verdict;
  schedule: Schedule;
  onGrade: (value: SM2Grade, outcome: Schedule[Grade]) => void;
} & ReturnType<typeof gradesFor>) {
  const contentLang = useContentLang();
  const buttons = GRADES.filter(({ grade }) => offered.includes(grade));
  const only = buttons.length === 1 ? buttons[0] : null;
  return (
    <Thumb>
      {verdict !== "shown" && (
        <p className={cn("mb-3 flex items-start gap-2.5", verdict === "right" ? "text-ok" : "text-pen")}>
          {verdict === "right" ? <Tick /> : <Cross />}
          <span className="line-clamp-2 min-w-0 text-ink">
            <span lang={contentLang} className="chinese text-lg leading-none">
              {card.front}
            </span>{" "}
            <strong>
              <Mixed>{card.back}</Mixed>
            </strong>
          </span>
        </p>
      )}
      {only ? (
        <button type="button" data-next="" autoFocus onClick={() => onGrade(only.value, schedule[only.grade])} className="btn-primary max-md:w-full">
          Continuer
        </button>
      ) : (
        <>
          <p
            ref={verdict === "shown" ? focusOnMount : undefined}
            tabIndex={-1}
            className="mb-2 scroll-mb-32 text-sm focus-visible:outline-none md:text-base"
          >
            <strong>C’était comment&nbsp;?</strong>{" "}À revoir dans&nbsp;:
          </p>
          <Choices className={cn("gap-2", buttons.length === 2 ? "grid-cols-2" : "grid-cols-4")}>
            {buttons.map(({ grade, value, label }) => {
              const proposed = grade === suggested;
              return (
                <button
                  key={grade}
                  type="button"
                  data-choice=""
                  data-next={proposed ? "" : undefined}
                  autoFocus={proposed}
                  onClick={() => onGrade(value, schedule[grade])}
                  className={cn(
                    "flex min-h-14 cursor-pointer flex-col items-center justify-center rounded-md border-[1.5px] px-1 text-sm leading-tight font-bold transition-colors",
                    proposed ? "border-spot bg-spot text-white hover:bg-spot-ink" : "border-soft/50 hover:border-spot"
                  )}
                >
                  {label}
                  <span className="text-xs font-normal">{delay(schedule[grade].wait)}</span>
                </button>
              );
            })}
          </Choices>
        </>
      )}
    </Thumb>
  );
}
