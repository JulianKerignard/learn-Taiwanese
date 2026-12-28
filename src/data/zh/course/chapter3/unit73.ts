import type { CourseUnit } from "@/types/course";

export const unit73: CourseUnit = {
  id: "unit-73",
  number: 73,
  title: "Les compléments directionnels",
  titleNative: "趨向補語",
  chapter: 3,
  description:
    "Apprenez les compléments directionnels : 來/去 pour indiquer le mouvement vers ou loin du locuteur, les combinaisons complexes (走進來, 跑出去), et les usages figurés (想起來 = se souvenir). Le locuteur est toujours le point de référence.",
  icon: "來",

  sections: [
    {
      title: "來 et 去 : vers moi ou loin de moi",
      type: "grammar",
      content: [
        {
          type: "text",
          content:
            "En chinois, le mouvement se décrit par rapport au locuteur. 來 indique un mouvement VERS le locuteur. 去 indique un mouvement LOIN du locuteur. On combine une direction (進 entrer, 出 sortir, 上 monter, 下 descendre, 回 revenir, 過 traverser) avec 來 ou 去.",
        },
        {
          type: "example",
          native: "進來 vs 進去",
          romanization: "jìn lái vs jìn qù",
          translation: "entrer (vers ici) vs entrer (vers là-bas)",
          content:
            "進來 = entre ici (vers moi). 進去 = entre là-bas (loin de moi). La direction est la même (entrer), mais la perspective change.",
        },
        {
          type: "example",
          native: "出來 vs 出去",
          romanization: "chū lái vs chū qù",
          translation: "sortir (vers ici) vs sortir (vers là-bas)",
          content:
            "出來 = sors ici (vers moi). 出去 = sors (de chez moi, loin). « Sors de chez moi ! » = 出去！",
        },
        {
          type: "example",
          native: "上來 vs 上去",
          romanization: "shàng lái vs shàng qù",
          translation: "monter (vers ici) vs monter (vers là-haut)",
          content:
            "上來 = monte ici (je suis en haut). 上去 = monte là-haut (je suis en bas).",
        },
        {
          type: "example",
          native: "下來 vs 下去",
          romanization: "xià lái vs xià qù",
          translation: "descendre (vers ici) vs descendre (vers en bas)",
          content:
            "下來 = descends ici (je suis en bas). 下去 = descends (je suis en haut).",
        },
        {
          type: "example",
          native: "回來 vs 回去",
          romanization: "huí lái vs huí qù",
          translation: "revenir (vers ici) vs retourner (vers là-bas)",
          content:
            "回來 = revenir (vers le lieu où je suis). 回去 = retourner (vers un autre lieu). 你什麼時候回來？ (Tu reviens quand ?)",
        },
        {
          type: "example",
          native: "過來 vs 過去",
          romanization: "guò lái vs guò qù",
          translation: "venir (vers ici) vs aller (vers là-bas)",
          content:
            "過來 = viens ici (traverse vers moi). 過去 = va là-bas (traverse loin de moi). 你過來一下！ (Viens ici un instant !)",
        },
        {
          type: "tip",
          content:
            "Le locuteur est TOUJOURS le point de référence. Si je suis dans la maison et que tu es dehors : 進來 (entre vers moi). Si je suis dehors et que tu es dans la maison : 出來 (sors vers moi).",
        },
      ],
    },
    {
      title: "Combinaisons complexes",
      type: "grammar",
      content: [
        {
          type: "text",
          content:
            "On peut combiner un verbe d'action + une direction + 來/去 pour créer des descriptions de mouvement très précises. Structure : Verbe + Direction + 來/去. Le verbe décrit comment on bouge, la direction indique où, et 來/去 indique par rapport à qui.",
        },
        {
          type: "example",
          native: "走進來",
          romanization: "zǒu jìn lái",
          translation: "marcher pour entrer ici",
          content:
            "走 (marcher) + 進 (entrer) + 來 (vers moi). Quelqu'un marche et entre dans la pièce où je suis.",
        },
        {
          type: "example",
          native: "跑出去",
          romanization: "pǎo chū qù",
          translation: "courir pour sortir (loin de moi)",
          content:
            "跑 (courir) + 出 (sortir) + 去 (loin de moi). Quelqu'un court et sort de l'endroit où je suis.",
        },
        {
          type: "example",
          native: "拿上來",
          romanization: "ná shàng lái",
          translation: "prendre et monter (vers moi)",
          content:
            "拿 (prendre) + 上 (monter) + 來 (vers moi). Quelqu'un prend un objet et le monte jusqu'à moi (je suis en haut).",
        },
        {
          type: "example",
          native: "帶回去",
          romanization: "dài huí qù",
          translation: "emporter en repartant",
          content:
            "帶 (apporter) + 回 (retourner) + 去 (loin de moi). Emporter quelque chose en retournant là-bas.",
        },
        {
          type: "example",
          native: "搬進來",
          romanization: "bān jìn lái",
          translation: "déménager pour entrer ici",
          content:
            "搬 (déménager/porter) + 進 (entrer) + 來 (vers moi). Porter quelque chose de lourd pour l'amener à l'intérieur.",
        },
        {
          type: "warning",
          content:
            "Quand il y a un lieu après le verbe directionnel, il se place ENTRE la direction et 來/去 : 走進教室來 (marcher pour entrer dans la salle de classe vers ici). Le lieu s'insère dans la structure.",
        },
      ],
    },
    {
      title: "Usages figurés",
      type: "grammar",
      content: [
        {
          type: "text",
          content:
            "Beaucoup de compléments directionnels ont des sens figurés (abstraits) en plus de leur sens physique. Ces usages sont extrêmement courants dans la conversation quotidienne.",
        },
        {
          type: "example",
          native: "想起來",
          romanization: "xiǎng qǐ lái",
          translation: "se souvenir soudain",
          content:
            "想 (penser) + 起來 (se lever). Image : un souvenir « se lève » dans l'esprit. 我想起來了！ (Ça y est, je me souviens !)",
        },
        {
          type: "example",
          native: "看出來",
          romanization: "kàn chū lái",
          translation: "réaliser en regardant, deviner",
          content:
            "看 (regarder) + 出來 (sortir vers ici). Image : la vérité « sort » de ce qu'on regarde. 我看出來他不開心。 (J'ai remarqué qu'il n'est pas content.)",
        },
        {
          type: "example",
          native: "說下去",
          romanization: "shuō xià qù",
          translation: "continuer à parler",
          content:
            "說 (parler) + 下去 (descendre). Image : la parole « continue vers le bas », donc continue. 請你說下去。 (Continue, s'il te plaît.)",
        },
        {
          type: "example",
          native: "冷起來",
          romanization: "lěng qǐ lái",
          translation: "commencer à faire froid",
          content:
            "冷 (froid) + 起來 (se lever). 起來 avec un adjectif = commencer à devenir. 天氣冷起來了。 (Il commence à faire froid.)",
        },
        {
          type: "tip",
          content:
            "起來 figuré = commencer à, se mettre à. 下去 figuré = continuer à. Ce sont les deux usages figurés les plus fréquents. 笑起來 (se mettre à rire), 住下去 (continuer à habiter).",
        },
      ],
    },
  ],

  dialogue: {
    context: "Julian déménage dans un nouvel appartement à Taipei. Son ami taiwanais l'aide.",
    lines: [
      {
        speaker: "Ami",
        native: "這個箱子，搬上去還是搬下來？",
        romanization: "zhège xiāngzi, bān shàng qù háishì bān xià lái?",
        french: "Cette boîte, on la monte ou on la descend ?",
      },
      {
        speaker: "Julian",
        native: "搬上去，放在二樓的房間。",
        romanization: "bān shàng qù, fàng zài èr lóu de fángjiān.",
        french: "Monte-la, pose-la dans la chambre au deuxième étage.",
      },
      {
        speaker: "Ami",
        native: "好。你的貓跑出去了！",
        romanization: "hǎo. nǐ de māo pǎo chū qù le!",
        french: "OK. Ton chat s'est enfui dehors !",
      },
      {
        speaker: "Julian",
        native: "啊！你可以把牠帶回來嗎？",
        romanization: "a! nǐ kěyǐ bǎ tā dài huí lái ma?",
        french: "Ah ! Tu peux le ramener ?",
      },
      {
        speaker: "Ami",
        native: "牠跑進去隔壁的院子了。我過去看看。",
        romanization: "tā pǎo jìn qù gébì de yuànzi le. wǒ guò qù kànkan.",
        french: "Il a couru dans le jardin du voisin. J'y vais voir.",
      },
      {
        speaker: "Julian",
        native: "我想起來了，牠喜歡那邊的花園！",
        romanization: "wǒ xiǎng qǐ lái le, tā xǐhuān nàbiān de huāyuán!",
        french: "Ah oui, je me souviens, il aime le jardin là-bas !",
      },
    ],
  },

  keyPoints: [
    "來 = mouvement vers le locuteur, 去 = mouvement loin du locuteur — le locuteur est toujours le point de référence",
    "Structure combinée : Verbe + Direction + 來/去 (走進來 = marcher pour entrer vers ici)",
    "起來 figuré = commencer à / se souvenir (想起來), 下去 figuré = continuer à (說下去)",
    "Le lieu se place entre la direction et 來/去 : 走進教室來 (entrer dans la classe vers ici)",
  ],

  vocabulary: [
    {
      term: "進來",
      romanization: "jìn lái",
      reading: "ㄐㄧㄣˋ ㄌㄞˊ",
      french: "entrer (vers ici)",
      english: "to come in",
      example: {
        sentence: "請進來！",
        romanization: "qǐng jìn lái!",
        translation: "Entrez, s'il vous plaît !",
      },
    },
    {
      term: "出去",
      romanization: "chū qù",
      reading: "ㄔㄨ ㄑㄩˋ",
      french: "sortir (loin d'ici)",
      english: "to go out",
      example: {
        sentence: "我想出去走走。",
        romanization: "wǒ xiǎng chū qù zǒuzou.",
        translation: "Je voudrais sortir me promener.",
      },
    },
    {
      term: "上來",
      romanization: "shàng lái",
      reading: "ㄕㄤˋ ㄌㄞˊ",
      french: "monter (vers ici)",
      english: "to come up",
      example: {
        sentence: "你上來吧！",
        romanization: "nǐ shàng lái ba!",
        translation: "Monte !",
      },
    },
    {
      term: "下去",
      romanization: "xià qù",
      reading: "ㄒㄧㄚˋ ㄑㄩˋ",
      french: "descendre (loin d'ici) / continuer",
      english: "to go down / to continue",
      example: {
        sentence: "請說下去。",
        romanization: "qǐng shuō xià qù.",
        translation: "Continue, s'il te plaît.",
      },
    },
    {
      term: "回來",
      romanization: "huí lái",
      reading: "ㄏㄨㄟˊ ㄌㄞˊ",
      french: "revenir (vers ici)",
      english: "to come back",
      example: {
        sentence: "你什麼時候回來？",
        romanization: "nǐ shénme shíhòu huí lái?",
        translation: "Tu reviens quand ?",
      },
    },
    {
      term: "過去",
      romanization: "guò qù",
      reading: "ㄍㄨㄛˋ ㄑㄩˋ",
      french: "aller (vers là-bas) / le passé",
      english: "to go over / the past",
      example: {
        sentence: "我過去看看。",
        romanization: "wǒ guò qù kànkan.",
        translation: "Je vais aller voir.",
      },
    },
    {
      term: "起來",
      romanization: "qǐ lái",
      reading: "ㄑㄧˇ ㄌㄞˊ",
      french: "se lever / commencer à",
      english: "to get up / to start (doing)",
      example: {
        sentence: "他笑起來了。",
        romanization: "tā xiào qǐ lái le.",
        translation: "Il s'est mis à rire.",
      },
    },
    {
      term: "下來",
      romanization: "xià lái",
      reading: "ㄒㄧㄚˋ ㄌㄞˊ",
      french: "descendre (vers ici)",
      english: "to come down",
      example: {
        sentence: "你可以下來嗎？",
        romanization: "nǐ kěyǐ xià lái ma?",
        translation: "Tu peux descendre ?",
      },
    },
    {
      term: "過來",
      romanization: "guò lái",
      reading: "ㄍㄨㄛˋ ㄌㄞˊ",
      french: "venir (vers ici)",
      english: "to come over",
      example: {
        sentence: "你過來一下！",
        romanization: "nǐ guò lái yíxià!",
        translation: "Viens ici un instant !",
      },
    },
    {
      term: "回去",
      romanization: "huí qù",
      reading: "ㄏㄨㄟˊ ㄑㄩˋ",
      french: "retourner (loin d'ici)",
      english: "to go back",
      example: {
        sentence: "我要回去了。",
        romanization: "wǒ yào huí qù le.",
        translation: "Je dois rentrer.",
      },
    },
    {
      term: "出來",
      romanization: "chū lái",
      reading: "ㄔㄨ ㄌㄞˊ",
      french: "sortir (vers ici) / apparaître",
      english: "to come out",
      example: {
        sentence: "太陽出來了！",
        romanization: "tàiyáng chū lái le!",
        translation: "Le soleil est sorti !",
      },
    },
    {
      term: "進去",
      romanization: "jìn qù",
      reading: "ㄐㄧㄣˋ ㄑㄩˋ",
      french: "entrer (loin d'ici)",
      english: "to go in",
      example: {
        sentence: "他走進去了。",
        romanization: "tā zǒu jìn qù le.",
        translation: "Il est entré (à l'intérieur).",
      },
    },
  ],

  exercises: [
    {
      id: "unit-73-ex1",
      type: "fill-blank",
      question: "請___！(Entrez, s'il vous plaît ! — je suis à l'intérieur)",
      correctAnswer: "進來",
      options: ["進來", "進去", "出來", "出去"],
      optionsHint: ["jìn lái", "jìn qù", "chū lái", "chū qù"],
      optionsReading: ["ㄐㄧㄣˋ ㄌㄞˊ", "ㄐㄧㄣˋ ㄑㄩˋ", "ㄔㄨ ㄌㄞˊ", "ㄔㄨ ㄑㄩˋ"],
      hint: "Le locuteur est à l'intérieur, donc le mouvement va VERS lui.",
    },
    {
      id: "unit-73-ex2",
      type: "comprehension",
      question: "Si je suis en bas et que je dis à quelqu'un de monter, je dis :",
      correctAnswer: "上去 — monter vers là-haut (je suis en bas)",
      options: [
        "上來 — monter vers moi (je suis en haut)",
        "上去 — monter vers là-haut (je suis en bas)",
        "下來 — descendre vers moi",
        "下去 — descendre vers là-bas",
      ],
      optionsHint: [
        "shàng lái — monter vers moi",
        "shàng qù — monter vers là-haut",
        "xià lái — descendre vers moi",
        "xià qù — descendre vers là-bas",
      ],
      optionsReading: [
        "ㄕㄤˋ ㄌㄞˊ — monter vers moi",
        "ㄕㄤˋ ㄑㄩˋ — monter la-haut",
        "ㄒㄧㄚˋ ㄌㄞˊ — descendre vers moi",
        "ㄒㄧㄚˋ ㄑㄩˋ — descendre la-bas",
      ],
    },
    {
      id: "unit-73-ex3",
      type: "translate",
      question: "Comment dit-on « Le chat a couru dehors » (je suis à l'intérieur) ?",
      correctAnswer: "貓跑出去了。",
      options: ["貓跑出去了。", "貓跑出來了。", "貓跑進去了。", "貓出去跑了。"],
      optionsHint: [
        "māo pǎo chū qù le.",
        "māo pǎo chū lái le.",
        "māo pǎo jìn qù le.",
        "māo chū qù pǎo le.",
      ],
      optionsReading: [
        "ㄇㄠ ㄆㄠˇ ㄔㄨ ㄑㄩˋ ㄌㄜ。",
        "ㄇㄠ ㄆㄠˇ ㄔㄨ ㄌㄞˊ ㄌㄜ。",
        "ㄇㄠ ㄆㄠˇ ㄐㄧㄣˋ ㄑㄩˋ ㄌㄜ。",
        "ㄇㄠ ㄔㄨ ㄑㄩˋ ㄆㄠˇ ㄌㄜ。",
      ],
    },
    {
      id: "unit-73-ex4",
      type: "fill-blank",
      question: "我想___了，他叫王先生！(Ça y est, je me souviens !)",
      correctAnswer: "起來",
      options: ["起來", "出來", "下去", "回來"],
      optionsHint: ["qǐ lái", "chū lái", "xià qù", "huí lái"],
      optionsReading: ["ㄑㄧˇ ㄌㄞˊ", "ㄔㄨ ㄌㄞˊ", "ㄒㄧㄚˋ ㄑㄩˋ", "ㄏㄨㄟˊ ㄌㄞˊ"],
      hint: "想 + ? = se souvenir soudain (sens figuré).",
    },
    {
      id: "unit-73-ex5",
      type: "translate",
      question: "Comment dit-on « Tu reviens quand ? » ?",
      correctAnswer: "你什麼時候回來？",
      options: [
        "你什麼時候回來？",
        "你什麼時候回去？",
        "你什麼時候過來？",
        "你什麼時候出去？",
      ],
      optionsHint: [
        "nǐ shénme shíhòu huí lái?",
        "nǐ shénme shíhòu huí qù?",
        "nǐ shénme shíhòu guò lái?",
        "nǐ shénme shíhòu chū qù?",
      ],
      optionsReading: [
        "ㄋㄧˇ ㄕㄣˊ ㄇㄜ ㄕˊ ㄏㄡˋ ㄏㄨㄟˊ ㄌㄞˊ？",
        "ㄋㄧˇ ㄕㄣˊ ㄇㄜ ㄕˊ ㄏㄡˋ ㄏㄨㄟˊ ㄑㄩˋ？",
        "ㄋㄧˇ ㄕㄣˊ ㄇㄜ ㄕˊ ㄏㄡˋ ㄍㄨㄛˋ ㄌㄞˊ？",
        "ㄋㄧˇ ㄕㄣˊ ㄇㄜ ㄕˊ ㄏㄡˋ ㄔㄨ ㄑㄩˋ？",
      ],
    },
    {
      id: "unit-73-ex6",
      type: "comprehension",
      question: "Que signifie 說下去 ?",
      correctAnswer: "Continuer à parler (sens figuré de 下去)",
      options: [
        "Continuer à parler (sens figuré de 下去)",
        "Parler en descendant",
        "Arrêter de parler",
        "Parler plus bas",
      ],
      optionsHint: [
        "shuō xià qù — continuer",
        "shuō xià qù — descendre",
        "shuō xià qù — arrêter",
        "shuō xià qù — plus bas",
      ],
      optionsReading: [
        "ㄕㄨㄛ ㄒㄧㄚˋ ㄑㄩˋ — continuer",
        "ㄕㄨㄛ ㄒㄧㄚˋ ㄑㄩˋ — descendre",
        "ㄕㄨㄛ ㄒㄧㄚˋ ㄑㄩˋ — arreter",
        "ㄕㄨㄛ ㄒㄧㄚˋ ㄑㄩˋ — plus bas",
      ],
    },
    {
      id: "unit-73-ex7",
      type: "fill-blank",
      question: "他走___教室___了。(Il est entré dans la salle de classe en marchant — je suis dans la classe.)",
      correctAnswer: "進...來",
      options: ["進...來", "進...去", "出...來", "出...去"],
      optionsHint: ["jìn...lái", "jìn...qù", "chū...lái", "chū...qù"],
      optionsReading: ["ㄐㄧㄣˋ...ㄌㄞˊ", "ㄐㄧㄣˋ...ㄑㄩˋ", "ㄔㄨ...ㄌㄞˊ", "ㄔㄨ...ㄑㄩˋ"],
      hint: "Le locuteur est dans la classe, donc le mouvement va vers lui.",
    },
    {
      id: "unit-73-ex8",
      type: "translate",
      question: "Comment dit-on « Il commence à faire froid » ?",
      correctAnswer: "天氣冷起來了。",
      options: [
        "天氣冷起來了。",
        "天氣冷下去了。",
        "天氣冷出來了。",
        "天氣冷回來了。",
      ],
      optionsHint: [
        "tiānqì lěng qǐ lái le.",
        "tiānqì lěng xià qù le.",
        "tiānqì lěng chū lái le.",
        "tiānqì lěng huí lái le.",
      ],
      optionsReading: [
        "ㄊㄧㄢ ㄑㄧˋ ㄌㄥˇ ㄑㄧˇ ㄌㄞˊ ㄌㄜ。",
        "ㄊㄧㄢ ㄑㄧˋ ㄌㄥˇ ㄒㄧㄚˋ ㄑㄩˋ ㄌㄜ。",
        "ㄊㄧㄢ ㄑㄧˋ ㄌㄥˇ ㄔㄨ ㄌㄞˊ ㄌㄜ。",
        "ㄊㄧㄢ ㄑㄧˋ ㄌㄥˇ ㄏㄨㄟˊ ㄌㄞˊ ㄌㄜ。",
      ],
    },
  ],

  requiredScore: 0.6,
  prerequisites: ["unit-72"],
};
