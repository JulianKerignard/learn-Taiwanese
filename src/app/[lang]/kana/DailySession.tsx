"use client";

import Mixed from "@/components/Mixed";
import { Stamp } from "@/components/RedPen";
import { EDGE_TO_EDGE, SignGrid, SignSquare } from "@/components/signs/Ink";
import Pick from "@/components/signs/Pick";
import { toRedo } from "@/components/signs/quiz";
import SignCopy from "@/components/signs/SignCopy";
import SignQuiz from "@/components/signs/SignQuiz";
import WordReader from "@/components/signs/WordReader";
import { cn } from "@/lib/cn";
import { count, duration, longDay, shortWeekday } from "@/lib/french";
import { dailyStreak, dayKey, dueKana, type DailyPlan } from "@/lib/kana";
import { LANGUAGES, type LanguageConfig, type LanguageSegment } from "@/lib/language";
import type { SignAnswer } from "@/lib/mastery";
import { useHashView } from "@/lib/use-hash-view";
import { shiftedDayKey } from "@/lib/utils";
import type { Kana, KanaDaily, KanaProgress } from "@/types/kana";
import { NOUN, entryOf, oneMore, signsOf, type KanaCourse } from "./kana-ui";
import KanaDiscover from "./KanaDiscover";
import { BONUS_QUESTIONS, isOver, sessionResults, useDailySession, type Session } from "./useDailySession";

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
  onAnswer: (answer: SignAnswer) => void;
}) {
  const [view, open] = useHashView();
  const onStage = active && view === SESSION_VIEW;
  const daily = useDailySession({ course, progress, onStage, onAnswer });
  const { session, now } = daily;

  function start(bonus: boolean, ids?: string[]) {
    daily.start(bonus, ids);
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
    const { bonus, plan, seconds, stamped } = session;
    const fresh = bonus ? 0 : plan.newLessons.flatMap((lesson) => lesson.kana).length;
    const time: [string, string] = ["Temps", duration(minutes(seconds))];
    const leave = { label: "Terminer", onClick: exit };
    const more = { label: `Encore ${BONUS_QUESTIONS} questions`, onClick: () => start(true) };
    return (
      <SignCopy
        lang={lang}
        title={bonus ? "Quiz terminé" : "Séance du jour terminée"}
        head="kana"
        noun={NOUN}
        results={results}
        signs={kana.map(entryOf)}
        progress={progress}
        stamped={stamped}
        note={tomorrow(kana, progress, now, toRedo(results).size)}
        figures={fresh > 0 ? [["Signes nouveaux", String(fresh)], time] : [time]}
        actions={(passed) => (passed ? [leave, more] : [more, leave])}
        onRedo={(ids) => start(true, ids)}
      />
    );
  }

  const step = session.steps[session.at];
  const title = nameOf(session);
  const last = session.at + 1 === session.steps.length;
  switch (step.kind) {
    case "discover":
      return (
        <KanaDiscover
          key={session.at}
          title={title}
          lesson={step.lesson}
          kana={course.kana}
          index={step.index}
          onIndex={daily.show}
          onDone={daily.next}
          onExit={exit}
        />
      );
    case "read":
      return (
        <WordReader
          key={session.at}
          title={title}
          words={step.words}
          index={step.index}
          last="Finir la séance"
          onIndex={daily.show}
          onDone={daily.next}
          onExit={exit}
        />
      );
    default:
      return (
        <SignQuiz
          key={session.at}
          title={title}
          quiz={step.quiz}
          last={last ? "Finir la séance" : "Passer à la suite"}
          ask={(id) => oneMore(id, course, progress, Math.random)}
          onChange={daily.answer}
          onDone={daily.next}
          onExit={exit}
        />
      );
  }
}

/** What the step under way is about. */
function nameOf({ steps, at }: Session): string {
  const step = steps[at];
  switch (step.kind) {
    case "discover":
    case "learn":
      return step.lesson.title;
    case "review":
      return "Signes à revoir";
    case "practice":
      return "Tous tes signes";
    case "redo":
      return "Signes à reprendre";
    case "read":
      return "Mots à lire";
  }
}

/** "La ligne か, question 3 sur 10". */
function placeOf(session: Session): string {
  const step = session.steps[session.at];
  const place =
    step.kind === "discover" ? `signe ${step.index + 1} sur ${step.lesson.kana.length}`
    : step.kind === "read" ? `mot ${step.index + 1} sur ${step.words.length}`
    : `question ${step.quiz.at + 1} sur ${step.quiz.items.length}`;
  return `${nameOf(session)}, ${place}`;
}

const minutes = (seconds: number) => Math.max(1, Math.round(seconds / 60));

/** What comes back, on the page of a session done and on its copy, `missed` being the signs to go over again. */
function tomorrow(kana: Kana[], progress: KanaProgress, now: number, missed = 0): string {
  const due = dueKana(kana, progress, now + DAY_MS).length;
  if (due === 0) return kana.some(({ id }) => !progress[id]) ? "Demain, la suite des signes." : "Rien à revoir demain.";
  const among = missed > 0 && missed < due && `, dont ${missed > 1 ? `les ${missed}` : "celui"} à reprendre`;
  return `Demain, ${count(due, "signe")} à revoir${among || ""}.`;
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
  const paused = session && !isOver(session) ? session : null;
  const today = now > 0 ? daily.days[dayKey(now)] : undefined;
  const done = today?.done === true;
  const plan = paused?.plan ?? planned;
  const fresh = signsOf(kana, plan.newLessons.flatMap((lesson) => lesson.kana));
  const streak = now > 0 ? dailyStreak(daily, now) : 0;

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
          <h2 className="text-2xl md:text-4xl">
            {done ? "Séance du jour terminée" : paused ? "Séance en pause" : programme(fresh.length, plan)}
          </h2>
          <p className="mt-3 max-w-[48ch] text-pretty md:mt-5">
            {done ? (
              `${duration(minutes(today.seconds))} de travail. ${tomorrow(kana, progress, now)}`
            ) : paused ? (
              <Mixed>{`Elle t’attend jusqu’à ce soir, là où tu l’as laissée\u00a0: ${placeOf(paused)}.`}</Mixed>
            ) : (
              <Programme plan={plan} answers={today?.answers ?? 0} first={Object.keys(progress).length === 0} />
            )}
          </p>
          <button
            type="button"
            onClick={paused ? onResume : () => onStart(done)}
            className={cn("mt-6 max-md:w-full md:mt-8", done ? "btn-secondary" : "btn-primary")}
          >
            {paused ? (done ? "Reprendre où tu en étais" : "Reprendre ta séance")
            : done ? `Encore ${BONUS_QUESTIONS} questions`
            : "Commencer la séance"}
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
      {noNewReason === "finished" && " Tu as vu tous les kana\u00a0: les séances servent maintenant à les garder."}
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
