import type { CourseUnit } from "@/types/course";

export const unit72: CourseUnit = {
  id: "unit-72",
  number: 72,
  title: "Les compléments de résultat",
  titleNative: "結果補語",
  chapter: 3,
  description:
    "Découvrez les compléments de résultat : comment le chinois exprime non seulement l'action, mais son résultat. 看到 (voir → apercevoir), 聽懂 (écouter → comprendre), 找到 (chercher → trouver). Puis les formes potentielles V得/V不 pour dire si on PEUT obtenir le résultat.",
  icon: "完",

  sections: [
    {
      title: "Verbe + résultat = action accomplie",
      type: "grammar",
      content: [
        {
          type: "text",
          content:
            "En chinois, un verbe seul ne dit pas si l'action a réussi. 看 signifie « regarder », mais pas « avoir vu ». Pour exprimer le résultat de l'action, on ajoute un complément de résultat directement après le verbe. C'est un concept fondamental qui n'existe pas en français.",
        },
        {
          type: "example",
          native: "看到",
          romanization: "kàn dào",
          translation: "voir (regarder + atteindre = apercevoir)",
          content:
            "看 (regarder) + 到 (atteindre) = avoir effectivement vu. 到 comme résultatif indique que l'action a atteint son but.",
        },
        {
          type: "example",
          native: "聽懂",
          romanization: "tīng dǒng",
          translation: "comprendre (écouter + comprendre)",
          content:
            "聽 (écouter) + 懂 (comprendre) = avoir compris ce qu'on écoutait. Sans 懂, on dit juste qu'on a écouté, pas qu'on a compris.",
        },
        {
          type: "example",
          native: "做完",
          romanization: "zuò wán",
          translation: "finir de faire (faire + terminer)",
          content:
            "做 (faire) + 完 (finir) = avoir terminé de faire. 完 indique l'achèvement complet de l'action.",
        },
        {
          type: "example",
          native: "找到",
          romanization: "zhǎo dào",
          translation: "trouver (chercher + atteindre)",
          content:
            "找 (chercher) + 到 (atteindre) = avoir trouvé. En chinois, « chercher » et « trouver » sont deux mots différents — 找 vs 找到.",
        },
        {
          type: "example",
          native: "學會",
          romanization: "xué huì",
          translation: "maîtriser (apprendre + savoir faire)",
          content:
            "學 (étudier) + 會 (savoir) = avoir appris au point de maîtriser. 學了 = j'ai étudié. 學會了 = j'ai appris et je sais le faire.",
        },
        {
          type: "example",
          native: "買到",
          romanization: "mǎi dào",
          translation: "réussir à acheter (acheter + atteindre)",
          content:
            "買 (acheter) + 到 (atteindre) = avoir réussi à acheter. Utile quand quelque chose est rare ou difficile à obtenir.",
        },
        {
          type: "warning",
          content:
            "Le complément de résultat dit SI l'action a réussi, pas juste qu'elle a eu lieu. 我找了 = j'ai cherché (peut-être sans succès). 我找到了 = j'ai trouvé (succès confirmé).",
        },
      ],
    },
    {
      title: "Les formes potentielles V得/V不",
      type: "grammar",
      content: [
        {
          type: "text",
          content:
            "Pour exprimer si on PEUT ou NE PEUT PAS obtenir le résultat d'une action, on insère 得 (peut) ou 不 (ne peut pas) entre le verbe et le complément. C'est DIFFÉRENT de 可以/能 — ici on parle de la capacité intrinsèque liée au résultat, pas de la permission.",
        },
        {
          type: "example",
          native: "看得到 vs 看不到",
          romanization: "kàn de dào vs kàn bú dào",
          translation: "peut voir vs ne peut pas voir",
          content:
            "看得到 = on peut voir (le résultat « voir » est atteignable). 看不到 = on ne peut pas voir (trop loin, caché, etc.).",
        },
        {
          type: "example",
          native: "聽得懂 vs 聽不懂",
          romanization: "tīng de dǒng vs tīng bù dǒng",
          translation: "peut comprendre vs ne peut pas comprendre",
          content:
            "聽得懂 = on peut comprendre (la langue, le dialecte). 聽不懂 = on ne comprend pas. Phrase de survie à Taiwan !",
        },
        {
          type: "example",
          native: "做得完 vs 做不完",
          romanization: "zuò de wán vs zuò bù wán",
          translation: "peut finir vs ne peut pas finir",
          content:
            "做得完 = faisable dans le temps imparti. 做不完 = impossible à terminer (trop de travail, pas assez de temps).",
        },
        {
          type: "comparison",
          content:
            "能看到 (capacité/permission de voir) vs 看得到 (le résultat « voir » est possible). 能 porte sur la capacité générale ou la permission. V得 porte sur la possibilité d'obtenir le résultat spécifique. En pratique, ils se recoupent souvent, mais V得/V不 est plus naturel en chinois courant.",
        },
        {
          type: "tip",
          content:
            "La forme négative V不 est BEAUCOUP plus courante que la forme positive V得 dans la conversation quotidienne. On dit plus souvent « je ne comprends pas » (聽不懂) que « je comprends » (聽得懂).",
        },
      ],
    },
    {
      title: "Dans la vie quotidienne à Taiwan",
      type: "practice",
      content: [
        {
          type: "text",
          content:
            "Les compléments de résultat et leurs formes potentielles sont partout dans la vie à Taiwan. Voici des situations concrètes que vous rencontrerez forcément.",
        },
        {
          type: "example",
          native: "不好意思，我聽不懂，可以說慢一點嗎？",
          romanization: "bù hǎo yìsi, wǒ tīng bù dǒng, kěyǐ shuō màn yìdiǎn ma?",
          translation: "Excusez-moi, je ne comprends pas, pouvez-vous parler plus lentement ?",
          content:
            "Au restaurant ou dans un magasin, 聽不懂 est votre meilleur ami. Les Taiwanais parleront alors plus lentement ou utiliseront des gestes.",
        },
        {
          type: "example",
          native: "我找不到公車站。",
          romanization: "wǒ zhǎo bú dào gōngchē zhàn.",
          translation: "Je ne trouve pas l'arrêt de bus.",
          content:
            "找不到 — quand vous cherchez quelque chose sans succès. Très utile pour demander de l'aide dans la rue.",
        },
        {
          type: "example",
          native: "那個演唱會的票買不到了。",
          romanization: "nà ge yǎnchànghuì de piào mǎi bú dào le.",
          translation: "Les billets de ce concert, on ne peut plus les acheter.",
          content:
            "買不到 — quand un produit est en rupture de stock ou sold out. Fréquent pour les concerts et spectacles populaires à Taiwan.",
        },
        {
          type: "example",
          native: "你看得到那個招牌嗎？",
          romanization: "nǐ kàn de dào nà ge zhāopái ma?",
          translation: "Tu arrives à voir cette enseigne ?",
          content:
            "看得到 en question — pour demander si quelqu'un peut voir quelque chose au loin.",
        },
        {
          type: "example",
          native: "這本書我看不懂。",
          romanization: "zhè běn shū wǒ kàn bù dǒng.",
          translation: "Ce livre, je ne le comprends pas (en le lisant).",
          content:
            "看不懂 = lire sans comprendre. Notez la différence avec 聽不懂 (écouter sans comprendre).",
        },
      ],
    },
  ],

  dialogue: {
    context: "Julian cherche un restaurant recommandé par un ami, près de la gare de Taipei.",
    lines: [
      {
        speaker: "Julian",
        native: "不好意思，我找不到這家餐廳。",
        romanization: "bù hǎo yìsi, wǒ zhǎo bú dào zhè jiā cāntīng.",
        french: "Excusez-moi, je n'arrive pas à trouver ce restaurant.",
      },
      {
        speaker: "Passant",
        native: "你看得到那個紅色的招牌嗎？",
        romanization: "nǐ kàn de dào nà ge hóngsè de zhāopái ma?",
        french: "Tu vois l'enseigne rouge là-bas ?",
      },
      {
        speaker: "Julian",
        native: "看到了！謝謝。他們的菜單我看不懂。",
        romanization: "kàn dào le! xièxie. tāmen de càidān wǒ kàn bù dǒng.",
        french: "Je la vois ! Merci. Leur menu, je ne le comprends pas.",
      },
      {
        speaker: "Passant",
        native: "沒關係，你可以看照片。你聽得懂中文嗎？",
        romanization: "méi guānxì, nǐ kěyǐ kàn zhàopiàn. nǐ tīng de dǒng zhōngwén ma?",
        french: "Pas grave, tu peux regarder les photos. Tu comprends le chinois ?",
      },
      {
        speaker: "Julian",
        native: "說慢一點的話，聽得懂一點點。",
        romanization: "shuō màn yìdiǎn de huà, tīng de dǒng yìdiǎndiǎn.",
        french: "Si on parle lentement, je comprends un petit peu.",
      },
      {
        speaker: "Passant",
        native: "你的中文學得很好！加油！",
        romanization: "nǐ de zhōngwén xué de hěn hǎo! jiāyóu!",
        french: "Tu as bien appris le chinois ! Courage !",
      },
    ],
  },

  keyPoints: [
    "Le complément de résultat (V+R) indique si l'action a atteint son résultat : 找到 = chercher et trouver, 找 seul = juste chercher",
    "La forme potentielle V得R / V不R exprime si le résultat est possible ou non : 看得到 (peut voir) vs 看不到 (ne peut pas voir)",
    "V得/V不 est différent de 能/可以 — il porte sur la possibilité du résultat, pas sur la permission",
    "聽不懂 et 看不懂 sont les phrases de survie les plus utiles pour un débutant à Taiwan",
  ],

  vocabulary: [
    {
      term: "看到",
      romanization: "kàn dào",
      reading: "ㄎㄢˋ ㄉㄠˋ",
      french: "voir, apercevoir",
      english: "to see, to catch sight of",
      example: {
        sentence: "我看到他了。",
        romanization: "wǒ kàn dào tā le.",
        translation: "Je l'ai vu.",
      },
    },
    {
      term: "聽懂",
      romanization: "tīng dǒng",
      reading: "ㄊㄧㄥ ㄉㄨㄥˇ",
      french: "comprendre (en écoutant)",
      english: "to understand (by listening)",
      example: {
        sentence: "你聽懂了嗎？",
        romanization: "nǐ tīng dǒng le ma?",
        translation: "Tu as compris ?",
      },
    },
    {
      term: "做完",
      romanization: "zuò wán",
      reading: "ㄗㄨㄛˋ ㄨㄢˊ",
      french: "finir de faire",
      english: "to finish doing",
      example: {
        sentence: "作業做完了嗎？",
        romanization: "zuòyè zuò wán le ma?",
        translation: "Tu as fini tes devoirs ?",
      },
    },
    {
      term: "找到",
      romanization: "zhǎo dào",
      reading: "ㄓㄠˇ ㄉㄠˋ",
      french: "trouver",
      english: "to find",
      example: {
        sentence: "你找到了嗎？",
        romanization: "nǐ zhǎo dào le ma?",
        translation: "Tu l'as trouvé ?",
      },
    },
    {
      term: "學會",
      romanization: "xué huì",
      reading: "ㄒㄩㄝˊ ㄏㄨㄟˋ",
      french: "maîtriser, apprendre à faire",
      english: "to master, to learn to do",
      example: {
        sentence: "我學會騎腳踏車了。",
        romanization: "wǒ xué huì qí jiǎotàchē le.",
        translation: "J'ai appris à faire du vélo.",
      },
    },
    {
      term: "買到",
      romanization: "mǎi dào",
      reading: "ㄇㄞˇ ㄉㄠˋ",
      french: "réussir à acheter",
      english: "to manage to buy",
      example: {
        sentence: "票買到了！",
        romanization: "piào mǎi dào le!",
        translation: "J'ai réussi à acheter les billets !",
      },
    },
    {
      term: "想到",
      romanization: "xiǎng dào",
      reading: "ㄒㄧㄤˇ ㄉㄠˋ",
      french: "penser à, avoir l'idée",
      english: "to think of, to come up with",
      example: {
        sentence: "我想到一個辦法。",
        romanization: "wǒ xiǎng dào yí ge bànfǎ.",
        translation: "J'ai pensé à une solution.",
      },
    },
    {
      term: "記住",
      romanization: "jì zhù",
      reading: "ㄐㄧˋ ㄓㄨˋ",
      french: "retenir, mémoriser",
      english: "to remember, to memorize",
      example: {
        sentence: "你記住了嗎？",
        romanization: "nǐ jì zhù le ma?",
        translation: "Tu t'en souviens ?",
      },
    },
    {
      term: "看懂",
      romanization: "kàn dǒng",
      reading: "ㄎㄢˋ ㄉㄨㄥˇ",
      french: "comprendre (en lisant)",
      english: "to understand (by reading)",
      example: {
        sentence: "這個字你看懂嗎？",
        romanization: "zhège zì nǐ kàn dǒng ma?",
        translation: "Tu comprends ce caractère ?",
      },
    },
    {
      term: "聽到",
      romanization: "tīng dào",
      reading: "ㄊㄧㄥ ㄉㄠˋ",
      french: "entendre",
      english: "to hear",
      example: {
        sentence: "你聽到了嗎？",
        romanization: "nǐ tīng dào le ma?",
        translation: "Tu as entendu ?",
      },
    },
    {
      term: "吃完",
      romanization: "chī wán",
      reading: "ㄔ ㄨㄢˊ",
      french: "finir de manger",
      english: "to finish eating",
      example: {
        sentence: "吃完了，我們走吧。",
        romanization: "chī wán le, wǒmen zǒu ba.",
        translation: "On a fini de manger, allons-y.",
      },
    },
    {
      term: "寫完",
      romanization: "xiě wán",
      reading: "ㄒㄧㄝˇ ㄨㄢˊ",
      french: "finir d'écrire",
      english: "to finish writing",
      example: {
        sentence: "信寫完了。",
        romanization: "xìn xiě wán le.",
        translation: "La lettre est finie.",
      },
    },
    {
      term: "拿到",
      romanization: "ná dào",
      reading: "ㄋㄚˊ ㄉㄠˋ",
      french: "obtenir, recevoir",
      english: "to get, to obtain",
      example: {
        sentence: "我拿到簽證了。",
        romanization: "wǒ ná dào qiānzhèng le.",
        translation: "J'ai obtenu mon visa.",
      },
    },
    {
      term: "睡著",
      romanization: "shuì zháo",
      reading: "ㄕㄨㄟˋ ㄓㄠˊ",
      french: "s'endormir",
      english: "to fall asleep",
      example: {
        sentence: "小孩睡著了。",
        romanization: "xiǎohái shuì zháo le.",
        translation: "L'enfant s'est endormi.",
      },
    },
    {
      term: "看清楚",
      romanization: "kàn qīngchǔ",
      reading: "ㄎㄢˋ ㄑㄧㄥ ㄔㄨˇ",
      french: "voir clairement",
      english: "to see clearly",
      example: {
        sentence: "你看清楚了嗎？",
        romanization: "nǐ kàn qīngchǔ le ma?",
        translation: "Tu as bien vu ?",
      },
    },
  ],

  exercises: [
    {
      id: "unit-72-ex1",
      type: "fill-blank",
      question: "我___了他，他在那邊。(Je l'ai vu, il est là-bas.)",
      correctAnswer: "看到",
      options: ["看到", "看見", "找到", "聽到"],
      optionsHint: ["kàn dào", "kàn jiàn", "zhǎo dào", "tīng dào"],
      optionsReading: ["ㄎㄢˋ ㄉㄠˋ", "ㄎㄢˋ ㄐㄧㄢˋ", "ㄓㄠˇ ㄉㄠˋ", "ㄊㄧㄥ ㄉㄠˋ"],
      hint: "Regarder + atteindre = avoir vu.",
    },
    {
      id: "unit-72-ex2",
      type: "comprehension",
      question: "Quelle est la différence entre 找 et 找到 ?",
      correctAnswer: "找 = chercher (sans résultat garanti), 找到 = trouver (succès)",
      options: [
        "找 = chercher (sans résultat garanti), 找到 = trouver (succès)",
        "找 = trouver, 找到 = chercher longtemps",
        "找 est poli, 找到 est familier",
        "Aucune différence, les deux sont synonymes",
      ],
      optionsHint: [
        "zhǎo = chercher, zhǎo dào = trouver",
        "zhǎo = trouver, zhǎo dào = chercher longtemps",
        "zhǎo poli, zhǎo dào familier",
        "synonymes",
      ],
      optionsReading: [
        "ㄓㄠˇ = chercher, ㄓㄠˇ ㄉㄠˋ = trouver",
        "ㄓㄠˇ = trouver, ㄓㄠˇ ㄉㄠˋ = chercher longtemps",
        "ㄓㄠˇ poli, ㄓㄠˇ ㄉㄠˋ familier",
        "synonymes",
      ],
    },
    {
      id: "unit-72-ex3",
      type: "translate",
      question: "Comment dit-on « Je ne comprends pas (en écoutant) » ?",
      correctAnswer: "我聽不懂。",
      options: ["我聽不懂。", "我不聽懂。", "我沒聽懂。", "我聽不到。"],
      optionsHint: [
        "wǒ tīng bù dǒng.",
        "wǒ bù tīng dǒng.",
        "wǒ méi tīng dǒng.",
        "wǒ tīng bú dào.",
      ],
      optionsReading: [
        "ㄨㄛˇ ㄊㄧㄥ ㄅㄨˋ ㄉㄨㄥˇ。",
        "ㄨㄛˇ ㄅㄨˋ ㄊㄧㄥ ㄉㄨㄥˇ。",
        "ㄨㄛˇ ㄇㄟˊ ㄊㄧㄥ ㄉㄨㄥˇ。",
        "ㄨㄛˇ ㄊㄧㄥ ㄅㄨˊ ㄉㄠˋ。",
      ],
    },
    {
      id: "unit-72-ex4",
      type: "fill-blank",
      question: "作業做___了嗎？(Tu as fini tes devoirs ?)",
      correctAnswer: "完",
      options: ["完", "到", "好", "懂"],
      optionsHint: ["wán", "dào", "hǎo", "dǒng"],
      optionsReading: ["ㄨㄢˊ", "ㄉㄠˋ", "ㄏㄠˇ", "ㄉㄨㄥˇ"],
      hint: "Le résultat est l'achèvement complet.",
    },
    {
      id: "unit-72-ex5",
      type: "translate",
      question: "Comment dit-on « Je ne trouve pas l'arrêt de bus » ?",
      correctAnswer: "我找不到公車站。",
      options: [
        "我找不到公車站。",
        "我不找公車站。",
        "我沒找公車站。",
        "我找到不公車站。",
      ],
      optionsHint: [
        "wǒ zhǎo bú dào gōngchē zhàn.",
        "wǒ bù zhǎo gōngchē zhàn.",
        "wǒ méi zhǎo gōngchē zhàn.",
        "wǒ zhǎo dào bù gōngchē zhàn.",
      ],
      optionsReading: [
        "ㄨㄛˇ ㄓㄠˇ ㄅㄨˊ ㄉㄠˋ ㄍㄨㄥ ㄔㄜ ㄓㄢˋ。",
        "ㄨㄛˇ ㄅㄨˋ ㄓㄠˇ ㄍㄨㄥ ㄔㄜ ㄓㄢˋ。",
        "ㄨㄛˇ ㄇㄟˊ ㄓㄠˇ ㄍㄨㄥ ㄔㄜ ㄓㄢˋ。",
        "ㄨㄛˇ ㄓㄠˇ ㄉㄠˋ ㄅㄨˋ ㄍㄨㄥ ㄔㄜ ㄓㄢˋ。",
      ],
    },
    {
      id: "unit-72-ex6",
      type: "comprehension",
      question: "Quelle est la différence entre 聽不懂 et 聽不到 ?",
      correctAnswer: "聽不懂 = ne comprend pas le sens, 聽不到 = n'entend pas le son",
      options: [
        "聽不懂 = ne comprend pas le sens, 聽不到 = n'entend pas le son",
        "聽不懂 est poli, 聽不到 est familier",
        "聽不到 = ne comprend pas, 聽不懂 = n'entend pas",
        "Aucune différence",
      ],
      optionsHint: [
        "tīng bù dǒng = sens, tīng bú dào = son",
        "tīng bù dǒng poli, tīng bú dào familier",
        "tīng bú dào = sens, tīng bù dǒng = son",
        "pas de différence",
      ],
      optionsReading: [
        "ㄊㄧㄥ ㄅㄨˋ ㄉㄨㄥˇ = sens, ㄊㄧㄥ ㄅㄨˊ ㄉㄠˋ = son",
        "ㄊㄧㄥ ㄅㄨˋ ㄉㄨㄥˇ poli, ㄊㄧㄥ ㄅㄨˊ ㄉㄠˋ familier",
        "ㄊㄧㄥ ㄅㄨˊ ㄉㄠˋ = sens, ㄊㄧㄥ ㄅㄨˋ ㄉㄨㄥˇ = son",
        "pas de difference",
      ],
    },
    {
      id: "unit-72-ex7",
      type: "fill-blank",
      question: "中文你學___了嗎？(Tu as appris/maîtrises le chinois ?)",
      correctAnswer: "會",
      options: ["會", "完", "到", "好"],
      optionsHint: ["huì", "wán", "dào", "hǎo"],
      optionsReading: ["ㄏㄨㄟˋ", "ㄨㄢˊ", "ㄉㄠˋ", "ㄏㄠˇ"],
      hint: "Le résultat est la maîtrise, savoir faire.",
    },
    {
      id: "unit-72-ex8",
      type: "translate",
      question: "Comment dit-on « Les billets de concert sont impossibles à acheter » ?",
      correctAnswer: "演唱會的票買不到。",
      options: [
        "演唱會的票買不到。",
        "演唱會的票不買到。",
        "演唱會的票沒買到。",
        "演唱會的票買到不。",
      ],
      optionsHint: [
        "yǎnchànghuì de piào mǎi bú dào.",
        "yǎnchànghuì de piào bù mǎi dào.",
        "yǎnchànghuì de piào méi mǎi dào.",
        "yǎnchànghuì de piào mǎi dào bù.",
      ],
      optionsReading: [
        "ㄧㄢˇ ㄔㄤˋ ㄏㄨㄟˋ ㄉㄜ ㄆㄧㄠˋ ㄇㄞˇ ㄅㄨˊ ㄉㄠˋ。",
        "ㄧㄢˇ ㄔㄤˋ ㄏㄨㄟˋ ㄉㄜ ㄆㄧㄠˋ ㄅㄨˋ ㄇㄞˇ ㄉㄠˋ。",
        "ㄧㄢˇ ㄔㄤˋ ㄏㄨㄟˋ ㄉㄜ ㄆㄧㄠˋ ㄇㄟˊ ㄇㄞˇ ㄉㄠˋ。",
        "ㄧㄢˇ ㄔㄤˋ ㄏㄨㄟˋ ㄉㄜ ㄆㄧㄠˋ ㄇㄞˇ ㄉㄠˋ ㄅㄨˋ。",
      ],
    },
  ],

  requiredScore: 0.6,
  prerequisites: ["unit-17"],
};
