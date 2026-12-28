"use client";

import type { ReactNode } from "react";
import Mixed from "@/components/Mixed";
import { Stamp } from "@/components/RedPen";
import { EDGE_TO_EDGE, SignGrid, SignSquare } from "@/components/signs/Ink";
import Pick from "@/components/signs/Pick";
import SignCopy from "@/components/signs/SignCopy";
import SignQuiz from "@/components/signs/SignQuiz";
import WordReader from "@/components/signs/WordReader";
import { cn } from "@/lib/cn";
import { count, duration, longDay, shortWeekday } from "@/lib/french";
import { dailyStreak, dayKey, dueKana, type DailyPlan } from "@/lib/kana";
import { LANGUAGES, type LanguageConfig, type LanguageSegment } from "@/lib/language";
import { useHashView } from "@/lib/use-hash-view";
import { shiftedDayKey } from "@/lib/utils";
import type { Kana, KanaDaily, KanaProgress } from "@/types/kana";
import { entryOf, signsOf, type KanaCourse } from "./kana-ui";
import KanaDiscover from "./KanaDiscover";
import { BONUS_QUESTIONS, isOver, sessionResults, useDailySession, type Session, type Step } from "./useDailySession";

/** The session's name in the URL: Back pauses it, and stays on the page. */
export const SESSION_VIEW = "seance";

const DAY_MS = 24 * 60 * 60 * 1000;

/** What today holds, on the front page of the course; the session itself takes the page over. */
export default function DailySession({
  lang,
  course,
  progress,
  ready,
  active,
  onAnswer,
}: {
  lang: LanguageSegment;
  course: KanaCourse;
  progress: KanaProgress;
  ready: boolean;
  /** False while another tab of the page is shown: the session waits, clock stopped. */
  active: boolean;
  onAnswer: (id: string, correct: boolean) => void;
}) {
  const [view, open] = useHashView();
  const onStage = active && view === SESSION_VIEW;
  const daily = useDailySession({ course, progress, onStage, onAnswer });
  const { session, elapsed, now } = daily;

  function start(bonus: boolean) {
    daily.start(bonus);
    open(SESSION_VIEW);
  }

  if (!onStage || !session) {
    return (
      <Overview
        lang={lang}
        course={course}
        progress={progress}
        ready={ready}
        today={daily}
        onStart={start}
        onResume={() => open(SESSION_VIEW)}
      />
    );
  }

  const exit = () => open(null);
  if (isOver(session)) {
    const { kana } = course;
    const results = sessionResults(session);
    const asked = new Set(results.map(({ id }) => id));
    const streak = dailyStreak(daily.daily, now);
    const { marks, contentLang } = LANGUAGES[lang];
    return (
      <SignCopy
        lang={lang}
        title={session.bonus ? `${BONUS_QUESTIONS} questions de plus` : "Séance du jour faite"}
        head="kana"
        results={results}
        signs={kana.filter(({ id }) => asked.has(id)).map(entryOf)}
        progress={progress}
        note={
          <div className="flex items-center gap-5">
            {!session.bonus && <Stamp char={marks.stamp} lang={contentLang} size="4.5rem" fresh className="shrink-0" />}
            <p>
              {!session.bonus && streak > 0 && (
                <strong className="block text-lg">{count(streak, "jour")} d’affilée</strong>
              )}
              {afterwards(elapsed, kana, progress, now)}
            </p>
          </div>
        }
        actions={
          <>
            <button type="button" onClick={exit} className="btn-primary">
              Terminer
            </button>
            <button type="button" onClick={() => start(true)} className="link tap-target">
              Encore {BONUS_QUESTIONS} questions
            </button>
          </>
        }
      />
    );
  }

  const step = session.steps[session.at];
  const title = session.bonus ? `${BONUS_QUESTIONS} questions de plus` : "Séance du jour";
  const above = !session.bonus && <Where session={session} elapsed={elapsed} goal={daily.daily.minutes} />;
  const last = session.at + 1 === session.steps.length;
  switch (step.kind) {
    case "discover":
      return (
        <KanaDiscover
          key={session.at}
          title={title}
          above={above}
          lesson={step.lesson}
          kana={course.kana}
          index={step.index}
          onIndex={daily.showSign}
          onDone={daily.next}
          onExit={exit}
        />
      );
    case "read":
      return (
        <WordReader key={session.at} title={title} above={above} words={step.words} last="Finir la séance" onDone={daily.next} onExit={exit} />
      );
    default:
      return (
        <SignQuiz
          key={session.at}
          title={title}
          above={above}
          quiz={step.quiz}
          last={last ? "Finir la séance" : "Passer à la suite"}
          onMark={daily.mark}
          onDone={daily.next}
          onExit={exit}
        />
      );
  }
}

