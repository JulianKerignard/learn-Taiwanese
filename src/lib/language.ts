// Every value that differs between the two editions lives here, keyed by the
// first URL segment. Nothing else in the app may hardcode a language.
//
// The segments are "taiwan" and "japon" rather than "zh"/"ja" so the Mandarin
// edition's public URLs survive the merge unchanged: /taiwan/path/unit-01 used to
// come from basePath and now comes from this segment, and resolves identically.

export const LANGUAGE_SEGMENTS = ["taiwan", "japon"] as const;

export type LanguageSegment = (typeof LANGUAGE_SEGMENTS)[number];

/** Directory name under src/data and public/audio. */
export type LanguageCode = "zh" | "ja";

/**
 * A word printed in the practice squares of a heading: its characters, and the
 * reading of each one (furigana or zhuyin, empty for a kana).
 */
export interface Sign {
  text: string;
  readings: string[];
}

/** A phrase of the interface in the language, with what a learner needs to read it. */
export interface Phrase {
  term: string;
  reading: string;
  romanization: string;
  french: string;
}

/** Everything the navigation can name. One word of the language stands for each. */
export type SignKey =
  | "path"
  | "lessons"
  | "kana"
  | "kanji"
  | "phonology"
  | "revision"
  | "reading"
  | "games"
  | "tests"
  | "funfacts"
  | "dictionary"
  | "progress";

/** The entries of the main navigation, each shown with one character in place of an icon. */
export type FamilyKey = "home" | "learn" | "review" | "practice" | "dictionary" | "progress";

export interface LanguageConfig {
  segment: LanguageSegment;
  code: LanguageCode;

  /** Shown in the page title. */
  name: string;
  /** On the tab that switches editions, beside `glyph`. */
  shortName: string;
  /** The language written in itself. */
  nameNative: string;
  /** The character that stands for the edition. */
  glyph: string;

  /** The word for each section, printed in its heading. */
  signs: Record<SignKey, Sign>;
  /** The character for each entry of the navigation. */
  navGlyphs: Record<FamilyKey, string>;
  /** What a teacher of the country stamps or writes on a page of homework. */
  marks: {
    /** The seal of a day's work: 済 (done), 閱 (read by the teacher). */
    stamp: string;
    /** The mark of a faultless copy, drawn as a flower in Japan, written 甲上 in Taiwan. */
    top: "hanamaru" | "甲上";
    topMeaning: string;
  };

  /** What the home page says once the day's work is done. */
  farewell: Phrase;

  /** Squares the country's schools leave blank on manuscript paper, before a title and before a paragraph. */
  manuscript: { title: number; paragraph: number };

  /** `lang` attribute for content in this language. The UI stays French. */
  contentLang: string;

  /** Prefix for every localStorage key and every synced server key. */
  storagePrefix: string;

  tts: {
    voice: string;
    altVoice: string;
    speechLang: string;
    /** Tried in order when falling back to the Web Speech API. */
    voicePrefixes: string[];
  };

  /** Proficiency scale. JLPT counts down with difficulty, HSK counts up. */
  levels: {
    code: string;
    /** True when a higher number means a harder level (HSK), false for JLPT. */
    ascending: boolean;
    /** What the scale is, for someone who has never heard of it. */
    about: string;
  };

  /** Route segment and label of the phonology page, which differs in kind. */
  phonology: {
    slug: string;
    label: string;
  };

  /**
   * Route segment and label of the reading course for the edition's script,
   * or null when the edition has none. Japanese learners must read kana before
   * the course path can ask them to read anything.
   */
  readingCourse: {
    slug: string;
    label: string;
    /** Why it comes first, for someone who opens the site for the first time. */
    why: string;
  } | null;

  /**
   * Route segment and label of the kanji course, or null. Follows the reading
   * course: kanji are taught once the kana can be read.
   */
  kanjiCourse: {
    slug: string;
    label: string;
  } | null;

  /** Domain nouns used in UI copy. */
  copy: {
    term: string;
    terms: string;
    readingPrimary: string;
    readingSecondary: string;
  };

  tagline: string;
}

