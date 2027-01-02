import assert from "node:assert/strict";
import { test } from "node:test";
import { pinyinSyllables } from "@/lib/pinyin";
import { splitZhuyin, toZhuyin, zhuyinSyllables } from "@/lib/zhuyin";

test("pinyin to zhuyin", () => {
  for (const [pinyin, zhuyin] of [
    ["nǐhǎo", "ㄋㄧˇ ㄏㄠˇ"],
    // The neutral tone: a dot before the syllable.
    ["māma", "ㄇㄚ ˙ㄇㄚ"],
    ["de", "˙ㄉㄜ"],
    // ü, written or hidden behind j, q, x and y.
    ["nǚér", "ㄋㄩˇ ㄦˊ"],
    ["lǜ qù yuè jūn lù", "ㄌㄩˋ ㄑㄩˋ ㄩㄝˋ ㄐㄩㄣ ㄌㄨˋ"],
    // Shortened finals, and syllables without a consonant.
    ["jiǔ guì zhōng", "ㄐㄧㄡˇ ㄍㄨㄟˋ ㄓㄨㄥ"],
    ["yī wǔ wèi yǒu yòng", "ㄧ ㄨˇ ㄨㄟˋ ㄧㄡˇ ㄩㄥˋ"],
    ["zhī shì sì rì", "ㄓ ㄕˋ ㄙˋ ㄖˋ"],
    // 不 and 一 with the tone they take in the sentence.
    ["bú yào", "ㄅㄨˊ ㄧㄠˋ"],
    ["bù hǎo", "ㄅㄨˋ ㄏㄠˇ"],
    ["yí ge", "ㄧˊ ˙ㄍㄜ"],
    ["yìqǐ", "ㄧˋ ㄑㄧˇ"],
  ]) {
    assert.equal(toZhuyin(pinyin), zhuyin);
  }
});

test("punctuation turns Chinese, and what is not pinyin stays", () => {
  assert.equal(toZhuyin("Wǒ shì Julian, nǐ ne?"), "ㄨㄛˇ ㄕˋ Julian， ㄋㄧˇ ˙ㄋㄜ？");
  assert.equal(toZhuyin("KTV"), "KTV");
});

test("one syllable per character, or nothing", () => {
  assert.deepEqual(pinyinSyllables("媽媽很忙。", "Māma hěn máng."), ["Mā", "ma", "hěn", "máng"]);
  assert.deepEqual(pinyinSyllables("女兒", "nǚ'ér"), ["nǚ", "ér"]);
  assert.deepEqual(zhuyinSyllables("我有WiFi", "wǒ yǒu WiFi"), ["ㄨㄛˇ", "ㄧㄡˇ"]);
  assert.equal(pinyinSyllables("3個", "sān ge"), null);
});

test("a vertical syllable: the dot on top, the other tones aside", () => {
  assert.deepEqual(splitZhuyin("ㄏㄠˇ"), { symbols: "ㄏㄠ", tone: "ˇ" });
  assert.deepEqual(splitZhuyin("˙ㄇㄚ"), { symbols: "˙ㄇㄚ", tone: "" });
});
