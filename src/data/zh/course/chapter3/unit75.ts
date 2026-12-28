import type { CourseUnit } from "@/types/course";

export const unit75: CourseUnit = {
  id: "unit-75",
  number: 75,
  title: "Le passif et le causatif",
  titleNative: "被動句與使役句",
  chapter: 3,
  description:
    "Apprenez la voix passive avec 被 (souvent négative), les constructions causatives avec 讓 (laisser/permettre) et 叫 (ordonner/faire faire), et approfondissez la structure 把 avec des cas complexes.",
  icon: "被",

  sections: [
    {
      title: "被 : la voix passive",
      type: "grammar",
      content: [
        {
          type: "text",
          content:
            "En chinois, la voix passive utilise 被. Structure : Sujet + 被 + (agent) + Verbe + complément. Point crucial : le passif en chinois implique souvent quelque chose de NÉGATIF ou d'indésirable. On l'utilise rarement pour des choses positives.",
        },
        {
          type: "example",
          native: "我被他罵了。",
          romanization: "wǒ bèi tā mà le.",
          translation: "J'ai été grondé par lui.",
          content:
            "Sujet (我) + 被 + agent (他) + verbe (罵) + 了. Se faire gronder = négatif → 被 est naturel.",
        },
        {
          type: "example",
          native: "手機被偷了。",
          romanization: "shǒujī bèi tōu le.",
          translation: "Le téléphone a été volé.",
          content:
            "L'agent peut être omis quand on ne sait pas qui a fait l'action. 被 + verbe sans agent.",
        },
        {
          type: "example",
          native: "蛋糕被弟弟吃掉了。",
          romanization: "dàngāo bèi dìdi chī diào le.",
          translation: "Le gâteau a été mangé par le petit frère.",
          content:
            "被 + agent + verbe + complément (掉 = disparition). Le verbe au passif a presque toujours un complément de résultat.",
        },
        {
          type: "warning",
          content:
            "En chinois, on n'utilise PAS 被 pour des choses positives comme en français. On ne dit pas *我被老師誇了 (j'ai été félicité). On préfère la voix active : 老師誇我了. Le passif est réserve aux situations désagréables ou indésirables.",
        },
        {
          type: "tip",
          content:
            "À Taiwan, 給 est parfois utilisé à la place de 被 à l'oral : 我給他罵了 = 我被他罵了. C'est familier mais très courant.",
        },
      ],
    },
    {
      title: "讓 et 叫 : faire faire",
      type: "grammar",
      content: [
        {
          type: "text",
          content:
            "Les constructions causatives expriment l'idée de « faire faire quelque chose à quelqu'un ». Structure : Sujet + 讓/叫 + personne + verbe. La nuance entre 讓 et 叫 est importante.",
        },
        {
          type: "example",
          native: "媽媽讓我去。",
          romanization: "māma ràng wǒ qù.",
          translation: "Maman me laisse aller.",
          content:
            "讓 = permettre, laisser, autoriser. C'est la permission. 讓 est plus doux, il n'y a pas de contrainte.",
        },
        {
          type: "example",
          native: "老闆叫我加班。",
          romanization: "lǎobǎn jiào wǒ jiābān.",
          translation: "Le patron me fait faire des heures sup.",
          content:
            "叫 = ordonner, demander (avec autorité). C'est plus directif que 讓. Le patron a le pouvoir de demander.",
        },
        {
          type: "example",
          native: "老師不讓我們用手機。",
          romanization: "lǎoshī bú ràng wǒmen yòng shǒujī.",
          translation: "Le prof ne nous laisse pas utiliser nos téléphones.",
          content:
            "不讓 = interdire, ne pas permettre. C'est la façon courante d'exprimer une interdiction.",
        },
        {
          type: "example",
          native: "她叫我早一點來。",
          romanization: "tā jiào wǒ zǎo yìdiǎn lái.",
          translation: "Elle m'a dit de venir plus tôt.",
          content:
            "叫 peut aussi signifier « demander à quelqu'un de faire ». Moins fort qu'un ordre, mais plus directif que 讓.",
        },
        {
          type: "comparison",
          content:
            "讓 = laisser/permettre (doux, neutre). 叫 = demander/ordonner (directif). 使 = causer/provoquer (formel, pour des situations abstraites). 請 = prier de (poli). Du plus doux au plus fort : 請 → 讓 → 叫 → 命令.",
        },
      ],
    },
    {
      title: "把 approfondi",
      type: "grammar",
      content: [
        {
          type: "text",
          content:
            "Révision approfondie de 把. Structure : Sujet + 把 + objet + verbe + complément. 把 « prend » l'objet et le place AVANT le verbe pour montrer ce qu'on en fait. Règles : l'objet doit être défini, et le verbe doit avoir un complément.",
        },
        {
          type: "example",
          native: "把書放在桌子上。",
          romanization: "bǎ shū fàng zài zhuōzi shàng.",
          translation: "Pose le livre sur la table.",
          content:
            "把 + objet (書) + verbe (放) + complément de lieu (在桌子上). L'objet est déplacé vers un endroit précis.",
        },
        {
          type: "example",
          native: "把門關好。",
          romanization: "bǎ mén guān hǎo.",
          translation: "Ferme bien la porte.",
          content:
            "把 + objet (門) + verbe (關) + complément de résultat (好). 好 = bien fait, correctement.",
        },
        {
          type: "example",
          native: "把衣服洗乾淨。",
          romanization: "bǎ yīfú xǐ gānjìng.",
          translation: "Lave les vêtements (jusqu'à ce qu'ils soient propres).",
          content:
            "把 + objet (衣服) + verbe (洗) + complément de résultat (乾淨 = propre). Le complément indique le résultat attendu.",
        },
        {
          type: "warning",
          content:
            "On ne peut PAS utiliser 把 sans complément après le verbe. *把門關 est incorrect. Il faut 把門關好/把門關上/把門關了. Le verbe seul ne suffit pas avec 把.",
        },
        {
          type: "example",
          native: "你把功課寫完了嗎？",
          romanization: "nǐ bǎ gōngkè xiě wán le ma?",
          translation: "Tu as fini d'écrire tes devoirs ?",
          content:
            "把 + objet (功課) + verbe (寫) + complément de résultat (完 = terminer) + 了. Question courante des parents taiwanais !",
        },
        {
          type: "tip",
          content:
            "把 s'utilise quand on veut insister sur CE QU'ON FAIT de l'objet. Si on dit juste 我關門了, c'est neutre. Mais 我把門關好了 insiste sur le fait que la porte est BIEN fermée.",
        },
      ],
    },
  ],

  dialogue: {
    context: "Au bureau, Julian discute avec une collègue de sa journée compliquée.",
    lines: [
      {
        speaker: "Collègue",
        native: "你怎麼了？看起來不開心。",
        romanization: "nǐ zěnme le? kàn qǐlái bù kāixīn.",
        french: "Qu'est-ce qui t'arrive ? Tu n'as pas l'air content.",
      },
      {
        speaker: "Julian",
        native: "我的腳踏車被偷了！",
        romanization: "wǒ de jiǎotàchē bèi tōu le!",
        french: "Mon vélo a été volé !",
      },
      {
        speaker: "Collègue",
        native: "真的嗎？太糟糕了。老闆又叫你加班嗎？",
        romanization: "zhēn de ma? tài zāogāo le. lǎobǎn yòu jiào nǐ jiābān ma?",
        french: "Vraiment ? Trop nul. Et le patron t'a encore fait faire des heures sup ?",
      },
      {
        speaker: "Julian",
        native: "對，他不讓我早走。然後我把手機摔壞了。",
        romanization: "duì, tā bú ràng wǒ zǎo zǒu. ránhòu wǒ bǎ shǒujī shuāi huài le.",
        french: "Oui, il ne m'a pas laissé partir tôt. Et j'ai cassé mon téléphone en le faisant tomber.",
      },
      {
        speaker: "Collègue",
        native: "把手機拿去修吧。我讓我弟弟幫你看看。",
        romanization: "bǎ shǒujī ná qù xiū ba. wǒ ràng wǒ dìdi bāng nǐ kànkan.",
        french: "Apporte ton téléphone à réparer. Je vais demander à mon frère de t'aider.",
      },
      {
        speaker: "Julian",
        native: "謝謝！今天被這些事搞得很累。",
        romanization: "xièxie! jīntiān bèi zhèxiē shì gǎo de hěn lèi.",
        french: "Merci ! Aujourd'hui, ces problèmes m'ont épuisé.",
      },
    ],
  },

  keyPoints: [
    "被 exprime le passif et implique souvent un événement NÉGATIF : 被偷 (être volé), 被罵 (être grondé)",
    "讓 = permettre/laisser (doux), 叫 = demander/ordonner (directif) — deux niveaux de causatif",
    "把 déplace l'objet défini avant le verbe : 把 + objet + verbe + COMPLÉMENT (obligatoire)",
    "Le verbe après 被 ou 把 doit toujours avoir un complément (de résultat, de lieu, 了, etc.)",
  ],

  vocabulary: [
    {
      term: "被",
      romanization: "bèi",
      reading: "ㄅㄟˋ",
      french: "par (passif)",
      english: "by (passive marker)",
      example: {
        sentence: "我被雨淋濕了。",
        romanization: "wǒ bèi yǔ lín shī le.",
        translation: "J'ai été trempé par la pluie.",
      },
    },
    {
      term: "讓",
      romanization: "ràng",
      reading: "ㄖㄤˋ",
      french: "laisser, permettre",
      english: "to let, to allow",
      example: {
        sentence: "讓我想想。",
        romanization: "ràng wǒ xiǎngxiǎng.",
        translation: "Laisse-moi réfléchir.",
      },
    },
    {
      term: "叫",
      romanization: "jiào",
      reading: "ㄐㄧㄠˋ",
      french: "demander/ordonner de, appeler",
      english: "to ask/order to, to call",
      example: {
        sentence: "他叫我等一下。",
        romanization: "tā jiào wǒ děng yíxià.",
        translation: "Il m'a demandé d'attendre un instant.",
      },
    },
    {
      term: "使",
      romanization: "shǐ",
      reading: "ㄕˇ",
      french: "causer, faire en sorte que",
      english: "to cause, to make",
      example: {
        sentence: "這件事使我很生氣。",
        romanization: "zhè jiàn shì shǐ wǒ hěn shēngqì.",
        translation: "Cette affaire m'a mis en colère.",
      },
    },
    {
      term: "請",
      romanization: "qǐng",
      reading: "ㄑㄧㄥˇ",
      french: "prier de, inviter",
      english: "please, to invite",
      example: {
        sentence: "請你幫我。",
        romanization: "qǐng nǐ bāng wǒ.",
        translation: "S'il te plaît, aide-moi.",
      },
    },
    {
      term: "派",
      romanization: "pài",
      reading: "ㄆㄞˋ",
      french: "envoyer (en mission)",
      english: "to send, to dispatch",
      example: {
        sentence: "公司派我去日本。",
        romanization: "gōngsī pài wǒ qù Rìběn.",
        translation: "L'entreprise m'envoie au Japon.",
      },
    },
    {
      term: "命令",
      romanization: "mìnglìng",
      reading: "ㄇㄧㄥˋ ㄌㄧㄥˋ",
      french: "ordonner, ordre",
      english: "to order, command",
      example: {
        sentence: "軍官命令士兵前進。",
        romanization: "jūnguān mìnglìng shìbīng qiánjìn.",
        translation: "L'officier ordonne aux soldats d'avancer.",
      },
    },
    {
      term: "允許",
      romanization: "yǔnxǔ",
      reading: "ㄩㄣˇ ㄒㄩˇ",
      french: "autoriser, permettre",
      english: "to allow, to permit",
      example: {
        sentence: "這裡不允許抽煙。",
        romanization: "zhèlǐ bù yǔnxǔ chōuyān.",
        translation: "Il est interdit de fumer ici.",
      },
    },
    {
      term: "禁止",
      romanization: "jìnzhǐ",
      reading: "ㄐㄧㄣˋ ㄓˇ",
      french: "interdire",
      english: "to forbid, to prohibit",
      example: {
        sentence: "禁止停車。",
        romanization: "jìnzhǐ tíngchē.",
        translation: "Stationnement interdit.",
      },
    },
    {
      term: "要求",
      romanization: "yāoqiú",
      reading: "ㄧㄠ ㄑㄧㄡˊ",
      french: "exiger, demander",
      english: "to require, to demand",
      example: {
        sentence: "老師要求我們每天練習。",
        romanization: "lǎoshī yāoqiú wǒmen měi tiān liànxí.",
        translation: "Le prof exige qu'on s'entraîne tous les jours.",
      },
    },
    {
      term: "建議",
      romanization: "jiànyì",
      reading: "ㄐㄧㄢˋ ㄧˋ",
      french: "suggérer, suggestion",
      english: "to suggest, suggestion",
      example: {
        sentence: "我建議你去看醫生。",
        romanization: "wǒ jiànyì nǐ qù kàn yīshēng.",
        translation: "Je te suggère d'aller voir un médecin.",
      },
    },
    {
      term: "提醒",
      romanization: "tíxǐng",
      reading: "ㄊㄧˊ ㄒㄧㄥˇ",
      french: "rappeler, prévenir",
      english: "to remind",
      example: {
        sentence: "提醒我明天開會。",
        romanization: "tíxǐng wǒ míngtiān kāihuì.",
        translation: "Rappelle-moi la réunion de demain.",
      },
    },
  ],

  exercises: [
    {
      id: "unit-75-ex1",
      type: "fill-blank",
      question: "我的錢包___偷了。(Mon portefeuille a été volé.)",
      correctAnswer: "被",
      options: ["被", "把", "讓", "給"],
      optionsHint: ["bèi", "bǎ", "ràng", "gěi"],
      optionsReading: ["ㄅㄟˋ", "ㄅㄚˇ", "ㄖㄤˋ", "ㄍㄟˇ"],
      hint: "Voix passive — quelque chose de négatif est arrivé.",
    },
    {
      id: "unit-75-ex2",
      type: "translate",
      question: "Comment dit-on « Maman ne me laisse pas sortir » ?",
      correctAnswer: "媽媽不讓我出去。",
      options: [
        "媽媽不讓我出去。",
        "媽媽不叫我出去。",
        "媽媽被我出去。",
        "媽媽把我出去。",
      ],
      optionsHint: [
        "māma bú ràng wǒ chū qù.",
        "māma bú jiào wǒ chū qù.",
        "māma bèi wǒ chū qù.",
        "māma bǎ wǒ chū qù.",
      ],
      optionsReading: [
        "ㄇㄚ ㄇㄚ ㄅㄨˊ ㄖㄤˋ ㄨㄛˇ ㄔㄨ ㄑㄩˋ。",
        "ㄇㄚ ㄇㄚ ㄅㄨˊ ㄐㄧㄠˋ ㄨㄛˇ ㄔㄨ ㄑㄩˋ。",
        "ㄇㄚ ㄇㄚ ㄅㄟˋ ㄨㄛˇ ㄔㄨ ㄑㄩˋ。",
        "ㄇㄚ ㄇㄚ ㄅㄚˇ ㄨㄛˇ ㄔㄨ ㄑㄩˋ。",
      ],
    },
    {
      id: "unit-75-ex3",
      type: "comprehension",
      question: "Pourquoi le passif 被 est-il souvent négatif en chinois ?",
      correctAnswer: "En chinois, le passif implique que le sujet SUBIT quelque chose, ce qui est généralement désagréable",
      options: [
        "En chinois, le passif implique que le sujet SUBIT quelque chose, ce qui est généralement désagréable",
        "C'est une règle arbitraire sans explication",
        "被 signifie littéralement « malheur »",
        "Le passif est toujours négatif dans toutes les langues",
      ],
      optionsHint: [
        "le sujet subit = désagréable",
        "règle arbitraire",
        "被 = malheur",
        "universel",
      ],
      optionsReading: [
        "le sujet subit = desagreable",
        "regle arbitraire",
        "ㄅㄟˋ = malheur",
        "universel",
      ],
    },
    {
      id: "unit-75-ex4",
      type: "fill-blank",
      question: "老闆___我加班。(Le patron me fait faire des heures sup.)",
      correctAnswer: "叫",
      options: ["叫", "讓", "被", "使"],
      optionsHint: ["jiào", "ràng", "bèi", "shǐ"],
      optionsReading: ["ㄐㄧㄠˋ", "ㄖㄤˋ", "ㄅㄟˋ", "ㄕˇ"],
      hint: "Le patron a l'autorité pour demander/ordonner.",
    },
    {
      id: "unit-75-ex5",
      type: "translate",
      question: "Comment dit-on « Ferme bien la porte » avec 把 ?",
      correctAnswer: "把門關好。",
      options: [
        "把門關好。",
        "把門關。",
        "門被關好。",
        "關好把門。",
      ],
      optionsHint: [
        "bǎ mén guān hǎo.",
        "bǎ mén guān.",
        "mén bèi guān hǎo.",
        "guān hǎo bǎ mén.",
      ],
      optionsReading: [
        "ㄅㄚˇ ㄇㄣˊ ㄍㄨㄢ ㄏㄠˇ。",
        "ㄅㄚˇ ㄇㄣˊ ㄍㄨㄢ。",
        "ㄇㄣˊ ㄅㄟˋ ㄍㄨㄢ ㄏㄠˇ。",
        "ㄍㄨㄢ ㄏㄠˇ ㄅㄚˇ ㄇㄣˊ。",
      ],
    },
    {
      id: "unit-75-ex6",
      type: "comprehension",
      question: "Quelle est la différence entre 讓 et 叫 dans une construction causative ?",
      correctAnswer: "讓 = permettre/laisser (doux), 叫 = demander/ordonner (plus directif)",
      options: [
        "讓 = permettre/laisser (doux), 叫 = demander/ordonner (plus directif)",
        "Aucune différence, les deux sont synonymes",
        "讓 est formel, 叫 est familier",
        "叫 = permettre, 讓 = ordonner",
      ],
      optionsHint: [
        "ràng = doux, jiào = directif",
        "synonymes",
        "ràng formel, jiào familier",
        "jiào = permettre, ràng = ordonner",
      ],
      optionsReading: [
        "ㄖㄤˋ = doux, ㄐㄧㄠˋ = directif",
        "synonymes",
        "ㄖㄤˋ formel, ㄐㄧㄠˋ familier",
        "ㄐㄧㄠˋ = permettre, ㄖㄤˋ = ordonner",
      ],
    },
    {
      id: "unit-75-ex7",
      type: "fill-blank",
      question: "你___功課寫完了嗎？(Tu as fini d'écrire tes devoirs ?)",
      correctAnswer: "把",
      options: ["把", "被", "讓", "給"],
      optionsHint: ["bǎ", "bèi", "ràng", "gěi"],
      optionsReading: ["ㄅㄚˇ", "ㄅㄟˋ", "ㄖㄤˋ", "ㄍㄟˇ"],
      hint: "On déplace l'objet défini (功課) avant le verbe pour montrer ce qu'on en fait.",
    },
    {
      id: "unit-75-ex8",
      type: "translate",
      question: "Comment dit-on « Le gâteau a été mangé par le petit frère » ?",
      correctAnswer: "蛋糕被弟弟吃掉了。",
      options: [
        "蛋糕被弟弟吃掉了。",
        "弟弟被蛋糕吃掉了。",
        "蛋糕把弟弟吃掉了。",
        "蛋糕被吃弟弟掉了。",
      ],
      optionsHint: [
        "dàngāo bèi dìdi chī diào le.",
        "dìdi bèi dàngāo chī diào le.",
        "dàngāo bǎ dìdi chī diào le.",
        "dàngāo bèi chī dìdi diào le.",
      ],
      optionsReading: [
        "ㄉㄢˋ ㄍㄠ ㄅㄟˋ ㄉㄧˋ ㄉㄧ ㄔ ㄉㄧㄠˋ ㄌㄜ。",
        "ㄉㄧˋ ㄉㄧ ㄅㄟˋ ㄉㄢˋ ㄍㄠ ㄔ ㄉㄧㄠˋ ㄌㄜ。",
        "ㄉㄢˋ ㄍㄠ ㄅㄚˇ ㄉㄧˋ ㄉㄧ ㄔ ㄉㄧㄠˋ ㄌㄜ。",
        "ㄉㄢˋ ㄍㄠ ㄅㄟˋ ㄔ ㄉㄧˋ ㄉㄧ ㄉㄧㄠˋ ㄌㄜ。",
      ],
    },
  ],

  requiredScore: 0.6,
  prerequisites: ["unit-74"],
};