const minutes = (seconds: number) => Math.max(1, Math.round(seconds / 60));

/** What is said of a session once it is done. */
function afterwards(seconds: number, kana: Kana[], progress: KanaProgress, now: number): string {
  const due = dueKana(kana, progress, now + DAY_MS).length;
  const tomorrow =
    due > 0 ? `Demain, ${count(due, "signe")} à revoir.`
    : kana.some(({ id }) => !progress[id]) ? "Demain, la suite des signes."
    : "Rien à revoir demain.";
  return `${duration(minutes(seconds))} de travail. ${tomorrow}`;
}

// ── During the session ────────────────────────────────────────────────

const PARTS: Record<Step["kind"], string> = {
  review: "à revoir",
  discover: "signes nouveaux",
  learn: "signes nouveaux",
  practice: "tous tes signes",
  read: "de vrais mots",
};

/** Where the learner stands: the part of the session, and the time spent. */
function Where({ session, elapsed, goal }: { session: Session; elapsed: number; goal: number }) {
  const parts = [...new Set(session.steps.map((step) => PARTS[step.kind]))];
  const step = session.steps[session.at];
  const part = PARTS[step.kind];
  return (
    <p className="mb-6 flex justify-between gap-6 border-b border-rule pb-3 text-sm text-soft md:mb-9">
      <span>
        Partie {parts.indexOf(part) + 1} sur {parts.length} : <strong className="text-ink">{part}</strong>
        {"lesson" in step && (
          <>
            , <Mixed>{step.lesson.title}</Mixed>
          </>
        )}
      </span>
      <span className="shrink-0 tabular-nums">
        {Math.floor(elapsed / 60)} min sur {goal}
      </span>
    </p>
  );
}

// ── Before and after ──────────────────────────────────────────────────

