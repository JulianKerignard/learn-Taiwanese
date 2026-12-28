export interface TonePairWord {
  native: string;
  romanization: string;
  reading: string;
  french: string;
  english: string;
}

export interface TonePair {
  id: string;
  tone1: number;
  tone2: number;
  label: string;
  symbol: string;
  words: TonePairWord[];
  sandhi?: string;
  sandhiFr?: string;
}

function toneSymbol(tone: number): string {
  switch (tone) {
    case 1: return "\u2014"; // —
    case 2: return "/";
    case 3: return "V";
    case 4: return "\\";
    case 0: return "\u00B7"; // ·
    default: return "?";
  }
}

function makePair(t1: number, t2: number, words: TonePairWord[], sandhi?: string, sandhiFr?: string): TonePair {
  return {
    id: `${t1}-${t2}`,
    tone1: t1,
    tone2: t2,
    label: `Ton ${t1}+${t2}`,
    symbol: `${toneSymbol(t1)} ${toneSymbol(t2)}`,
    words,
    sandhi,
    sandhiFr,
  };
}

export const tonePairs: TonePair[] = [
  // Tone 1 + X
  makePair(1, 1, [
    { native: "今天", romanization: "jīntiān", reading: "ㄐㄧㄣ ㄊㄧㄢ", french: "Aujourd'hui", english: "Today" },
    { native: "飛機", romanization: "fēijī", reading: "ㄈㄟ ㄐㄧ", french: "Avion", english: "Airplane" },
    { native: "咖啡", romanization: "kāfēi", reading: "ㄎㄚ ㄈㄟ", french: "Café", english: "Coffee" },
    { native: "中間", romanization: "zhōngjiān", reading: "ㄓㄨㄥ ㄐㄧㄢ", french: "Milieu", english: "Middle" },
  ]),
  makePair(1, 2, [
    { native: "中國", romanization: "Zhōngguó", reading: "ㄓㄨㄥ ㄍㄨㄛˊ", french: "Chine", english: "China" },
    { native: "星期", romanization: "xīngqí", reading: "ㄒㄧㄥ ㄑㄧˊ", french: "Semaine", english: "Week" },
    { native: "公園", romanization: "gōngyuán", reading: "ㄍㄨㄥ ㄩㄢˊ", french: "Parc", english: "Park" },
    { native: "開學", romanization: "kāixué", reading: "ㄎㄞ ㄒㄩㄝˊ", french: "Rentrée scolaire", english: "School starts" },
    { native: "天然", romanization: "tiānrán", reading: "ㄊㄧㄢ ㄖㄢˊ", french: "Naturel", english: "Natural" },
  ]),
  makePair(1, 3, [
    { native: "生產", romanization: "shēngchǎn", reading: "ㄕㄥ ㄔㄢˇ", french: "Production", english: "Production" },
    { native: "心裡", romanization: "xīnlǐ", reading: "ㄒㄧㄣ ㄌㄧˇ", french: "Dans le cœur", english: "In the heart" },
    { native: "風景", romanization: "fēngjǐng", reading: "ㄈㄥ ㄐㄧㄥˇ", french: "Paysage", english: "Scenery" },
    { native: "開始", romanization: "kāishǐ", reading: "ㄎㄞ ㄕˇ", french: "Commencer", english: "To begin" },
  ]),
  makePair(1, 4, [
    { native: "工作", romanization: "gōngzuò", reading: "ㄍㄨㄥ ㄗㄨㄛˋ", french: "Travail", english: "Work" },
    { native: "生日", romanization: "shēngrì", reading: "ㄕㄥ ㄖˋ", french: "Anniversaire", english: "Birthday" },
    { native: "知道", romanization: "zhīdào", reading: "ㄓ ㄉㄠˋ", french: "Savoir", english: "To know" },
    { native: "公共", romanization: "gōnggòng", reading: "ㄍㄨㄥ ㄍㄨㄥˋ", french: "Public", english: "Public" },
    { native: "開放", romanization: "kāifàng", reading: "ㄎㄞ ㄈㄤˋ", french: "Ouvert", english: "Open" },
    { native: "音樂", romanization: "yīnyuè", reading: "ㄧㄣ ㄩㄝˋ", french: "Musique", english: "Music" },
  ]),

  // Tone 2 + X
  makePair(2, 1, [
    { native: "明天", romanization: "míngtiān", reading: "ㄇㄧㄥˊ ㄊㄧㄢ", french: "Demain", english: "Tomorrow" },
    { native: "國家", romanization: "guójiā", reading: "ㄍㄨㄛˊ ㄐㄧㄚ", french: "Pays", english: "Country" },
    { native: "如今", romanization: "rújīn", reading: "ㄖㄨˊ ㄐㄧㄣ", french: "De nos jours", english: "Nowadays" },
    { native: "回家", romanization: "huíjiā", reading: "ㄏㄨㄟˊ ㄐㄧㄚ", french: "Rentrer chez soi", english: "Go home" },
  ]),
  makePair(2, 2, [
    { native: "人民", romanization: "rénmín", reading: "ㄖㄣˊ ㄇㄧㄣˊ", french: "Peuple", english: "People" },
    { native: "學習", romanization: "xuéxí", reading: "ㄒㄩㄝˊ ㄒㄧˊ", french: "Étudier", english: "To study" },
    { native: "文學", romanization: "wénxué", reading: "ㄨㄣˊ ㄒㄩㄝˊ", french: "Littérature", english: "Literature" },
    { native: "銀行", romanization: "yínháng", reading: "ㄧㄣˊ ㄏㄤˊ", french: "Banque", english: "Bank" },
  ]),
  makePair(2, 3, [
    { native: "蘋果", romanization: "píngguǒ", reading: "ㄆㄧㄥˊ ㄍㄨㄛˇ", french: "Pomme", english: "Apple" },
    { native: "圖表", romanization: "túbiǎo", reading: "ㄊㄨˊ ㄅㄧㄠˇ", french: "Graphique", english: "Chart" },
    { native: "游泳", romanization: "yóuyǒng", reading: "ㄧㄡˊ ㄩㄥˇ", french: "Nager", english: "Swimming" },
    { native: "啤酒", romanization: "píjiǔ", reading: "ㄆㄧˊ ㄐㄧㄡˇ", french: "Bière", english: "Beer" },
  ]),
  makePair(2, 4, [
    { native: "牛肉", romanization: "niúròu", reading: "ㄋㄧㄡˊ ㄖㄡˋ", french: "Bœuf", english: "Beef" },
    { native: "學校", romanization: "xuéxiào", reading: "ㄒㄩㄝˊ ㄒㄧㄠˋ", french: "École", english: "School" },
    { native: "國際", romanization: "guójì", reading: "ㄍㄨㄛˊ ㄐㄧˋ", french: "International", english: "International" },
    { native: "完畢", romanization: "wánbì", reading: "ㄨㄢˊ ㄅㄧˋ", french: "Terminé", english: "Finished" },
    { native: "回去", romanization: "huíqù", reading: "ㄏㄨㄟˊ ㄑㄩˋ", french: "Retourner", english: "Go back" },
    { native: "時代", romanization: "shídài", reading: "ㄕˊ ㄉㄞˋ", french: "Époque", english: "Era" },
  ]),

  // Tone 3 + X
  makePair(3, 1, [
    { native: "北京", romanization: "Běijīng", reading: "ㄅㄟˇ ㄐㄧㄥ", french: "Pékin", english: "Beijing" },
    { native: "手機", romanization: "shǒujī", reading: "ㄕㄡˇ ㄐㄧ", french: "Téléphone", english: "Phone" },
    { native: "好吃", romanization: "hǎochī", reading: "ㄏㄠˇ ㄔ", french: "Délicieux", english: "Delicious" },
    { native: "早安", romanization: "zǎo'ān", reading: "ㄗㄠˇ ㄢ", french: "Bonjour (matin)", english: "Good morning" },
  ]),
  makePair(3, 2, [
    { native: "旅行", romanization: "lǚxíng", reading: "ㄌㄩˇ ㄒㄧㄥˊ", french: "Voyage", english: "Travel" },
    { native: "美國", romanization: "Měiguó", reading: "ㄇㄟˇ ㄍㄨㄛˊ", french: "États-Unis", english: "USA" },
    { native: "語言", romanization: "yǔyán", reading: "ㄩˇ ㄧㄢˊ", french: "Langue", english: "Language" },
    { native: "起來", romanization: "qǐlái", reading: "ㄑㄧˇ ㄌㄞˊ", french: "Se lever", english: "Get up" },
    { native: "感覺", romanization: "gǎnjué", reading: "ㄍㄢˇ ㄐㄩㄝˊ", french: "Sentiment", english: "Feeling" },
  ]),
  makePair(3, 3, [
    { native: "你好", romanization: "nǐhǎo", reading: "ㄋㄧˇ ㄏㄠˇ", french: "Bonjour", english: "Hello" },
    { native: "可以", romanization: "kěyǐ", reading: "ㄎㄜˇ ㄧˇ", french: "Pouvoir", english: "Can" },
    { native: "洗手", romanization: "xǐshǒu", reading: "ㄒㄧˇ ㄕㄡˇ", french: "Se laver les mains", english: "Wash hands" },
    { native: "幾點", romanization: "jǐdiǎn", reading: "ㄐㄧˇ ㄉㄧㄢˇ", french: "Quelle heure", english: "What time" },
  ],
    "When two tone 3 syllables are together, the first becomes tone 2: nǐhǎo → níhǎo",
    "Quand deux syllabes au ton 3 se suivent, la première passe au ton 2 : nǐhǎo → níhǎo",
  ),
  makePair(3, 4, [
    { native: "比較", romanization: "bǐjiào", reading: "ㄅㄧˇ ㄐㄧㄠˋ", french: "Comparer", english: "Compare" },
    { native: "寫字", romanization: "xiězì", reading: "ㄒㄧㄝˇ ㄗˋ", french: "Écrire", english: "Write" },
    { native: "好看", romanization: "hǎokàn", reading: "ㄏㄠˇ ㄎㄢˋ", french: "Beau/joli", english: "Good-looking" },
    { native: "打算", romanization: "dǎsuàn", reading: "ㄉㄚˇ ㄙㄨㄢˋ", french: "Avoir l'intention de", english: "To plan" },
  ]),

  // Tone 4 + X
  makePair(4, 1, [
    { native: "對方", romanization: "duìfāng", reading: "ㄉㄨㄟˋ ㄈㄤ", french: "L'autre partie", english: "The other side" },
    { native: "大家", romanization: "dàjiā", reading: "ㄉㄚˋ ㄐㄧㄚ", french: "Tout le monde", english: "Everyone" },
    { native: "唱歌", romanization: "chànggē", reading: "ㄔㄤˋ ㄍㄜ", french: "Chanter", english: "Sing" },
    { native: "下班", romanization: "xiàbān", reading: "ㄒㄧㄚˋ ㄅㄢ", french: "Quitter le travail", english: "Get off work" },
  ]),
  makePair(4, 2, [
    { native: "問題", romanization: "wèntí", reading: "ㄨㄣˋ ㄊㄧˊ", french: "Question/problème", english: "Question/problem" },
    { native: "特別", romanization: "tèbié", reading: "ㄊㄜˋ ㄅㄧㄝˊ", french: "Spécial", english: "Special" },
    { native: "上學", romanization: "shàngxué", reading: "ㄕㄤˋ ㄒㄩㄝˊ", french: "Aller à l'école", english: "Go to school" },
    { native: "下來", romanization: "xiàlái", reading: "ㄒㄧㄚˋ ㄌㄞˊ", french: "Descendre", english: "Come down" },
  ]),
  makePair(4, 3, [
    { native: "自己", romanization: "zìjǐ", reading: "ㄗˋ ㄐㄧˇ", french: "Soi-même", english: "Oneself" },
    { native: "報紙", romanization: "bàozhǐ", reading: "ㄅㄠˋ ㄓˇ", french: "Journal", english: "Newspaper" },
    { native: "汽水", romanization: "qìshuǐ", reading: "ㄑㄧˋ ㄕㄨㄟˇ", french: "Soda", english: "Soda" },
    { native: "電腦", romanization: "diànnǎo", reading: "ㄉㄧㄢˋ ㄋㄠˇ", french: "Ordinateur", english: "Computer" },
  ]),
  makePair(4, 4, [
    { native: "再見", romanization: "zàijiàn", reading: "ㄗㄞˋ ㄐㄧㄢˋ", french: "Au revoir", english: "Goodbye" },
    { native: "教室", romanization: "jiàoshì", reading: "ㄐㄧㄠˋ ㄕˋ", french: "Salle de classe", english: "Classroom" },
    { native: "電話", romanization: "diànhuà", reading: "ㄉㄧㄢˋ ㄏㄨㄚˋ", french: "Téléphone", english: "Phone call" },
    { native: "現在", romanization: "xiànzài", reading: "ㄒㄧㄢˋ ㄗㄞˋ", french: "Maintenant", english: "Now" },
    { native: "外面", romanization: "wàimiàn", reading: "ㄨㄞˋ ㄇㄧㄢˋ", french: "Dehors", english: "Outside" },
    { native: "到處", romanization: "dàochù", reading: "ㄉㄠˋ ㄔㄨˋ", french: "Partout", english: "Everywhere" },
    { native: "注意", romanization: "zhùyì", reading: "ㄓㄨˋ ㄧˋ", french: "Attention", english: "Pay attention" },
  ]),

  // Neutral tone combinations. Taiwan gives many of the dictionaries' neutral syllables their
  // full tone back, and so do the voice (zh-TW-HsiaoChenNeural) and the course: 東西, 先生, 朋友,
  // 時候, 喜歡, 謝謝, 認識, 客氣 would be heard as another pair. These are neutral in all three.
  makePair(1, 0, [
    { native: "他的", romanization: "tā de", reading: "ㄊㄚ ˙ㄉㄜ", french: "Son/sa (à lui)", english: "His" },
    { native: "桌子", romanization: "zhuōzi", reading: "ㄓㄨㄛ ˙ㄗ", french: "Table", english: "Table" },
    { native: "他們", romanization: "tāmen", reading: "ㄊㄚ ˙ㄇㄣ", french: "Ils/elles", english: "They" },
    { native: "哥哥", romanization: "gēge", reading: "ㄍㄜ ˙ㄍㄜ", french: "Grand frère", english: "Older brother" },
  ]),
  makePair(2, 0, [
    { native: "什麼", romanization: "shénme", reading: "ㄕㄣˊ ˙ㄇㄜ", french: "Quoi", english: "What" },
    { native: "鞋子", romanization: "xiézi", reading: "ㄒㄧㄝˊ ˙ㄗ", french: "Chaussures", english: "Shoes" },
    { native: "兒子", romanization: "érzi", reading: "ㄦˊ ˙ㄗ", french: "Fils", english: "Son" },
    { native: "爺爺", romanization: "yéye", reading: "ㄧㄝˊ ˙ㄧㄝ", french: "Grand-père", english: "Grandfather" },
  ]),
  makePair(3, 0, [
    { native: "你的", romanization: "nǐ de", reading: "ㄋㄧˇ ˙ㄉㄜ", french: "Ton/ta", english: "Your" },
    { native: "本子", romanization: "běnzi", reading: "ㄅㄣˇ ˙ㄗ", french: "Cahier", english: "Notebook" },
    { native: "椅子", romanization: "yǐzi", reading: "ㄧˇ ˙ㄗ", french: "Chaise", english: "Chair" },
    { native: "我的", romanization: "wǒ de", reading: "ㄨㄛˇ ˙ㄉㄜ", french: "Mon/ma", english: "My" },
  ]),
  makePair(4, 0, [
    { native: "爸爸", romanization: "bàba", reading: "ㄅㄚˋ ˙ㄅㄚ", french: "Papa", english: "Dad" },
    { native: "漂亮", romanization: "piàoliang", reading: "ㄆㄧㄠˋ ˙ㄌㄧㄤ", french: "Joli", english: "Pretty" },
    { native: "帽子", romanization: "màozi", reading: "ㄇㄠˋ ˙ㄗ", french: "Chapeau", english: "Hat" },
    { native: "褲子", romanization: "kùzi", reading: "ㄎㄨˋ ˙ㄗ", french: "Pantalon", english: "Trousers" },
    { native: "意思", romanization: "yìsi", reading: "ㄧˋ ˙ㄙ", french: "Sens, signification", english: "Meaning" },
  ]),
];

