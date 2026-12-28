import type { Segment } from "@/types";
import type { PitchPattern } from "@/lib/japanese";

/**
 * Tokyo-standard pitch accent.
 *
 * Unlike Mandarin, pitch is not carried syllable by syllable: a Japanese word has
 * at most ONE downstep, and its position determines the whole contour. So a word
 * is described by a single number — the mora after which the pitch drops, with 0
 * meaning it never drops.
 *
 * The consequence that trips up learners: a heiban word and an odaka word sound
 * identical in isolation. The difference only surfaces on the particle that
 * follows — 花が (ha-NA-ga↓) versus 鼻が (ha-NA-GA).
 */
export interface AccentWord {
  term: string;
  reading: string;
  romanization: string;
  segments?: Segment[];
  /** Mora index of the downstep. 0 = heiban. */
  downstep: number;
  french: string;
  english: string;
}

export interface AccentGroup {
  /** Names and short glyphs come from PITCH_LABELS — not repeated here. */
  id: PitchPattern;
  /** What the voice does, in one sentence: read beside the pattern's name, and again after an answer. */
  description: string;
  /** More to know, where there is room. */
  tip?: string;
  words: AccentWord[];
}

/**
 * Every word here is heard as well as read, and alone in the exercise. Left out,
 * here and in the pairs, because the voice (ja-JP-NanamiNeural) does not say them
 * as the dictionaries do: 飴 (said like 雨), 命 (read めい), 端 (not read はし).
 */
export const accentGroups: AccentGroup[] = [
  {
    id: "heiban",
    description: "La voix monte et ne tombe pas, même sur la particule.",
    tip: "C'est le cas le plus fréquent.",
    words: [
      { term: "桜", reading: "さくら", romanization: "sakura", downstep: 0, french: "Cerisier", english: "Cherry blossom", segments: [{ text: "桜", reading: "さくら" }] },
      { term: "学生", reading: "がくせい", romanization: "gakusei", downstep: 0, french: "Étudiant", english: "Student", segments: [{ text: "学生", reading: "がくせい" }] },
      { term: "日本語", reading: "にほんご", romanization: "nihongo", downstep: 0, french: "Langue japonaise", english: "Japanese language", segments: [{ text: "日本語", reading: "にほんご" }] },
      { term: "友達", reading: "ともだち", romanization: "tomodachi", downstep: 0, french: "Ami", english: "Friend", segments: [{ text: "友達", reading: "ともだち" }] },
      { term: "大学", reading: "だいがく", romanization: "daigaku", downstep: 0, french: "Université", english: "University", segments: [{ text: "大学", reading: "だいがく" }] },
      { term: "水", reading: "みず", romanization: "mizu", downstep: 0, french: "Eau", english: "Water", segments: [{ text: "水", reading: "みず" }] },
    ],
  },
  {
    id: "atamadaka",
    description: "La voix part haut et tombe tout de suite, après la première more.",
    words: [
      { term: "雨", reading: "あめ", romanization: "ame", downstep: 1, french: "Pluie", english: "Rain", segments: [{ text: "雨", reading: "あめ" }] },
      { term: "電気", reading: "でんき", romanization: "denki", downstep: 1, french: "Électricité, lumière", english: "Electricity, light", segments: [{ text: "電気", reading: "でんき" }] },
      { term: "元気", reading: "げんき", romanization: "genki", downstep: 1, french: "En forme", english: "Healthy, energetic", segments: [{ text: "元気", reading: "げんき" }] },
      { term: "今日", reading: "きょう", romanization: "kyou", downstep: 1, french: "Aujourd'hui", english: "Today", segments: [{ text: "今日", reading: "きょう" }] },
      { term: "文化", reading: "ぶんか", romanization: "bunka", downstep: 1, french: "Culture", english: "Culture", segments: [{ text: "文化", reading: "ぶんか" }] },
      { term: "家族", reading: "かぞく", romanization: "kazoku", downstep: 1, french: "Famille", english: "Family", segments: [{ text: "家族", reading: "かぞく" }] },
    ],
  },
  {
    id: "nakadaka",
    description: "La voix monte, puis tombe avant la fin du mot.",
    words: [
      { term: "お菓子", reading: "おかし", romanization: "okashi", downstep: 2, french: "Confiserie", english: "Sweets", segments: [{ text: "お", reading: undefined }, { text: "菓子", reading: "かし" }] },
      { term: "卵", reading: "たまご", romanization: "tamago", downstep: 2, french: "Œuf", english: "Egg", segments: [{ text: "卵", reading: "たまご" }] },
      { term: "先生", reading: "せんせい", romanization: "sensei", downstep: 3, french: "Professeur", english: "Teacher", segments: [{ text: "先生", reading: "せんせい" }] },
      { term: "飛行機", reading: "ひこうき", romanization: "hikouki", downstep: 2, french: "Avion", english: "Airplane", segments: [{ text: "飛行機", reading: "ひこうき" }] },
      { term: "図書館", reading: "としょかん", romanization: "toshokan", downstep: 2, french: "Bibliothèque", english: "Library", segments: [{ text: "図書館", reading: "としょかん" }] },
    ],
  },
  {
    id: "odaka",
    description: "Dit seul, le mot ne tombe pas : la chute vient après lui, sur la particule.",
    words: [
      { term: "花", reading: "はな", romanization: "hana", downstep: 2, french: "Fleur", english: "Flower", segments: [{ text: "花", reading: "はな" }] },
      { term: "山", reading: "やま", romanization: "yama", downstep: 2, french: "Montagne", english: "Mountain", segments: [{ text: "山", reading: "やま" }] },
      { term: "男", reading: "おとこ", romanization: "otoko", downstep: 3, french: "Homme", english: "Man", segments: [{ text: "男", reading: "おとこ" }] },
      { term: "妹", reading: "いもうと", romanization: "imouto", downstep: 4, french: "Petite sœur", english: "Younger sister", segments: [{ text: "妹", reading: "いもうと" }] },
      { term: "弟", reading: "おとうと", romanization: "otouto", downstep: 4, french: "Petit frère", english: "Younger brother", segments: [{ text: "弟", reading: "おとうと" }] },
    ],
  },
];

