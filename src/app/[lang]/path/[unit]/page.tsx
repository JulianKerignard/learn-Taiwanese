import type { Metadata } from "next";
import { notFound } from "next/navigation";
import UnitContent, { type UnitRef } from "./UnitContent";
import { courseData } from "@/data/server";
import { courseMeta, getLevelForUnit, getLevelUnitMetas, getUnitMetaById, unitPosition } from "@/data/meta";
import { askExercise } from "@/lib/exercises";
import { LANGUAGE_SEGMENTS, getLanguage, type LanguageCode } from "@/lib/language";
import type { CourseUnitMeta } from "@/types/course";

export function generateStaticParams() {
  return LANGUAGE_SEGMENTS.flatMap((segment) => {
    const language = getLanguage(segment)!;
    return courseMeta(language.code).allUnitMetas.map((u) => ({
      lang: segment,
      unit: u.id,
    }));
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; unit: string }>;
}): Promise<Metadata> {
  const { lang, unit: unitId } = await params;
  const language = getLanguage(lang);
  const unit = language && getUnitMetaById(language.code, unitId);
  if (!unit) notFound();
  return { title: `Unité ${unitPosition(language.code, unitId)} : ${unit.title}`, description: unit.description };
}

const refTo = (code: LanguageCode, unit?: CourseUnitMeta): UnitRef | undefined =>
  unit && { id: unit.id, position: unitPosition(code, unit.id) };

export default async function UnitPage({
  params,
}: {
  params: Promise<{ lang: string; unit: string }>;
}) {
  const { lang, unit: unitId } = await params;
  const language = getLanguage(lang);
  if (!language) notFound();

  // Resolved on the server, not in a client effect: the unit is known at build
  // time, so its lesson belongs in the prerendered HTML. What the page says of
  // other units travels with it as props: were UnitContent to reach for the
  // catalogue itself, 20 KB of it would land in the client bundle.
  const { code } = language;
  const unit = (await courseData(code)).getUnitById(unitId);
  if (!unit) notFound();
  const { exercises, ...lesson } = unit;
  const level = getLevelForUnit(code, unit);
  const siblings = level ? getLevelUnitMetas(code, level) : [];
  const at = siblings.findIndex((sibling) => sibling.id === unitId);

  return (
    <UnitContent
      key={unitId}
      lang={language.segment}
      unit={lesson}
      questions={exercises.map(askExercise)}
      position={unitPosition(code, unitId)}
      chapters={courseMeta(code).chapters}
      level={level}
      next={refTo(code, siblings[at + 1])}
      prerequisite={refTo(code, unit.prerequisites[0] ? getUnitMetaById(code, unit.prerequisites[0]) : undefined)}
    />
  );
}