export interface SandhiRule {
  title: string;
  rule: string;
  ruleFr: string;
  /** What the course's pinyin shows: the tone a syllable has alone, or the one it takes. */
  written: "original" | "actual";
  /** Where the rule stops. */
  noteFr?: string;
  examples: { native: string; original: string; actual: string; french: string }[];
}

export const sandhiRules: SandhiRule[] = [
  {
    title: "Third tone",
    rule: "When two 3rd tones are together, the first is said as a 2nd tone",
    ruleFr: "Deux 3e tons de suite : le premier se dit comme un 2e",
    written: "original",
    examples: [
      { native: "你好", original: "nǐ hǎo", actual: "ní hǎo", french: "Bonjour" },
      { native: "可以", original: "kě yǐ", actual: "ké yǐ", french: "Pouvoir" },
      { native: "洗手", original: "xǐ shǒu", actual: "xí shǒu", french: "Se laver les mains" },
    ],
  },
  {
    title: "不 (bù)",
    rule: "不 changes to 2nd tone (bú) before a 4th tone",
    ruleFr: "不 (bù) se dit bú devant un 4e ton",
    written: "actual",
    examples: [
      { native: "不是", original: "bù shì", actual: "bú shì", french: "Ne pas être" },
      { native: "不要", original: "bù yào", actual: "bú yào", french: "Ne pas vouloir" },
      { native: "不對", original: "bù duì", actual: "bú duì", french: "Incorrect" },
    ],
  },
  {
    title: "一 (yī)",
    rule: "一 becomes 2nd tone (yí) before a 4th tone, and 4th tone (yì) before the others",
    ruleFr: "一 (yī) se dit yí devant un 4e ton, yì devant les autres",
    written: "actual",
    noteFr: "Dans un nombre ou un rang, il reste au 1er ton : 十一, 第一.",
    examples: [
      { native: "一個", original: "yī gè", actual: "yí gè", french: "Un (classificateur)" },
      { native: "一天", original: "yī tiān", actual: "yì tiān", french: "Un jour" },
      { native: "一年", original: "yī nián", actual: "yì nián", french: "Un an" },
      { native: "一起", original: "yī qǐ", actual: "yì qǐ", french: "Ensemble" },
    ],
  },
];

export function getTonePair(tone1: number, tone2: number): TonePair | undefined {
  return tonePairs.find((p) => p.tone1 === tone1 && p.tone2 === tone2);
}