/**
 * Words that differ ONLY by their accent. This is the drill that matters: it is
 * the one place where getting the pitch wrong changes what you said.
 */
export interface MinimalPair {
  reading: string;
  romanization: string;
  senses: {
    term: string;
    downstep: number;
    french: string;
    english: string;
  }[];
  /** What the drawings do not say. */
  note?: string;
}

export const minimalPairs: MinimalPair[] = [
  {
    reading: "はし",
    romanization: "hashi",
    senses: [
      { term: "箸", downstep: 1, french: "Les baguettes", english: "Chopsticks" },
      { term: "橋", downstep: 2, french: "Le pont", english: "Bridge" },
    ],
    note: "Un troisième mot, 端 (le bord), se dit comme 橋, mais reste haut devant が.",
  },
  {
    reading: "はな",
    romanization: "hana",
    senses: [
      { term: "花", downstep: 2, french: "La fleur", english: "Flower" },
      { term: "鼻", downstep: 0, french: "Le nez", english: "Nose" },
    ],
    note: "Seuls, ils se disent pareil. Devant が, 花 tombe et 鼻 reste haut.",
  },
  {
    reading: "かみ",
    romanization: "kami",
    senses: [
      { term: "神", downstep: 1, french: "Le dieu", english: "God" },
      { term: "紙", downstep: 2, french: "Le papier", english: "Paper" },
    ],
    note: "髪 (les cheveux) a le même accent que 紙 : entre ces deux-là, seul le contexte tranche.",
  },
  {
    reading: "いま",
    romanization: "ima",
    senses: [
      { term: "今", downstep: 1, french: "Maintenant", english: "Now" },
      { term: "居間", downstep: 2, french: "Le salon", english: "Living room" },
    ],
  },
  {
    reading: "かき",
    romanization: "kaki",
    senses: [
      { term: "牡蠣", downstep: 1, french: "L'huître", english: "Oyster" },
      { term: "柿", downstep: 0, french: "Le kaki (fruit)", english: "Persimmon" },
      { term: "垣", downstep: 2, french: "La clôture", english: "Fence" },
    ],
    note: "Au restaurant, la voix qui tombe commande des huîtres, celle qui reste haute un kaki.",
  },
];
