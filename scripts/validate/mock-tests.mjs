// The mock tests give no help: a question without its right answer, or one that
// another question prints in full, falsifies the mark without anyone noticing.

import { load } from "../corpus.mjs";
import { err } from "./report.mjs";

/** A section where the longest option is right more often than not can be passed without reading it. */
function checkLengths(section, exercises) {
  const longest = exercises.filter(
    ({ options = [], correctAnswer }) =>
      options.length > 1 && options.every((option) => option === correctAnswer || [...option].length < [...correctAnswer].length)
  );
  if (longest.length > exercises.length / 2) {
    err("tests", `${section}: la bonne réponse est la plus longue dans ${longest.length} questions sur ${exercises.length}`);
  }
}

export async function checkMockTests() {
  const { mockTests } = await load("tests/index");
  const flat = (text) => text.replace(/[\s「」『』<>]/g, "");
  const words = (text) => text.split(/[\s「」『』<>、。，？！?!]+/);

  for (const test of mockTests) {
    const questions = test.sections.flatMap((section) => section.exercises);
    const label = (one) => `${test.id}, question ${questions.indexOf(one) + 1} (${one.id})`;
    if (questions.length !== test.totalQuestions) {
      err("tests", `${test.id}: ${questions.length} questions, ${test.totalQuestions} annoncées`);
    }
    if (new Set(questions.map((one) => one.id)).size !== questions.length) {
      err("tests", `${test.id}: un id sert à deux questions`);
    }
    for (const { title, exercises } of test.sections) checkLengths(`${test.id}, ${title}`, exercises);
    // What is only heard is not printed.
    const printed = questions.map((one) => [one.type === "listen" ? "" : one.question, ...(one.options ?? [])]);

    for (const one of questions) {
      const { type, question, options = [], correctAnswer } = one;
      if (!options.includes(correctAnswer)) err("tests", `${label(one)}: la bonne réponse n'est pas proposée`);
      if (new Set(options).size !== options.length) err("tests", `${label(one)}: deux réponses identiques`);

      const gaps = flat(question.split("\n— ")[0]).split("___");
      const sharing = questions.filter((other) => other.question === question);
      if (type === "fill-blank" && gaps.length - 1 !== sharing.length) {
        err("tests", `${label(one)}: ${gaps.length - 1} blanc(s) dans le texte pour ${sharing.length} question(s)`);
        continue;
      }

      // The answer, with enough around it to be recognised as such.
      let gives = null;
      if (type === "fill-blank") {
        const at = sharing.indexOf(one);
        const filled = gaps[at].slice(-3) + flat(correctAnswer) + gaps[at + 1].slice(0, 2);
        gives = (texts) => texts.some((text) => flat(text).includes(filled));
      } else if (type === "translate" || type === "reorder") {
        gives = (texts) => texts.some((text) => flat(text).includes(flat(correctAnswer)));
      } else if (/— Comment (se lit|s'écrit) /.test(question)) {
        gives = (texts) => texts.some((text) => words(text).some((word) => word.startsWith(correctAnswer)));
      }
      const from = gives ? printed.findIndex((texts, i) => questions[i] !== one && gives(texts)) : -1;
      if (from >= 0) err("tests", `${label(one)}: la question ${from + 1} imprime sa réponse`);
    }
  }
}
