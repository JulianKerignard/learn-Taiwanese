// Every question of the units and of the lessons can be answered.

import { splitListening, stripPunctuation } from "../../src/lib/utils.ts";
import { allUnits, lessons } from "../corpus.mjs";
import { err, warn } from "./report.mjs";

export function checkExercises() {
  checkUnitExercises();
  checkLessonQuizzes();
}

function checkUnitExercises() {
  const exerciseIds = new Map();

  for (const unit of allUnits) {
    for (const exercise of unit.exercises) {
      const label = `${unit.id}/${exercise.id}`;

      const previous = exerciseIds.get(exercise.id);
      if (previous) {
        err("exercise-ids", `id "${exercise.id}" partagé par ${previous} et ${unit.id}`);
      } else {
        exerciseIds.set(exercise.id, unit.id);
      }

      const options = exercise.options ?? [];

      if (exercise.type === "reorder") {
        if (options.length < 2) {
          err("exercises", `${label}: reorder avec ${options.length} tuile(s)`);
        }
        // Solvable only if the tiles spell the answer, as the page compares them.
        const signs = (text) => [...stripPunctuation(text)].sort().join("");
        if (signs(options.join("")) !== signs(exercise.correctAnswer)) {
          err("exercises", `${label}: les tuiles (${options.join("/")}) ne composent pas la réponse (${exercise.correctAnswer})`);
        }
        continue;
      }

      if (options.length === 0) {
        // Without options the learner types the answer: a free recall, wanted in a
        // translation (unit 36) or a blank. One wording is right: the hint says which.
        if (exercise.type === "comprehension" || exercise.type === "listen") {
          err("exercises", `${label}: type "${exercise.type}" sans options — question à choix sans choix`);
        } else if (!exercise.hint?.trim()) {
          err("exercises", `${label}: réponse en saisie libre, sans indice sur la tournure attendue`);
        }
        continue;
      }
      if (!options.includes(exercise.correctAnswer)) {
        err("exercises", `${label}: correctAnswer absent des options`);
      }
      if (new Set(options).size !== options.length) {
        warn("exercises", `${label}: options dupliquées`);
      }
      if (exercise.type === "listen") {
        // The voice reads what splitListening extracts: no French in it.
        if (/\p{Script=Latin}{3}/u.test(splitListening(exercise.question).spoken)) {
          err("exercises", `${label}: la voix lirait du français — « ${exercise.question} »`);
        }
        // "Quel ton entendez-vous ?" next to "mǎi" is not a listening question.
        if (/quel ton/i.test(exercise.question) && /[\u0300-\u030c]/.test((exercise.hint ?? "").normalize("NFD"))) {
          err("exercises", `${label}: l'indice « ${exercise.hint} » donne le ton demandé`);
        }
      }
      if (exercise.optionsHint && exercise.optionsHint.length !== options.length) {
        warn("exercises", `${label}: ${exercise.optionsHint.length} hints pour ${options.length} options`);
      }
    }
  }
}

/** The quiz is a lesson's only graded step. */
function checkLessonQuizzes() {
  const quizIds = new Map();
  for (const lesson of lessons) {
    const quiz = lesson.quiz ?? [];
    if (quiz.length === 0) warn("lessons", `${lesson.id}: aucun quiz`);

    for (const question of quiz) {
      const label = `${lesson.id}/${question.id}`;

      const previous = quizIds.get(question.id);
      if (previous) {
        err("quiz", `id "${question.id}" partagé par ${previous} et ${lesson.id}`);
      } else {
        quizIds.set(question.id, lesson.id);
      }

      if (!question.question?.trim()) err("quiz", `${label}: énoncé vide`);

      const options = question.options ?? [];
      if (options.length < 2) {
        // QuizQuestion renders one button per option — there is no free-text fallback.
        err("quiz", `${label}: ${options.length} option(s) — question à choix sans choix`);
        continue;
      }
      if (!options.includes(question.correctAnswer)) {
        err("quiz", `${label}: correctAnswer "${question.correctAnswer}" absent des options`);
      }
      if (new Set(options).size !== options.length) {
        // Two identical buttons, one of them scored wrong.
        err("quiz", `${label}: options dupliquées`);
      }
    }
  }
}
