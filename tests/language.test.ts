import assert from "node:assert/strict";
import { test } from "node:test";
import { LANGUAGES, LANGUAGE_SEGMENTS, currentLanguage, langHref, levelName, levelShortName, nextLevelNumber } from "@/lib/language";
import { families, locate } from "@/lib/sections";
import { openBrowser } from "./browser";

test("the edition comes from the address", () => {
  openBrowser("japon");
  assert.equal(currentLanguage().code, "ja");
  assert.deepEqual(["/", "path", "/path"].map((path) => langHref("japon", path)), ["/japon", "/japon/path", "/japon/path"]);
});

test("HSK counts up, JLPT counts down", () => {
  const { taiwan, japon } = LANGUAGES;
  assert.deepEqual([levelName(taiwan, 1), levelShortName(taiwan, 1), nextLevelNumber(taiwan, 1)], ["HSK 1", "HSK 1", 2]);
  assert.deepEqual([levelName(japon, 5), levelShortName(japon, 5), nextLevelNumber(japon, 5)], ["JLPT N5", "N5", 4]);
});

test("every section finds itself, and its pages with it", () => {
  for (const lang of LANGUAGE_SEGMENTS) {
    for (const family of families(lang)) {
      assert.equal(locate(lang, langHref(lang, family.path)).family, family);
      for (const section of family.sections) {
        assert.equal(locate(lang, `${langHref(lang, section.path)}/une-page`).section, section);
      }
    }
  }
  assert.deepEqual(locate("taiwan", "/taiwan/pathologie"), {});
  assert.equal(locate("taiwan", "/taiwan/kana").section, undefined);
});