export const LANGUAGES: Record<LanguageSegment, LanguageConfig> = {
  taiwan: {
    segment: "taiwan",
    code: "zh",
    name: "Mandarin taïwanais",
    shortName: "Mandarin",
    nameNative: "中文",
    glyph: "中",
    signs: {
      path: { text: "學習", readings: ["ㄒㄩㄝˊ", "ㄒㄧˊ"] },
      lessons: { text: "生活", readings: ["ㄕㄥ", "ㄏㄨㄛˊ"] },
      kana: { text: "注音", readings: ["ㄓㄨˋ", "ㄧㄣ"] },
      kanji: { text: "漢字", readings: ["ㄏㄢˋ", "ㄗˋ"] },
      phonology: { text: "聲調", readings: ["ㄕㄥ", "ㄉㄧㄠˋ"] },
      revision: { text: "複習", readings: ["ㄈㄨˋ", "ㄒㄧˊ"] },
      reading: { text: "閱讀", readings: ["ㄩㄝˋ", "ㄉㄨˊ"] },
      games: { text: "遊戲", readings: ["ㄧㄡˊ", "ㄒㄧˋ"] },
      tests: { text: "考試", readings: ["ㄎㄠˇ", "ㄕˋ"] },
      funfacts: { text: "趣聞", readings: ["ㄑㄩˋ", "ㄨㄣˊ"] },
      dictionary: { text: "字典", readings: ["ㄗˋ", "ㄉㄧㄢˇ"] },
      progress: { text: "成績", readings: ["ㄔㄥˊ", "ㄐㄧ"] },
    },
    navGlyphs: { home: "家", learn: "學", review: "複", practice: "練", dictionary: "典", progress: "績" },
    marks: {
      stamp: "閱",
      top: "甲上",
      topMeaning: "la meilleure note des instituteurs taïwanais",
    },
    farewell: { term: "明天見", reading: "ㄇㄧㄥˊ ㄊㄧㄢ ㄐㄧㄢˋ", romanization: "míngtiān jiàn", french: "À demain" },
    manuscript: { title: 4, paragraph: 2 },
    contentLang: "zh-Hant-TW",
    storagePrefix: "taiwan",
    tts: {
      voice: "zh-TW-HsiaoChenNeural",
      altVoice: "zh-TW-YunJheNeural",
      speechLang: "zh-TW",
      voicePrefixes: ["zh-TW", "zh-Hant", "zh"],
    },
    levels: {
      code: "HSK",
      ascending: true,
      about: "Les niveaux suivent le HSK, l’examen officiel de mandarin\u00a0: 1 est le plus simple. Taïwan a aussi le sien, le TOCFL.",
    },
    // The slug is the route, not the label: /taiwan/tones is the URL the
    // Mandarin edition already had, and the merge must not move it.
    phonology: { slug: "tones", label: "Tons" },
    readingCourse: null,
    kanjiCourse: null,
    copy: {
      term: "caractère",
      terms: "caractères",
      readingPrimary: "pinyin",
      readingSecondary: "zhuyin",
    },
    tagline: "Apprendre le mandarin pour vivre à Taïwan",
  },
  japon: {
    segment: "japon",
    code: "ja",
    name: "Japonais",
    shortName: "Japonais",
    nameNative: "日本語",
    glyph: "日",
    signs: {
      path: { text: "学習", readings: ["がく", "しゅう"] },
      lessons: { text: "生活", readings: ["せい", "かつ"] },
      kana: { text: "かな", readings: ["", ""] },
      kanji: { text: "漢字", readings: ["かん", "じ"] },
      phonology: { text: "高低", readings: ["こう", "てい"] },
      revision: { text: "復習", readings: ["ふく", "しゅう"] },
      reading: { text: "読書", readings: ["どく", "しょ"] },
      games: { text: "遊び", readings: ["あそ", ""] },
      tests: { text: "試験", readings: ["し", "けん"] },
      funfacts: { text: "雑学", readings: ["ざつ", "がく"] },
      dictionary: { text: "辞書", readings: ["じ", "しょ"] },
      progress: { text: "成績", readings: ["せい", "せき"] },
    },
    navGlyphs: { home: "家", learn: "学", review: "復", practice: "練", dictionary: "辞", progress: "績" },
    marks: {
      stamp: "済",
      top: "hanamaru",
      topMeaning: "la fleur que les instituteurs japonais dessinent sur une copie parfaite",
    },
    farewell: { term: "また明日", reading: "またあした", romanization: "mata ashita", french: "À demain" },
    manuscript: { title: 3, paragraph: 1 },
    contentLang: "ja",
    storagePrefix: "japon",
    tts: {
      voice: "ja-JP-NanamiNeural",
      altVoice: "ja-JP-KeitaNeural",
      speechLang: "ja-JP",
      voicePrefixes: ["ja-JP", "ja"],
    },
    levels: {
      code: "JLPT",
      ascending: false,
      about: "Les niveaux suivent le JLPT, l’examen officiel de japonais\u00a0: N5 est le plus simple, N1 le plus avancé.",
    },
    phonology: { slug: "accent", label: "Accent" },
    readingCourse: {
      slug: "kana",
      label: "Kana",
      why: "Le japonais s’écrit d’abord avec 46 signes, les hiragana. Tu en apprends cinq par leçon, avec leur son.",
    },
    kanjiCourse: { slug: "kanji", label: "Kanji" },
    copy: {
      term: "mot",
      terms: "mots",
      readingPrimary: "rōmaji",
      readingSecondary: "kana",
    },
    tagline: "Apprendre le japonais pour vivre au Japon",
  },
};

