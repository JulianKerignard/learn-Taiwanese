import { cn } from "@/lib/cn";
import { LANGUAGES, type LanguageSegment } from "@/lib/language";
import { unsettled } from "@/lib/mistakes";
import Attendance from "./Attendance";
import Corrections from "./Corrections";
import FirstStamp from "./FirstStamp";
import LastWeek from "./LastWeek";
import type { Learner } from "./learner";
import { useMissed } from "./mistakes";
import Seals from "./Seals";
import Words from "./Words";
import Subjects, { subjectsOf, type Course } from "./Subjects";

const COLUMN = "max-md:contents md:flex md:min-w-0 md:flex-col md:gap-14";

/**
 * The report: how regular the work is on the left, the work itself on the
 * right. A phone takes from both in turn, what to go over again second. A
 * section with nothing to say is left out.
 */
export default function Bulletin({
  lang,
  course,
  learner,
  onRedo,
  className,
}: {
  lang: LanguageSegment;
  course: Course;
  learner: Learner;
  onRedo: () => void;
  className?: string;
}) {
  const language = LANGUAGES[lang];
  const { progress, gamification, days } = learner;
  const missed = useMissed(lang, learner);
  const subjects = subjectsOf(lang, course, learner);
  const toRedo = !missed || missed.length > 0;
  const attendance = <Attendance days={days} progress={progress} language={language} />;

  if (!toRedo && subjects.length === 0) {
    return (
      <div className={cn("space-y-14", className)}>
        {attendance}
        <FirstStamp lang={lang} unitId={learner.path.currentUnit} />
      </div>
    );
  }
  return (
    <div className={cn("grid gap-x-16 gap-y-12 md:grid-cols-2 lg:grid-cols-[28rem_1fr]", className)}>
      <div className={COLUMN}>
        {attendance}
        <LastWeek
          history={gamification.xpHistory}
          studyTime={learner.studyTime}
          passed={Object.values(learner.path.completedOn ?? {})}
          className="max-md:order-2"
        />
        <Seals gamification={gamification} streak={progress.currentStreak} contentLang={language.contentLang} className="max-md:order-4" />
      </div>
      <div className={COLUMN}>
        {toRedo && (
          <Corrections lang={lang} missed={missed} expected={unsettled(learner.mistakes).length} onRedo={onRedo} className="max-md:order-1" />
        )}
        <Words lang={lang} cards={learner.cards} className="max-md:order-2" />
        <Subjects lang={lang} subjects={subjects} points={gamification.totalXP} className="max-md:order-3" />
      </div>
    </div>
  );
}
