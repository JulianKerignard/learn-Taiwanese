import type { CourseUnit } from "@/types/course";

export const unit43: CourseUnit = {
  id: "unit-43",
  number: 43,
  title: "Révision 1 — Consolidation chapitres 1-2",
  titleNative: "複習一——第一、二章總複習",
  chapter: 3,
  description:
    "Unité de révision pure. Aucun nouveau contenu : on révise les tons, la structure SVO, les classificateurs, les questions et le vocabulaire de survie des chapitres 1 et 2.",
  icon: "複",

  sections: [
    {
      title: "Rappel des 5 points clés",
      type: "practice",
      content: [
        {
          type: "text",
          content:
            "POINT 1 — Les tons. Le mandarin a 4 tons + 1 ton neutre. Chaque ton change le sens du mot. 買 mǎi (acheter, ton 3) vs 賣 mài (vendre, ton 4). Sandhi : deux tons 3 → le premier passe en ton 2 (你好 = ni hao).",
        },
        {
          type: "example",
          native: "湯 tāng / 糖 táng / 躺 tǎng / 燙 tàng",
          romanization: "tāng / táng / tǎng / tàng",
          translation: "soupe / sucre / s'allonger / brûlant",
          content: "Les 4 tons sur le même son — preuve que les tons sont du vocabulaire.",
        },
        {
          type: "text",
          content:
            "POINT 2 — Structure SVO. Le chinois suit un ordre rigide : Sujet + Verbe + Objet. 我吃飯 (je mange). Les marqueurs de temps se placent AVANT le verbe : 我昨天吃了飯 (j'ai mangé hier).",
        },
        {
          type: "example",
          native: "我昨天去了夜市。",
          romanization: "wǒ zuótiān qù le yèshì.",
          translation: "Je suis allé au marché de nuit hier.",
          content: "Structure : Sujet + Temps + Verbe + 了 + Lieu.",
        },
        {
          type: "text",
          content:
            "POINT 3 — Les classificateurs. Structure obligatoire : nombre + classificateur + nom. 個 (universel), 隻 (animaux), 張 (plat), 條 (long), 杯/碗/瓶 (contenants). En cas de doute → 個.",
        },
        {
          type: "example",
          native: "兩杯珍珠奶茶",
          romanization: "liǎng bēi zhēnzhū nǎichá",
          translation: "Deux bubble teas",
          content: "杯 pour les boissons en verre/tasse.",
        },
        {
          type: "text",
          content:
            "POINT 4 — Les questions. Trois méthodes : ajouter 嗎 en fin de phrase, utiliser A不A (去不去？), ou utiliser un mot interrogatif (什麼, 哪裡, 多少, 幾). Le chinois n'a pas d'inversion sujet-verbe pour les questions.",
        },
        {
          type: "example",
          native: "這個多少錢？",
          romanization: "zhège duōshǎo qián?",
          translation: "Combien ça coûte ?",
          content: "La question la plus utile à Taiwan.",
        },
        {
          type: "text",
          content:
            "POINT 5 — Survie : directions et restaurant. 我要... (je veux), 內用/外帶 (sur place/à emporter), 左/右/直走 (gauche/droite/tout droit), 好吃 (délicieux), 不好意思 (excusez-moi).",
        },
      ],
    },
    {
      title: "Exercices croisés",
      type: "practice",
      content: [
        {
          type: "text",
          content:
            "Les exercices suivants MÉLANGENT les concepts de plusieurs unités. Chaque phrase nécessite de combiner classificateurs + questions + vocabulaire restaurant + structure SVO. C'est là que la révision prend tout son sens.",
        },
        {
          type: "example",
          native: "這兩杯珍珠奶茶多少錢？",
          romanization: "zhè liǎng bēi zhēnzhū nǎichá duōshǎo qián?",
          translation: "Combien coûtent ces deux bubble teas ?",
          content: "Combine : démonstratif 這 + classificateur 杯 + vocabulaire restaurant + question 多少錢.",
        },
        {
          type: "example",
          native: "請問，你們有沒有素食的？",
          romanization: "qǐngwèn, nǐmen yǒu méiyǒu sùshí de?",
          translation: "Excusez-moi, vous avez du végétarien ?",
          content: "Combine : politesse 請問 + question A不A (有沒有) + vocabulaire restaurant.",
        },
      ],
    },
    {
      title: "Auto-évaluation",
      type: "practice",
      content: [
        {
          type: "text",
          content:
            "Traduisez ces 5 phrases du français au chinois sans aide. Ce sont des phrases de la vie réelle à Taiwan qui combinent tous les points clés des chapitres 1 et 2. Vérifiez vos réponses avec les corrections ci-dessous.",
        },
        {
          type: "example",
          native: "我要一碗滷肉飯，外帶。",
          romanization: "wǒ yào yì wǎn lǔròufàn, wàidài.",
          translation: "Je voudrais un bol de lu rou fan, à emporter.",
          content: "Phrase 1 : testez 我要 + classificateur 碗 + vocabulaire + 外帶.",
        },
        {
          type: "example",
          native: "左轉，然後直走三分鐘。",
          romanization: "zuǒ zhuǎn, ránhòu zhí zǒu sān fēnzhōng.",
          translation: "Tournez à gauche, puis allez tout droit pendant 3 minutes.",
          content: "Phrase 2 : testez directions + connecteur 然後 + durée.",
        },
        {
          type: "example",
          native: "這隻狗是你的嗎？",
          romanization: "zhè zhī gǒu shì nǐ de ma?",
          translation: "Ce chien est à toi ?",
          content: "Phrase 3 : testez classificateur 隻 + 是...的 + question 嗎.",
        },
        {
          type: "example",
          native: "你要買幾本書？",
          romanization: "nǐ yào mǎi jǐ běn shū?",
          translation: "Tu veux acheter combien de livres ?",
          content: "Phrase 4 : testez question 幾 + classificateur 本 + vocabulaire.",
        },
        {
          type: "example",
          native: "不好意思，可以說慢一點嗎？",
          romanization: "bù hǎo yìsi, kěyǐ shuō màn yìdiǎn ma?",
          translation: "Excusez-moi, pouvez-vous parler plus lentement ?",
          content: "Phrase 5 : testez politesse + survie débutant.",
        },
      ],
    },
  ],

  keyPoints: [
    "Si tu réussis 70%+, tu es prêt pour le chapitre 3",
    "Les classificateurs sont les plus oubliés — révise-les",
    "Les tons se travaillent TOUS LES JOURS",
  ],

  vocabulary: [],

  exercises: [
    {
      id: "unit-43-ex1",
      type: "translate",
      question: "Comment dit-on « Combien coûtent ces deux verres de bubble tea ? »",
      correctAnswer: "這兩杯珍珠奶茶多少錢？",
      options: [
        "這兩杯珍珠奶茶多少錢？",
        "兩珍珠奶茶多少？",
        "這個珍珠奶茶兩杯錢？",
        "珍珠奶茶兩杯這多少錢？",
      ],
      optionsHint: [
        "zhè liǎng bēi zhēnzhū nǎichá duōshǎo qián?",
        "liǎng zhēnzhū nǎichá duōshǎo?",
        "zhège zhēnzhū nǎichá liǎng bēi qián?",
        "zhēnzhū nǎichá liǎng bēi zhè duōshǎo qián?",
      ],
      optionsReading: ["ㄓㄜˋ ㄌㄧㄤˇ ㄅㄟ ㄓㄣ ㄓㄨ ㄋㄞˇ ㄔㄚˊ ㄉㄨㄛ ㄕㄠˇ ㄑㄧㄢˊ?", "ㄌㄧㄤˇ ㄓㄣ ㄓㄨ ㄋㄞˇ ㄔㄚˊ ㄉㄨㄛ ㄕㄠˇ?", "ㄓㄜˋ ㄍㄜ ㄓㄣ ㄓㄨ ㄋㄞˇ ㄔㄚˊ ㄌㄧㄤˇ ㄅㄟ ㄑㄧㄢˊ?", "ㄓㄣ ㄓㄨ ㄋㄞˇ ㄔㄚˊ ㄌㄧㄤˇ ㄅㄟ ㄓㄜˋ ㄉㄨㄛ ㄕㄠˇ ㄑㄧㄢˊ?"],
    },
    {
      id: "unit-43-ex2",
      type: "fill-blank",
      question: "我要一___滷肉飯。(Je voudrais un bol de lu rou fan.)",
      correctAnswer: "碗",
      options: ["碗", "杯", "瓶", "張"],
      optionsHint: ["wǎn", "bēi", "píng", "zhāng"],
      optionsReading: ["ㄨㄢˇ", "ㄅㄟ", "ㄆㄧㄥˊ", "ㄓㄤ"],
      hint: "Le lu rou fan se sert dans un bol.",
    },
    {
      id: "unit-43-ex3",
      type: "comprehension",
      question: "Quelle phrase est correcte ? (Combien ça coûte ?)",
      correctAnswer: "這個多少錢？",
      options: ["這個多少錢？", "多少這個錢？", "錢多少這個？", "這個錢多少？"],
      optionsHint: ["zhège duōshǎo qián?", "duōshǎo zhège qián?", "qián duōshǎo zhège?", "zhège qián duōshǎo?"],
      optionsReading: ["ㄓㄜˋ ㄍㄜ ㄉㄨㄛ ㄕㄠˇ ㄑㄧㄢˊ?", "ㄉㄨㄛ ㄕㄠˇ ㄓㄜˋ ㄍㄜ ㄑㄧㄢˊ?", "ㄑㄧㄢˊ ㄉㄨㄛ ㄕㄠˇ ㄓㄜˋ ㄍㄜ?", "ㄓㄜˋ ㄍㄜ ㄑㄧㄢˊ ㄉㄨㄛ ㄕㄠˇ?"],
    },
    {
      id: "unit-43-ex4",
      type: "comprehension",
      question: "Quel classificateur utilise-t-on pour commander un taxi ?",
      correctAnswer: "輛 — les véhicules utilisent 輛",
      options: [
        "輛 — les véhicules utilisent 輛",
        "台 — les machines utilisent 台",
        "個 — le classificateur universel",
        "隻 — pour les animaux",
      ],
    },
    {
      id: "unit-43-ex5",
      type: "translate",
      question: "Comment dit-on « Tournez à droite, puis allez tout droit » ?",
      correctAnswer: "右轉，然後直走",
      options: [
        "右轉，然後直走",
        "直走，然後右轉",
        "右邊走，直直去",
        "然後右轉直走",
      ],
      optionsHint: [
        "yòu zhuǎn, ránhòu zhí zǒu",
        "zhí zǒu, ránhòu yòu zhuǎn",
        "yòubiān zǒu, zhízhí qù",
        "ránhòu yòu zhuǎn zhí zǒu",
      ],
      optionsReading: ["ㄧㄡˋ ㄓㄨㄢˇ, ㄖㄢˊ ㄏㄡˋ ㄓˊ ㄗㄡˇ", "ㄓˊ ㄗㄡˇ, ㄖㄢˊ ㄏㄡˋ ㄧㄡˋ ㄓㄨㄢˇ", "ㄧㄡˋ ㄅㄧㄢ ㄗㄡˇ, ㄓˊ ㄓˊ ㄑㄩˋ", "ㄖㄢˊ ㄏㄡˋ ㄧㄡˋ ㄓㄨㄢˇ ㄓˊ ㄗㄡˇ"],
    },
    {
      id: "unit-43-ex6",
      type: "fill-blank",
      question: "請問，你們有___有素食的？(Excusez-moi, avez-vous du végétarien ?)",
      correctAnswer: "沒",
      options: ["沒", "不", "嗎", "了"],
      optionsHint: ["méi", "bù", "ma", "le"],
      optionsReading: ["ㄇㄟˊ", "ㄅㄨˋ", "ㄇㄚ", "ㄌㄜ"],
      hint: "Question A不A avec le verbe 有.",
      hintReading: "Question A不A avec le verbe 有.",
    },
    {
      id: "unit-43-ex7",
      type: "comprehension",
      question: "Comment se prononce 你好 à cause du sandhi tonal ?",
      correctAnswer: "ni hao — le premier ton 3 passe en ton 2",
      options: [
        "ni hao — le premier ton 3 passe en ton 2",
        "ni hao — les deux restent ton 3",
        "ni hao — le deuxième passe en ton 2",
        "ni hao — les deux passent en ton 1",
      ],
    },
    {
      id: "unit-43-ex8",
      type: "comprehension",
      question: "Quelle phrase est correcte ? (Je voudrais un lu rou fan à emporter.)",
      correctAnswer: "我要一碗滷肉飯，外帶。",
      options: [
        "我要一碗滷肉飯，外帶。",
        "一碗我要滷肉飯外帶。",
        "外帶我要一碗滷肉飯。",
        "滷肉飯我要一碗外帶。",
      ],
      optionsHint: [
        "wǒ yào yì wǎn lǔròufàn, wàidài.",
        "yì wǎn wǒ yào lǔròufàn wàidài.",
        "wàidài wǒ yào yì wǎn lǔròufàn.",
        "lǔròufàn wǒ yào yì wǎn wàidài.",
      ],
      optionsReading: ["ㄨㄛˇ ㄧㄠˋ ㄧˋ ㄨㄢˇ ㄌㄨˇ ㄖㄡˋ ㄈㄢˋ, ㄨㄞˋ ㄉㄞˋ.", "ㄧˋ ㄨㄢˇ ㄨㄛˇ ㄧㄠˋ ㄌㄨˇ ㄖㄡˋ ㄈㄢˋ ㄨㄞˋ ㄉㄞˋ.", "ㄨㄞˋ ㄉㄞˋ ㄨㄛˇ ㄧㄠˋ ㄧˋ ㄨㄢˇ ㄌㄨˇ ㄖㄡˋ ㄈㄢˋ.", "ㄌㄨˇ ㄖㄡˋ ㄈㄢˋ ㄨㄛˇ ㄧㄠˋ ㄧˋ ㄨㄢˇ ㄨㄞˋ ㄉㄞˋ."],
    },
    {
      id: "unit-43-ex9",
      type: "translate",
      question: "Comment dit-on « Je ne comprends pas, pouvez-vous parler plus lentement ? »",
      correctAnswer: "聽不懂，可以說慢一點嗎？",
      options: [
        "聽不懂，可以說慢一點嗎？",
        "看不懂，再說一次",
        "不知道，怎麼辦？",
        "我不會，慢慢來",
      ],
      optionsHint: [
        "tīng bù dǒng, kěyǐ shuō màn yìdiǎn ma?",
        "kàn bù dǒng, zài shuō yí cì",
        "bù zhīdào, zěnme bàn?",
        "wǒ bú huì, mànmàn lái",
      ],
      optionsReading: ["ㄊㄧㄥ ㄅㄨˋ ㄉㄨㄥˇ, ㄎㄜˇ ㄧˇ ㄕㄨㄛ ㄇㄢˋ ㄧˋ ㄉㄧㄢˇ ㄇㄚ?", "ㄎㄢˋ ㄅㄨˋ ㄉㄨㄥˇ, ㄗㄞˋ ㄕㄨㄛ ㄧˊ ㄘˋ", "ㄅㄨˋ ㄓ ㄉㄠˋ, ㄗㄣˇ ㄇㄜ ㄅㄢˋ?", "ㄨㄛˇ ㄅㄨˊ ㄏㄨㄟˋ, ㄇㄢˋ ㄇㄢˋ ㄌㄞˊ"],
    },
    {
      id: "unit-43-ex10",
      type: "fill-blank",
      question: "三___貓 (trois chats)",
      correctAnswer: "隻",
      options: ["隻", "條", "張", "個"],
      optionsHint: ["zhī", "tiáo", "zhāng", "ge"],
      optionsReading: ["ㄓ", "ㄊㄧㄠˊ", "ㄓㄤ", "ㄍㄜ"],
      hint: "Le classificateur pour les animaux.",
    },
    {
      id: "unit-43-ex11",
      type: "comprehension",
      question: "Que signifie 內用還是外帶 ?",
      correctAnswer: "Sur place ou à emporter ?",
      options: [
        "Sur place ou à emporter ?",
        "Grand ou petit ?",
        "Piquant ou pas piquant ?",
        "Chaud ou froid ?",
      ],
    },
    {
      id: "unit-43-ex12",
      type: "translate",
      question: "Comment dit-on « Ce chien est à toi ? » avec le bon classificateur ?",
      correctAnswer: "這隻狗是你的嗎？",
      options: [
        "這隻狗是你的嗎？",
        "這個狗是你的嗎？",
        "這條狗是你的嗎？",
        "這台狗是你的嗎？",
      ],
      optionsHint: [
        "zhè zhī gǒu shì nǐ de ma?",
        "zhège gǒu shì nǐ de ma?",
        "zhè tiáo gǒu shì nǐ de ma?",
        "zhè tái gǒu shì nǐ de ma?",
      ],
      optionsReading: ["ㄓㄜˋ ㄓ ㄍㄡˇ ㄕˋ ㄋㄧˇ ㄉㄜ ㄇㄚ?", "ㄓㄜˋ ㄍㄜ ㄍㄡˇ ㄕˋ ㄋㄧˇ ㄉㄜ ㄇㄚ?", "ㄓㄜˋ ㄊㄧㄠˊ ㄍㄡˇ ㄕˋ ㄋㄧˇ ㄉㄜ ㄇㄚ?", "ㄓㄜˋ ㄊㄞˊ ㄍㄡˇ ㄕˋ ㄋㄧˇ ㄉㄜ ㄇㄚ?"],
    },
  ],

  requiredScore: 0.7,
  prerequisites: ["unit-34"],
};