export const DEFAULT_LANGUAGE: LanguageSegment = "taiwan";

/** Cookie holding the segment of the edition last opened, read by the root page. */
export const EDITION_COOKIE = "edition";

export function isLanguageSegment(value: string | undefined): value is LanguageSegment {
  return value !== undefined && (LANGUAGE_SEGMENTS as readonly string[]).includes(value);
}

export function getLanguage(segment: string | undefined): LanguageConfig | undefined {
  return isLanguageSegment(segment) ? LANGUAGES[segment] : undefined;
}

/**
 * Prefixes a route with its language: langHref("japon", "/path") → "/japon/path".
 * The edition's own root is "/japon", with no trailing slash.
 */
export function langHref(segment: LanguageSegment, path = "/"): string {
  if (path === "" || path === "/") return `/${segment}`;
  return `/${segment}${path.startsWith("/") ? path : `/${path}`}`;
}

/**
 * Language of the page being viewed, read from the first path segment.
 *
 * Client code that needs the language without a prop — audio lookup, speech
 * synthesis — goes through here. Falls back to the default rather than throwing:
 * a missing segment means a route outside the language tree.
 */
export function currentLanguage(): LanguageConfig {
  if (typeof window === "undefined") return LANGUAGES[DEFAULT_LANGUAGE];
  const first = window.location.pathname.split("/").filter(Boolean)[0];
  return getLanguage(first) ?? LANGUAGES[DEFAULT_LANGUAGE];
}

export const currentLanguageCode = (): LanguageCode => currentLanguage().code;

const BY_CODE: Record<LanguageCode, LanguageConfig> = {
  zh: LANGUAGES.taiwan,
  ja: LANGUAGES.japon,
};

export function getLanguageByCode(code: LanguageCode): LanguageConfig {
  return BY_CODE[code];
}

/**
 * Short designation of a proficiency level: "HSK 1" counting up, "JLPT N5"
 * counting down. `levels.ascending` is what tells the two apart — never a sign
 * hardcoded at the call site.
 */
export function levelName(language: LanguageConfig, level: number): string {
  return language.levels.ascending
    ? `${language.levels.code} ${level}`
    : `${language.levels.code} N${level}`;
}

/** "HSK 1", "N5": where the page has already said which exam it is about. */
export function levelShortName(language: LanguageConfig, level: number): string {
  return language.levels.ascending ? `${language.levels.code} ${level}` : `N${level}`;
}

/**
 * The level that follows `level` in difficulty, if any. HSK counts up and JLPT
 * counts down, so the step comes from `levels.ascending`.
 */
export function nextLevelNumber(language: LanguageConfig, level: number): number {
  return level + (language.levels.ascending ? 1 : -1);
}
