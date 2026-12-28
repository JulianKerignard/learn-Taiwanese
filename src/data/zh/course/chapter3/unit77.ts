import type { CourseUnit } from "@/types/course";

export const unit77: CourseUnit = {
  id: "unit-77",
  number: 77,
  title: "L'aspect et la durée",
  titleNative: "動態助詞與時間表達",
  chapter: 3,
  description:
    "Approfondissez l'expression du temps en chinois : l'action en cours avec 在/正在...呢, la durée avec verbe + 了 + durée + 了, et les marqueurs temporels 快要...了 (sur le point de) et 剛/剛才 (vient de).",
  icon: "著",

  sections: [
    {
      title: "L'action en cours — 在/正在...呢",
      type: "grammar",
      content: [
        {
          type: "text",
          content:
            "Pour exprimer une action en cours (équivalent du présent continu anglais « -ing »), le chinois utilise 在, 正在, ou 呢. À l'oral taiwanais, les trois sont interchangeables et combinables. C'est un approfondissement de ce que vous avez appris plus tôt.",
        },
        {
          type: "example",
          native: "我正在吃飯呢。",
          romanization: "wǒ zhèngzài chī fàn ne.",
          translation: "Je suis en train de manger.",
          content:
            "正在...呢 est la forme la plus complète. 正在 = exactement en train de. 呢 = particule modale de confirmation.",
        },
        {
          type: "example",
          native: "他在看書。",
          romanization: "tā zài kàn shū.",
          translation: "Il est en train de lire.",
          content:
            "在 seul suffit pour l'action en cours. C'est la forme la plus courante à l'oral.",
        },
        {
          type: "example",
          native: "你做什麼呢？",
          romanization: "nǐ zuò shénme ne?",
          translation: "Tu fais quoi (la) ?",
          content:
            "呢 seul en fin de phrase peut aussi indiquer une action en cours. C'est très familier et naturel.",
        },
        {
          type: "comparison",
          content:
            "正在 + verbe + 呢 (forme complète, insistance). 在 + verbe (standard, courant). verbe + 呢 (familier, question). Les trois signifient la même chose : l'action est EN COURS au moment où on parle.",
        },
        {
          type: "tip",
          content:
            "Pour la négation : 沒在 + verbe. 我沒在睡覺 (je ne suis pas en train de dormir). On NE peut PAS dire *不在睡覺 pour nier une action en cours.",
        },
      ],
    },
    {
      title: "La durée — combien de temps",
      type: "grammar",
      content: [
        {
          type: "text",
          content:
            "En chinois, la durée se place APRÈS le verbe, pas avant comme en français. Structure clé : verbe + 了 + durée (action terminée) ou verbe + 了 + durée + 了 (action qui continue encore).",
        },
        {
          type: "example",
          native: "我學了三個月的中文。",
          romanization: "wǒ xué le sān ge yuè de zhōngwén.",
          translation: "J'ai étudié le chinois pendant trois mois (c'est fini).",
          content:
            "Verbe + 了 + durée : l'action est terminée. J'ai étudié 3 mois, mais j'ai arrêté.",
        },
        {
          type: "example",
          native: "我學了三個月了。",
          romanization: "wǒ xué le sān ge yuè le.",
          translation: "J'apprends depuis trois mois (et je continue).",
          content:
            "Verbe + 了 + durée + 了 : DEUX 了 = l'action continue encore. Le deuxième 了 indique un changement d'état qui perdure.",
        },
        {
          type: "example",
          native: "我等了一個小時。",
          romanization: "wǒ děng le yí ge xiǎoshí.",
          translation: "J'ai attendu une heure (c'est fini, je n'attends plus).",
          content:
            "Un seul 了 après le verbe = action terminée avec sa durée. L'attente est finie.",
        },
        {
          type: "example",
          native: "我在台灣住了兩年了。",
          romanization: "wǒ zài Táiwān zhù le liǎng nián le.",
          translation: "J'habite à Taiwan depuis deux ans (et j'y habite toujours).",
          content:
            "Double 了 = ça continue. C'est LA structure pour dire « depuis X temps » quand l'action est toujours en cours.",
        },
        {
          type: "warning",
          content:
            "Attention à la différence : 我學了三年中文 (j'ai étudié 3 ans, fini) vs 我學了三年了 (j'étudie depuis 3 ans, en cours). Le DEUXIÈME 了 en fin de phrase est décisif.",
        },
      ],
    },
    {
      title: "快要...了 et 剛",
      type: "grammar",
      content: [
        {
          type: "text",
          content:
            "Ces marqueurs temporels expriment la proximité avec le présent : quelque chose qui va arriver bientôt (快要/就要...了) ou qui vient juste de se produire (剛/剛才).",
        },
        {
          type: "example",
          native: "快要下雨了。",
          romanization: "kuài yào xiàyǔ le.",
          translation: "Il va bientôt pleuvoir.",
          content:
            "快要 + verbe + 了 = sur le point de. L'action est imminente. Le 了 en fin de phrase indique le changement d'état à venir.",
        },
        {
          type: "example",
          native: "火車就要到了。",
          romanization: "huǒchē jiù yào dào le.",
          translation: "Le train va bientôt arriver.",
          content:
            "就要...了 = équivalent de 快要...了. 就要 peut aussi s'utiliser avec un moment précis : 明天就要考試了 (demain c'est l'examen).",
        },
        {
          type: "example",
          native: "我剛到。",
          romanization: "wǒ gāng dào.",
          translation: "Je viens d'arriver.",
          content:
            "剛 + verbe = vient juste de (très récent, il y a quelques instants). 剛 se place directement avant le verbe.",
        },
        {
          type: "example",
          native: "他剛才打電話給我。",
          romanization: "tā gāngcái dǎ diànhuà gěi wǒ.",
          translation: "Il m'a appelé tout à l'heure.",
          content:
            "剛才 = tout à l'heure (un peu moins récent que 剛). 剛才 peut se placer avant le sujet ou avant le verbe.",
        },
        {
          type: "comparison",
          content:
            "剛 = à l'INSTANT (très récent, quelques secondes/minutes). 剛才 = tout à l'heure (un peu plus loin, minutes/heures). 快要/就要 = bientôt (futur immédiat). Ligne du temps : 剛才 → 剛 → [maintenant] → 快要/就要.",
        },
        {
          type: "example",
          native: "我已經吃過了。",
          romanization: "wǒ yǐjīng chī guò le.",
          translation: "J'ai déjà mangé.",
          content:
            "已經...了 = déjà (action accomplie). 已經 se place avant le verbe. Très utile pour décliner une invitation : 已經吃過了 (j'ai déjà mangé).",
        },
      ],
    },
  ],

  dialogue: {
    context: "Julian attend un ami à la gare de Taipei pour aller ensemble au marché de nuit.",
    lines: [
      {
        speaker: "Julian (au téléphone)",
        native: "你在哪裡？我已經等了二十分鐘了。",
        romanization: "nǐ zài nǎlǐ? wǒ yǐjīng děng le èrshí fēnzhōng le.",
        french: "T'es où ? J'attends depuis vingt minutes déjà.",
      },
      {
        speaker: "Ami",
        native: "不好意思！我剛出門。快要到了！",
        romanization: "bù hǎo yìsi! wǒ gāng chūmén. kuài yào dào le!",
        french: "Désolé ! Je viens de sortir de chez moi. J'arrive bientôt !",
      },
      {
        speaker: "Julian",
        native: "你正在坐捷運嗎？",
        romanization: "nǐ zhèngzài zuò jiéyùn ma?",
        french: "Tu es dans le métro la ?",
      },
      {
        speaker: "Ami",
        native: "對，還有兩站。你在做什麼呢？",
        romanization: "duì, hái yǒu liǎng zhàn. nǐ zài zuò shénme ne?",
        french: "Oui, encore deux stations. Tu fais quoi en attendant ?",
      },
      {
        speaker: "Julian",
        native: "我在看手機。剛才買了一杯珍珠奶茶。",
        romanization: "wǒ zài kàn shǒujī. gāngcái mǎi le yì bēi zhēnzhū nǎichá.",
        french: "Je regarde mon téléphone. Tout à l'heure j'ai acheté un bubble tea.",
      },
      {
        speaker: "Ami",
        native: "我來台北三個月了，還沒吃過蚵仔煎呢！今天一定要吃。",
        romanization: "wǒ lái Táiběi sān ge yuè le, hái méi chī guò ézǎijiān ne! jīntiān yídìng yào chī.",
        french: "Ça fait trois mois que je suis à Taipei, et je n'ai toujours pas mangé d'omelette aux huîtres ! Aujourd'hui il faut absolument en manger.",
      },
    ],
  },

  keyPoints: [
    "正在/在 + verbe + 呢 = action en cours (les trois formes sont interchangeables à l'oral)",
    "Verbe + 了 + durée = action terminée. Verbe + 了 + durée + 了 (double 了) = action qui CONTINUE",
    "快要/就要 + verbe + 了 = sur le point de (futur immédiat), 剛 = vient juste de (passé immédiat)",
    "剛 (à l'instant) vs 剛才 (tout à l'heure) : le premier est plus récent que le second",
  ],

  vocabulary: [
    {
      term: "正在",
      romanization: "zhèngzài",
      reading: "ㄓㄥˋ ㄗㄞˋ",
      french: "en train de",
      english: "in the process of",
      example: {
        sentence: "我正在上課。",
        romanization: "wǒ zhèngzài shàngkè.",
        translation: "Je suis en cours.",
      },
    },
    {
      term: "剛",
      romanization: "gāng",
      reading: "ㄍㄤ",
      french: "vient juste de",
      english: "just (a moment ago)",
      example: {
        sentence: "我剛到。",
        romanization: "wǒ gāng dào.",
        translation: "Je viens d'arriver.",
      },
    },
    {
      term: "剛才",
      romanization: "gāngcái",
      reading: "ㄍㄤ ㄘㄞˊ",
      french: "tout à l'heure",
      english: "just now, a moment ago",
      example: {
        sentence: "剛才誰打電話？",
        romanization: "gāngcái shéi dǎ diànhuà?",
        translation: "Qui a appelé tout à l'heure ?",
      },
    },
    {
      term: "快要",
      romanization: "kuài yào",
      reading: "ㄎㄨㄞˋ ㄧㄠˋ",
      french: "sur le point de, bientôt",
      english: "about to, soon",
      example: {
        sentence: "快要下雨了。",
        romanization: "kuài yào xiàyǔ le.",
        translation: "Il va bientôt pleuvoir.",
      },
    },
    {
      term: "就要",
      romanization: "jiù yào",
      reading: "ㄐㄧㄡˋ ㄧㄠˋ",
      french: "sur le point de (avec moment précis)",
      english: "about to (with specific time)",
      example: {
        sentence: "明天就要考試了。",
        romanization: "míngtiān jiù yào kǎoshì le.",
        translation: "Demain c'est l'examen.",
      },
    },
    {
      term: "已經",
      romanization: "yǐjīng",
      reading: "ㄧˇ ㄐㄧㄥ",
      french: "déjà",
      english: "already",
      example: {
        sentence: "我已經吃了。",
        romanization: "wǒ yǐjīng chī le.",
        translation: "J'ai déjà mangé.",
      },
    },
    {
      term: "還沒",
      romanization: "hái méi",
      reading: "ㄏㄞˊ ㄇㄟˊ",
      french: "pas encore",
      english: "not yet",
      example: {
        sentence: "我還沒吃飯。",
        romanization: "wǒ hái méi chī fàn.",
        translation: "Je n'ai pas encore mangé.",
      },
    },
    {
      term: "一直",
      romanization: "yìzhí",
      reading: "ㄧˋ ㄓˊ",
      french: "tout le temps, sans arrêt",
      english: "always, continuously",
      example: {
        sentence: "他一直在說話。",
        romanization: "tā yìzhí zài shuōhuà.",
        translation: "Il n'arrête pas de parler.",
      },
    },
    {
      term: "常常",
      romanization: "chángcháng",
      reading: "ㄔㄤˊ ㄔㄤˊ",
      french: "souvent",
      english: "often",
      example: {
        sentence: "我常常去夜市。",
        romanization: "wǒ chángcháng qù yèshì.",
        translation: "Je vais souvent au marché de nuit.",
      },
    },
    {
      term: "偶爾",
      romanization: "ǒu'ěr",
      reading: "ㄡˇ ㄦˇ",
      french: "de temps en temps",
      english: "occasionally",
      example: {
        sentence: "我偶爾會去。",
        romanization: "wǒ ǒu'ěr huì qù.",
        translation: "J'y vais de temps en temps.",
      },
    },
    {
      term: "從來",
      romanization: "cónglái",
      reading: "ㄘㄨㄥˊ ㄌㄞˊ",
      french: "jamais (+ négation)",
      english: "never (with negation)",
      example: {
        sentence: "我從來沒遲到過。",
        romanization: "wǒ cónglái méi chídào guò.",
        translation: "Je n'ai jamais été en retard.",
      },
    },
    {
      term: "終於",
      romanization: "zhōngyú",
      reading: "ㄓㄨㄥ ㄩˊ",
      french: "enfin, finalement",
      english: "finally, at last",
      example: {
        sentence: "你終於來了！",
        romanization: "nǐ zhōngyú lái le!",
        translation: "Tu es enfin la !",
      },
    },
  ],

  exercises: [
    {
      id: "unit-77-ex1",
      type: "fill-blank",
      question: "我___吃飯___。(Je suis en train de manger.)",
      correctAnswer: "正在...呢",
      options: ["正在...呢", "已經...了", "快要...了", "剛...了"],
      optionsHint: ["zhèngzài...ne", "yǐjīng...le", "kuài yào...le", "gāng...le"],
      optionsReading: ["ㄓㄥˋ ㄗㄞˋ...ㄋㄜ", "ㄧˇ ㄐㄧㄥ...ㄌㄜ", "ㄎㄨㄞˋ ㄧㄠˋ...ㄌㄜ", "ㄍㄤ...ㄌㄜ"],
      hint: "Action en cours au moment où on parle.",
    },
    {
      id: "unit-77-ex2",
      type: "comprehension",
      question: "Quelle est la différence entre 我學了三年中文 et 我學了三年了 ?",
      correctAnswer: "Avec un seul 了 c'est terminé, avec double 了 ça continue encore",
      options: [
        "Avec un seul 了 c'est terminé, avec double 了 ça continue encore",
        "Aucune différence, c'est le même sens",
        "Le premier est passé, le deuxième est futur",
        "Le premier est court, le deuxième est long",
      ],
      optionsHint: [
        "un 了 = fini, deux 了 = continue",
        "même sens",
        "passé vs futur",
        "court vs long",
      ],
      optionsReading: [
        "un ㄌㄜ = fini, deux ㄌㄜ = continue",
        "meme sens",
        "passe vs futur",
        "court vs long",
      ],
    },
    {
      id: "unit-77-ex3",
      type: "translate",
      question: "Comment dit-on « Il va bientôt pleuvoir » ?",
      correctAnswer: "快要下雨了。",
      options: [
        "快要下雨了。",
        "剛下雨了。",
        "正在下雨了。",
        "已經下雨了。",
      ],
      optionsHint: [
        "kuài yào xiàyǔ le.",
        "gāng xiàyǔ le.",
        "zhèngzài xiàyǔ le.",
        "yǐjīng xiàyǔ le.",
      ],
      optionsReading: [
        "ㄎㄨㄞˋ ㄧㄠˋ ㄒㄧㄚˋ ㄩˇ ㄌㄜ。",
        "ㄍㄤ ㄒㄧㄚˋ ㄩˇ ㄌㄜ。",
        "ㄓㄥˋ ㄗㄞˋ ㄒㄧㄚˋ ㄩˇ ㄌㄜ。",
        "ㄧˇ ㄐㄧㄥ ㄒㄧㄚˋ ㄩˇ ㄌㄜ。",
      ],
    },
    {
      id: "unit-77-ex4",
      type: "fill-blank",
      question: "我___到，你不用等。(Je viens d'arriver, pas besoin d'attendre.)",
      correctAnswer: "剛",
      options: ["剛", "剛才", "快要", "已經"],
      optionsHint: ["gāng", "gāngcái", "kuài yào", "yǐjīng"],
      optionsReading: ["ㄍㄤ", "ㄍㄤ ㄘㄞˊ", "ㄎㄨㄞˋ ㄧㄠˋ", "ㄧˇ ㄐㄧㄥ"],
      hint: "Très récent — à l'instant même.",
    },
    {
      id: "unit-77-ex5",
      type: "translate",
      question: "Comment dit-on « J'habite à Taiwan depuis deux ans » (et j'y habite toujours) ?",
      correctAnswer: "我在台灣住了兩年了。",
      options: [
        "我在台灣住了兩年了。",
        "我在台灣住了兩年。",
        "我在台灣住兩年。",
        "我住台灣兩年了。",
      ],
      optionsHint: [
        "wǒ zài Táiwān zhù le liǎng nián le.",
        "wǒ zài Táiwān zhù le liǎng nián.",
        "wǒ zài Táiwān zhù liǎng nián.",
        "wǒ zhù Táiwān liǎng nián le.",
      ],
      optionsReading: [
        "ㄨㄛˇ ㄗㄞˋ ㄊㄞˊ ㄨㄢ ㄓㄨˋ ㄌㄜ ㄌㄧㄤˇ ㄋㄧㄢˊ ㄌㄜ。",
        "ㄨㄛˇ ㄗㄞˋ ㄊㄞˊ ㄨㄢ ㄓㄨˋ ㄌㄜ ㄌㄧㄤˇ ㄋㄧㄢˊ。",
        "ㄨㄛˇ ㄗㄞˋ ㄊㄞˊ ㄨㄢ ㄓㄨˋ ㄌㄧㄤˇ ㄋㄧㄢˊ。",
        "ㄨㄛˇ ㄓㄨˋ ㄊㄞˊ ㄨㄢ ㄌㄧㄤˇ ㄋㄧㄢˊ ㄌㄜ。",
      ],
    },
    {
      id: "unit-77-ex6",
      type: "comprehension",
      question: "Quelle est la différence entre 剛 et 剛才 ?",
      correctAnswer: "剛 = à l'instant (très récent), 剛才 = tout à l'heure (un peu moins récent)",
      options: [
        "剛 = à l'instant (très récent), 剛才 = tout à l'heure (un peu moins récent)",
        "Aucune différence, les deux sont synonymes",
        "剛 est formel, 剛才 est familier",
        "剛才 = à l'instant, 剛 = tout à l'heure",
      ],
      optionsHint: [
        "gāng = instant, gāngcái = tout à l'heure",
        "synonymes",
        "gāng formel, gāngcái familier",
        "gāngcái = instant, gāng = tout à l'heure",
      ],
      optionsReading: [
        "ㄍㄤ = instant, ㄍㄤ ㄘㄞˊ = tout a l'heure",
        "synonymes",
        "ㄍㄤ formel, ㄍㄤ ㄘㄞˊ familier",
        "ㄍㄤ ㄘㄞˊ = instant, ㄍㄤ = tout a l'heure",
      ],
    },
    {
      id: "unit-77-ex7",
      type: "fill-blank",
      question: "我___沒吃飯。(Je n'ai pas encore mangé.)",
      correctAnswer: "還",
      options: ["還", "已經", "剛", "一直"],
      optionsHint: ["hái", "yǐjīng", "gāng", "yìzhí"],
      optionsReading: ["ㄏㄞˊ", "ㄧˇ ㄐㄧㄥ", "ㄍㄤ", "ㄧˋ ㄓˊ"],
      hint: "Pas encore = négation + adverbe.",
    },
    {
      id: "unit-77-ex8",
      type: "translate",
      question: "Comment dit-on « Tu es enfin la ! » ?",
      correctAnswer: "你終於來了！",
      options: [
        "你終於來了！",
        "你已經來了！",
        "你剛來了！",
        "你快要來了！",
      ],
      optionsHint: [
        "nǐ zhōngyú lái le!",
        "nǐ yǐjīng lái le!",
        "nǐ gāng lái le!",
        "nǐ kuài yào lái le!",
      ],
      optionsReading: [
        "ㄋㄧˇ ㄓㄨㄥ ㄩˊ ㄌㄞˊ ㄌㄜ！",
        "ㄋㄧˇ ㄧˇ ㄐㄧㄥ ㄌㄞˊ ㄌㄜ！",
        "ㄋㄧˇ ㄍㄤ ㄌㄞˊ ㄌㄜ！",
        "ㄋㄧˇ ㄎㄨㄞˋ ㄧㄠˋ ㄌㄞˊ ㄌㄜ！",
      ],
    },
  ],

  requiredScore: 0.6,
  prerequisites: ["unit-76"],
};