function Overview({
  lang,
  course,
  progress,
  ready,
  today: { daily, now, plan: planned, session, setGoal },
  onStart,
  onResume,
}: {
  lang: LanguageSegment;
  course: KanaCourse;
  progress: KanaProgress;
  ready: boolean;
  today: ReturnType<typeof useDailySession>;
  onStart: (bonus: boolean) => void;
  onResume: () => void;
}) {
  const { kana } = course;
  const paused = session !== null && !isOver(session);
  const today = now > 0 ? daily.days[dayKey(now)] : undefined;
  const done = !paused && today?.done === true;
  const plan = paused ? session.plan : planned;
  const fresh = signsOf(kana, plan.newLessons.flatMap((lesson) => lesson.kana));
  const streak = now > 0 ? dailyStreak(daily, now) : 0;

  let title = programme(fresh.length, plan);
  let text: ReactNode = <Programme plan={plan} answers={today?.answers ?? 0} first={Object.keys(progress).length === 0} />;
  if (paused) {
    title = "Séance en pause";
    text = "Tes réponses sont gardées. La séance reprend où tu l’as laissée.";
  } else if (done) {
    title = "Séance du jour faite";
    text = afterwards(today?.seconds ?? 0, kana, progress, now);
  }
  const worked = kana.filter(({ id }) => progress[id] && dayKey(progress[id].lastSeen) === dayKey(now));
  const blocks = (done ? [{ label: "Travaillés aujourd’hui", signs: worked }] : [
    { label: "Nouveaux", signs: fresh },
    { label: "À revoir", signs: plan.review },
  ]).filter(({ signs }) => signs.length > 0);

  return (
    // The prerender holds a first visit: see .until-ready.
    <div className={cn("page pt-8 md:pt-12", !ready && "until-ready")}>
      {/* Two halves of five squares each, under those of the head. */}
      <section className="grid items-start gap-y-9 md:grid-cols-2">
        <div className={cn(blocks.length > 0 && "md:order-last md:pl-14")}>
          <h2 className="text-2xl md:text-4xl">{title}</h2>
          <p className="mt-3 max-w-[48ch] text-pretty md:mt-5">{text}</p>
          <button
            type="button"
            onClick={paused ? onResume : () => onStart(done)}
            className={cn("mt-6 max-md:w-full md:mt-8", done ? "btn-secondary" : "btn-primary")}
          >
            {paused ? "Reprendre la séance" : done ? `Encore ${BONUS_QUESTIONS} questions` : "Commencer la séance"}
          </button>
        </div>
        {blocks.length > 0 && (
          <div className="grid gap-6">
            {blocks.map((block) => (
              <Signs key={block.label} {...block} progress={progress} />
            ))}
          </div>
        )}
      </section>

      <section className="mt-14 grid gap-y-10 md:mt-20 md:grid-cols-2">
        <div className="@container">
          <h2 className="text-xl md:text-2xl">
            {streak > 0 ? `${count(streak, "jour")} d’affilée` : "Un tampon par séance finie"}
          </h2>
          <Week daily={daily} now={now} language={LANGUAGES[lang]} />
        </div>
        {!paused && (
          <div className="md:pl-14">
            <h2 className="text-xl md:text-2xl">Ton temps par jour</h2>
            <div className="mt-4">
              <Pick
                legend="Durée d’une séance"
                hideLegend
                className="grid-cols-2"
                options={[
                  { id: 15, label: "15 minutes", note: "2 leçons au plus" },
                  { id: 30, label: "30 minutes", note: "3 leçons au plus" },
                ]}
                value={daily.minutes}
                onChange={setGoal}
              />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function programme(fresh: number, { review, practice }: DailyPlan): string {
  if (fresh > 0) return `${count(fresh, "signe nouveau", "signes nouveaux")}${review.length > 0 ? `, ${review.length} à revoir` : ""}`;
  if (review.length > 0) return `${count(review.length, "signe")} à revoir`;
  return `${count(practice, "question")} pour garder tes signes`;
}

/** The session in a few sentences: how long, in what order, and what is left out. */
function Programme({ plan, answers, first }: { plan: DailyPlan; answers: number; first: boolean }) {
  const { review, newLessons, practice, deferred, noNewReason, estimateSeconds } = plan;
  const parts = [
    review.length > 0 && "les signes à revoir",
    newLessons.length > 0 && (review.length > 0 ? "les nouveaux" : "les signes nouveaux, un par un"),
    practice > 0 && `${count(practice, "question")} sur tout ce que tu as vu`,
  ].filter(Boolean);
  return (
    <>
      {answers > 0 && `Tu as déjà donné ${count(answers, "réponse")} aujourd’hui, voici la suite. `}
      Environ {count(minutes(estimateSeconds), "minute")} : {parts.join(", ")}, puis {first ? "tes premiers mots" : "quelques mots"} à lire.
      {deferred > 0 && ` ${count(deferred, "autre signe à revoir attendra", "autres signes à revoir attendront")} demain.`}
      {noNewReason === "backlog" && " Trop de signes à revoir pour en apprendre de nouveaux aujourd’hui."}
      {noNewReason === "finished" && " Tu as vu tous les kana : les séances servent maintenant à les garder."}
    </>
  );
}

/** Up to ten signs in the squares of the page, more in squares half their size. */
function Signs({ label, signs, progress }: { label: string; signs: Kana[]; progress: KanaProgress }) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold">{label}</h3>
      <SignGrid className={cn(EDGE_TO_EDGE, signs.length > 10 ? "[--n:6] md:[--n:10]" : "[--n:5]")}>
        {signs.map((k) => (
          <SignSquare key={k.id} text={k.char} mastery={progress[k.id]} />
        ))}
      </SignGrid>
    </div>
  );
}

/** The last seven days: stamped, only traced when the session was left halfway, or empty. */
function Week({ daily, now, language }: { daily: KanaDaily; now: number; language: LanguageConfig }) {
  return (
    <ol className="mt-4 grid grid-cols-7">
      {Array.from({ length: 7 }, (_, i) => {
        const date = now > 0 ? new Date(now) : null;
        const key = date ? shiftedDayKey(i - 6, date) : "";
        const day = daily.days[key];
        const started = !day?.done && (day?.answers ?? 0) > 0;
        return (
          <li key={i}>
            <span aria-hidden="true" className={cn("block pb-1.5 text-center text-xs", i === 6 ? "font-bold" : "text-soft")}>
              {key ? shortWeekday(key) : "\u00a0"}
            </span>
            <span
              className={cn(
                "grid aspect-square place-items-center border-y border-r border-rule",
                i === 0 && "border-l",
                i === 6 && "outline-2 -outline-offset-2 outline-spot"
              )}
            >
              {/* Tilted by the date, so that a stamp never moves. */}
              {day?.done && (
                <Stamp char={language.marks.stamp} lang={language.contentLang} tilt={((Number(key.slice(8)) * 7) % 23) - 13} size="min(3.5rem, 11cqw)" />
              )}
              {started && (
                <span lang={language.contentLang} aria-hidden="true" className="chinese text-2xl leading-none text-rule md:text-3xl">
                  {language.marks.stamp}
                </span>
              )}
              {key && (
                <span className="sr-only">
                  {longDay(key)} : {day?.done ? "séance faite" : started ? "séance commencée" : "pas de séance"}
                </span>
              )}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
