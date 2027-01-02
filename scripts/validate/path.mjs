// The course path: every unit can be reached, and the light catalogue
// (course/meta.ts), which restates the units for the lists, says the same thing.

import { allUnits, chapters, levels, load } from "../corpus.mjs";
import { err } from "./report.mjs";

export async function checkPath() {
  checkPrerequisites();
  await checkCatalogue();
}

const pathOrder = chapters.flatMap((chapter) => chapter.unitIds);
const declaredIds = new Set(allUnits.map((unit) => unit.id));

function checkPrerequisites() {
  const positionOf = new Map(pathOrder.map((id, index) => [id, index]));

  for (const unit of allUnits) {
    const position = positionOf.get(unit.id);
    if (position === undefined) {
      err("path", `${unit.id} existe mais n'est référencée par aucun chapitre`);
      continue;
    }
    for (const prerequisite of unit.prerequisites) {
      const prerequisitePosition = positionOf.get(prerequisite);
      if (prerequisitePosition === undefined) {
        err("path", `${unit.id} exige ${prerequisite}, qui n'existe pas`);
      } else if (prerequisitePosition > position) {
        err(
          "path",
          `${unit.id} (position ${position}) exige ${prerequisite} (position ${prerequisitePosition}) : unité verrouillée`
        );
      }
    }
  }

  for (const id of pathOrder) {
    if (!declaredIds.has(id)) err("path", `${id} référencé par un chapitre mais aucune unité ne l'exporte`);
  }
  if (new Set(pathOrder).size !== pathOrder.length) {
    err("path", "un id d'unité apparaît dans plusieurs chapitres");
  }
}

/** What a unit adds to its metadata. Every other field has to match. */
const CONTENT_ONLY = new Set(["sections", "dialogue", "keyPoints", "vocabulary", "exercises"]);

async function checkCatalogue() {
  const { allUnitMetas, chapters: metaChapters, levels: metaLevels } = await load("course/meta");
  const metaFieldsOf = (meta, unit) =>
    [...new Set([...Object.keys(meta), ...Object.keys(unit)])].filter((k) => !CONTENT_ONLY.has(k));

  const metaById = new Map(allUnitMetas.map((meta) => [meta.id, meta]));

  if (allUnitMetas.length !== allUnits.length) {
    err(
      "meta",
      `meta.ts décrit ${allUnitMetas.length} unités, le corpus en compte ${allUnits.length}`
    );
  }

  allUnits.forEach((unit, index) => {
    const meta = metaById.get(unit.id);
    if (!meta) {
      err("meta", `${unit.id} absente de meta.ts`);
      return;
    }
    if (allUnitMetas[index]?.id !== unit.id) {
      err("meta", `${unit.id} est au rang ${index} dans le corpus mais pas dans meta.ts`);
    }
    for (const field of metaFieldsOf(meta, unit)) {
      if (JSON.stringify(meta[field]) !== JSON.stringify(unit[field])) {
        err(
          "meta",
          `${unit.id}.${field} : meta.ts dit ${JSON.stringify(meta[field])}, l'unité dit ${JSON.stringify(unit[field])}`
        );
      }
    }
  });

  for (const meta of allUnitMetas) {
    if (!declaredIds.has(meta.id)) {
      err("meta", `${meta.id} décrite par meta.ts mais aucune unité ne l'exporte`);
    }
  }

  // Two units under one title cannot be told apart in the table of contents.
  const unitTitles = new Map();
  for (const { id, title } of allUnits) {
    const key = title.trim().toLowerCase();
    if (unitTitles.has(key)) err("meta", `${id} et ${unitTitles.get(key)} portent le même titre : « ${title} »`);
    else unitTitles.set(key, id);
  }

  if (JSON.stringify(metaChapters) !== JSON.stringify(chapters)) {
    err("meta", "les chapitres de meta.ts divergent de ceux de index.ts");
  }
  if (JSON.stringify(metaLevels) !== JSON.stringify(levels)) {
    err("meta", "les niveaux de meta.ts divergent de ceux de index.ts");
  }
}
