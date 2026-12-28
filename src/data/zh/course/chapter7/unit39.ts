import type { CourseUnit } from "@/types/course";

export const unit39: CourseUnit = {
  id: "unit-39",
  number: 39,
  title: "Le TOCFL : l'examen et un test blanc",
  titleNative: "TOCFL模擬測驗",
  chapter: 8,
  description:
    "Comment se passe le TOCFL, l'examen de Taïwan, et un test blanc au format Band A : 20 exercices d'écoute, de lecture, de grammaire et de production.",
  icon: "試",

  sections: [
    {
      title: "Qu'est-ce que le TOCFL ?",
      type: "theory",
      content: [
        {
          type: "text",
          content:
            "Le TOCFL (Test of Chinese as a Foreign Language, 華語文能力測驗) est le test officiel de compétence en mandarin de Taïwan. C'est l'équivalent taïwanais du HSK chinois, mais adapté aux caractères traditionnels et à l'usage taïwanais de la langue.",
        },
        {
          type: "text",
          content:
            "Structure du TOCFL :\n\nBand A (入門基礎級) : débutant\n  Level 1 : ~500 mots (vocabulaire de survie)\n  Level 2 : ~1000 mots (conversations quotidiennes)\n\nBand B (進階高階級) : intermédiaire\n  Level 3 : ~2500 mots\n  Level 4 : ~5000 mots\n\nBand C (流利精通級) : avancé\n  Level 5 : ~8000 mots\n  Level 6 : maîtrise complète",
        },
        {
          type: "text",
          content:
            "Format de l'examen Band A :\n\n- Écoute (聽力) : 50 questions, 60 minutes\n- Lecture (閱讀) : 50 questions, 60 minutes\n\nChaque section teste la compréhension générale, les détails spécifiques, et la capacité à inférer du sens par le contexte.",
        },
        {
          type: "text",
          content:
            "Avec ce parcours, tu vises le Band A, Level 1-2. Tu connais environ 600 mots et les principales structures grammaticales : c'est suffisant pour passer le test avec confiance.",
        },
        {
          type: "tip",
          content:
            "Inscription : tocfl.edu.tw. Les sessions ont lieu plusieurs fois par an, à Taïwan et dans le monde entier (Paris, Lyon, Bruxelles, Montréal...). Le certificat TOCFL est reconnu par les universités taïwanaises pour l'admission et les bourses.",
        },
      ],
    },
    {
      title: "Stratégies pour le test",
      type: "theory",
      content: [
        {
          type: "text",
          content:
            "**Stratégie n°1 : lire toutes les options avant d'écouter ou de lire le texte.** Savoir ce qu'on cherche permet de filtrer l'information pertinente.",
        },
        {
          type: "text",
          content:
            "**Stratégie n°2 : éliminer les réponses impossibles.** Même si tu ne comprends pas tout, tu peux souvent éliminer 1 ou 2 options clairement fausses, ce qui augmente tes chances.",
        },
        {
          type: "text",
          content:
            "**Stratégie n°3 : connaître les pièges courants du TOCFL Band A.**\n\n- Tons similaires : 買 (mǎi, acheter) vs 賣 (mài, vendre)\n- Classificateurs erronés : 一個書 (faux) vs 一本書 (correct)\n- Confusion 了/過 : 我去了台南 (j'y suis allé) vs 我去過台南 (j'y suis déjà allé)\n- 不 vs 沒 : 不吃 (ne mange pas) vs 沒吃 (n'a pas mangé)\n- 會 vs 能 vs 可以 : nuances de capacité et permission",
        },
        {
          type: "text",
          content:
            "**Stratégie n°4 : gérer son temps.** Ne reste pas bloqué sur une question. Si après 30 secondes tu ne trouves pas, choisis ta meilleure option et passe à la suivante. Tu pourras revenir à la fin.",
        },
      ],
    },
    {
      title: "Conseils de dernière minute",
      type: "culture",
      content: [
        {
          type: "text",
          content:
            "Les sujets du TOCFL Band A tournent autour de la vie quotidienne, exactement ce que tu as étudié dans ce parcours :\n\n- Se présenter, parler de sa famille\n- Achats, prix, paiement\n- Transport (MRT, bus, taxi, train)\n- Nourriture, restaurant, marché de nuit\n- Santé, hôpital, pharmacie\n- Météo, saisons, vêtements\n- Loisirs, voyages, week-end\n- Directions, lieux, orientation",
        },
        {
          type: "text",
          content:
            "Le vocabulaire du TOCFL est ancré dans la vie réelle, pas dans l'abstraction. Si tu sais commander un bōbà, prendre le MRT, et raconter ton week-end, tu as 80% des bases.",
        },
        {
          type: "tip",
          content:
            "Le parcours est presque fini. Tu connais les tons, le zhuyin, les classificateurs, les particules aspectuelles, les connecteurs, la structure 把, et tu as une solide base culturelle taïwanaise. Tu es prêt. 加油！",
        },
      ],
    },
  ],

  keyPoints: [
    "Le TOCFL est le test officiel de mandarin de Taïwan. Band A (Level 1-2) correspond au niveau débutant (~500-1000 mots).",
    "Stratégie : lire les options avant le texte, éliminer les réponses impossibles, ne pas rester bloqué.",
    "Les sujets Band A couvrent la vie quotidienne : achats, transport, nourriture, santé, directions, tout ce que tu as appris.",
  ],

  vocabulary: [
    {
      term: "考試",
      romanization: "kǎoshì",
      reading: "ㄎㄠˇ ㄕˋ",
      french: "Examen, test",
      english: "Exam / test",
      example: {
        sentence: "明天有考試，你準備好了嗎？",
        romanization: "míngtiān yǒu kǎoshì, nǐ zhǔnbèi hǎo le ma?",
        translation: "Il y a un examen demain, tu es prêt ?",
      },
    },
    {
      term: "準備",
      romanization: "zhǔnbèi",
      reading: "ㄓㄨㄣˇ ㄅㄟˋ",
      french: "Préparer, se préparer",
      english: "To prepare",
      example: {
        sentence: "我準備好了！",
        romanization: "wǒ zhǔnbèi hǎo le!",
        translation: "Je suis prêt !",
      },
    },
    {
      term: "題目",
      romanization: "tímù",
      reading: "ㄊㄧˊ ㄇㄨˋ",
      french: "Question, sujet (d'examen)",
      english: "Question / topic",
      example: {
        sentence: "這個題目很難。",
        romanization: "zhège tímù hěn nán.",
        translation: "Cette question est difficile.",
      },
    },
    {
      term: "答案",
      romanization: "dá'àn",
      reading: "ㄉㄚˊ ㄢˋ",
      french: "Réponse",
      english: "Answer",
      example: {
        sentence: "答案是什麼？",
        romanization: "dá'àn shì shénme?",
        translation: "Quelle est la réponse ?",
      },
    },
    {
      term: "選擇",
      romanization: "xuǎnzé",
      reading: "ㄒㄩㄢˇ ㄗㄜˊ",
      french: "Choisir, choix",
      english: "To choose / choice",
      example: {
        sentence: "請選擇正確的答案。",
        romanization: "qǐng xuǎnzé zhèngquè de dá'àn.",
        translation: "Choisissez la bonne réponse.",
      },
    },
    {
      term: "正確",
      romanization: "zhèngquè",
      reading: "ㄓㄥˋ ㄑㄩㄝˋ",
      french: "Correct, exact",
      english: "Correct / right",
      example: {
        sentence: "你的答案是正確的。",
        romanization: "nǐ de dá'àn shì zhèngquè de.",
        translation: "Ta réponse est correcte.",
      },
    },
    {
      term: "錯",
      romanization: "cuò",
      reading: "ㄘㄨㄛˋ",
      french: "Faux, erreur",
      english: "Wrong / mistake",
      example: {
        sentence: "這個答案是錯的。",
        romanization: "zhège dá'àn shì cuò de.",
        translation: "Cette réponse est fausse.",
      },
    },
    {
      term: "成績",
      romanization: "chéngjì",
      reading: "ㄔㄥˊ ㄐㄧˋ",
      french: "Résultat, note",
      english: "Score / grade",
      example: {
        sentence: "你的成績很好！",
        romanization: "nǐ de chéngjì hěn hǎo!",
        translation: "Tes résultats sont très bons !",
      },
    },
    {
      term: "通過",
      romanization: "tōngguò",
      reading: "ㄊㄨㄥ ㄍㄨㄛˋ",
      french: "Réussir (un examen), passer",
      english: "To pass (an exam)",
      example: {
        sentence: "我通過了TOCFL考試！",
        romanization: "wǒ tōngguò le TOCFL kǎoshì!",
        translation: "J'ai réussi le TOCFL !",
      },
    },
    {
      term: "及格",
      romanization: "jígé",
      reading: "ㄐㄧˊ ㄍㄜˊ",
      french: "Avoir la moyenne, passer",
      english: "To pass (reach passing grade)",
      example: {
        sentence: "六十分就及格了。",
        romanization: "liùshí fēn jiù jígé le.",
        translation: "60 points suffisent pour passer.",
      },
    },
  ],

  exercises: [
    // --- 5 exercices "listen" ---
    {
      id: "unit-39-ex1",
      type: "listen",
      question:
        "Écoute : 「請問，捷運站怎麼走？」— Que demande cette personne ?",
      correctAnswer: "Le chemin vers la station de MRT",
      options: [
        "Le chemin vers la station de MRT",
        "L'heure du prochain MRT",
        "Le prix du ticket de MRT",
        "Si le MRT est ouvert",
      ],
    },
    {
      id: "unit-39-ex2",
      type: "listen",
      question:
        "Écoute : 「我想要一杯珍珠奶茶，半糖少冰。」— Que commande cette personne ?",
      correctAnswer: "Un bubble tea, demi-sucre, peu de glace",
      options: [
        "Un bubble tea, demi-sucre, peu de glace",
        "Un thé vert sans sucre",
        "Un café glacé avec du lait",
        "Un jus de fruit bien sucré",
      ],
    },
    {
      id: "unit-39-ex3",
      type: "listen",
      question:
        "Écoute : 「他昨天沒來上班，因為他生病了。」— Pourquoi est-il absent ?",
      correctAnswer: "Parce qu'il est malade",
      options: [
        "Parce qu'il est malade",
        "Parce qu'il est en vacances",
        "Parce qu'il a démissionné",
        "Parce qu'il est en retard",
      ],
    },
    {
      id: "unit-39-ex4",
      type: "listen",
      question:
        "Écoute : 「這件衣服太小了，有沒有大一點的？」— Que veut cette personne ?",
      correctAnswer: "Une taille plus grande",
      options: [
        "Une taille plus grande",
        "Une couleur différente",
        "Un prix plus bas",
        "Un autre style",
      ],
    },
    {
      id: "unit-39-ex5",
      type: "listen",
      question:
        "Écoute : 「你會說中文嗎？」「會，但是說得不太好。」— Que dit cette personne sur son niveau ?",
      correctAnswer: "Elle sait parler mais pas très bien",
      options: [
        "Elle sait parler mais pas très bien",
        "Elle ne sait pas du tout parler",
        "Elle parle couramment",
        "Elle apprend depuis peu",
      ],
    },
    // --- 5 exercices "comprehension" ---
    {
      id: "unit-39-ex6",
      type: "comprehension",
      question:
        "Texte : 「小明每天早上七點起床，先吃早餐，再坐捷運去上班。他的公司在台北101旁邊。」\n\nQuestion : 小明怎麼去上班？",
      correctAnswer: "Il prend le MRT",
      options: [
        "Il prend le MRT",
        "Il prend le bus",
        "Il conduit sa voiture",
        "Il marche à pied",
      ],
    },
    {
      id: "unit-39-ex7",
      type: "comprehension",
      question:
        "Texte : 「今天是星期六，天氣很好。我跟朋友約好下午去爬山，晚上一起去夜市吃東西。」\n\nQuestion : 他們晚上做什麼？",
      correctAnswer: "Ils vont au marché de nuit manger",
      options: [
        "Ils vont au marché de nuit manger",
        "Ils font de la randonnée",
        "Ils vont au cinéma",
        "Ils restent à la maison",
      ],
    },
    {
      id: "unit-39-ex8",
      type: "comprehension",
      question:
        "Texte : 「醫生說我感冒了，要多喝水、多休息，不可以吃太辣的東西。」\n\nQuestion : 醫生說不可以做什麼？",
      correctAnswer: "Manger trop épicé",
      options: [
        "Manger trop épicé",
        "Boire de l'eau",
        "Se reposer",
        "Prendre des médicaments",
      ],
    },
    {
      id: "unit-39-ex9",
      type: "comprehension",
      question:
        "Texte : 「這家餐廳的牛肉麵很有名，可是要排隊一個小時。我覺得太久了，我們去別家吧。」\n\nQuestion : 為什麼不去這家？",
      correctAnswer: "Parce qu'il faut attendre trop longtemps",
      options: [
        "Parce qu'il faut attendre trop longtemps",
        "Parce que c'est trop cher",
        "Parce que le bœuf n'est pas bon",
        "Parce que c'est fermé",
      ],
    },
    {
      id: "unit-39-ex10",
      type: "comprehension",
      question:
        "Texte : 「我在台灣住了兩年，去過台南三次。台南的小吃比台北便宜，而且更好吃。」\n\nQuestion : 他覺得台南的小吃怎麼樣？",
      correctAnswer: "Moins cher et meilleur que Taipei",
      options: [
        "Moins cher et meilleur que Taipei",
        "Plus cher mais meilleur",
        "Pareil que Taipei",
        "Pas aussi bon que Taipei",
      ],
    },
    // --- 5 exercices "fill-blank" ---
    {
      id: "unit-39-ex11",
      type: "fill-blank",
      question: "我昨天___三個小時的中文。(J'ai étudié 3h de chinois hier.)",
      correctAnswer: "學了",
      options: ["學了", "學過", "在學", "學會"],
      optionsHint: ["xué le", "xué guò", "zài xué", "xuéhuì"],
      optionsReading: ["ㄒㄩㄝˊ ㄌㄜ˙", "ㄒㄩㄝˊ ㄍㄨㄛˋ", "ㄗㄞˋ ㄒㄩㄝˊ", "ㄒㄩㄝˊ ㄏㄨㄟˋ"],
      hint: "Action accomplie dans le passé.",
      hintReading: "Action accomplie dans le passé.",
    },
    {
      id: "unit-39-ex12",
      type: "fill-blank",
      question:
        "他跑得比我___。(Il court plus vite que moi.)",
      correctAnswer: "快",
      options: ["快", "快了", "很快", "最快"],
      optionsHint: ["kuài", "kuài le", "hěn kuài", "zuì kuài"],
      optionsReading: ["ㄎㄨㄞˋ", "ㄎㄨㄞˋ ㄌㄜ˙", "ㄏㄣˇ ㄎㄨㄞˋ", "ㄗㄨㄟˋ ㄎㄨㄞˋ"],
      hint: "Comparaison avec 比 : pas de 很 ni de 了.",
      hintReading: "Comparaison avec ㄅㄧˇ : pas de ㄏㄣˇ ni de ㄌㄜ˙.",
    },
    {
      id: "unit-39-ex13",
      type: "fill-blank",
      question:
        "你___去過日本嗎？(Tu es déjà allé au Japon ?)",
      correctAnswer: "有沒有",
      options: ["有沒有", "是不是", "會不會", "要不要"],
      optionsHint: ["yǒu méiyǒu", "shì bú shì", "huì bú huì", "yào bú yào"],
      optionsReading: ["ㄧㄡˇ ㄇㄟˊ ㄧㄡˇ", "ㄕˋ ㄅㄨˊ ㄕˋ", "ㄏㄨㄟˋ ㄅㄨˊ ㄏㄨㄟˋ", "ㄧㄠˋ ㄅㄨˊ ㄧㄠˋ"],
      hint: "Question sur l'expérience passée.",
      hintReading: "Question sur l'expérience passée.",
    },
    {
      id: "unit-39-ex14",
      type: "fill-blank",
      question:
        "___天氣不好，我們___不去爬山了。(S'il fait mauvais, on n'ira pas randonner.)",
      correctAnswer: "如果...就",
      options: ["如果...就", "雖然...但是", "因為...所以", "不但...而且"],
      optionsHint: ["rúguǒ...jiù", "suīrán...dànshì", "yīnwèi...suǒyǐ", "búdàn...érqiě"],
      optionsReading: ["ㄖㄨˊ ㄍㄨㄛˇ...ㄐㄧㄡˋ", "ㄙㄨㄟ ㄖㄢˊ...ㄉㄢˋ ㄕˋ", "ㄧㄣ ㄨㄟˋ...ㄙㄨㄛˇ ㄧˇ", "ㄅㄨˋ ㄉㄢˋ...ㄦˊ ㄑㄧㄝˇ"],
      hint: "Condition : si... alors...",
      hintReading: "Condition : si... alors...",
    },
    {
      id: "unit-39-ex15",
      type: "fill-blank",
      question:
        "請給我兩___水。(Donnez-moi deux bouteilles d'eau.)",
      correctAnswer: "瓶",
      options: ["瓶", "杯", "碗", "個"],
      optionsHint: ["píng", "bēi", "wǎn", "ge"],
      optionsReading: ["ㄆㄧㄥˊ", "ㄅㄟ", "ㄨㄢˇ", "ㄍㄜ˙"],
      hint: "Classificateur pour les bouteilles.",
      hintReading: "Classificateur pour les bouteilles.",
    },
    // --- 5 exercices "translate" ---
    {
      id: "unit-39-ex16",
      type: "translate",
      question:
        "Traduis en chinois : « Bien que ce restaurant soit cher, la nourriture est très bonne. »",
      correctAnswer: "雖然這家餐廳很貴，但是東西很好吃。",
      options: [
        "雖然這家餐廳很貴，但是東西很好吃。",
        "因為這家餐廳很貴，所以東西很好吃。",
        "這家餐廳很貴，東西不好吃。",
        "如果這家餐廳很貴，就不去了。",
      ],
    },
    {
      id: "unit-39-ex17",
      type: "translate",
      question:
        "Traduis en chinois : « Je suis à Taïwan depuis six mois. »",
      correctAnswer: "我來台灣已經六個月了。",
      options: [
        "我來台灣已經六個月了。",
        "我去台灣六個月。",
        "我在台灣住過六個月。",
        "我要去台灣六個月。",
      ],
    },
    {
      id: "unit-39-ex18",
      type: "translate",
      question:
        "Traduis en chinois : « Ce plat est le plus épicé du menu. »",
      correctAnswer: "這道菜是菜單上最辣的。",
      options: [
        "這道菜是菜單上最辣的。",
        "這道菜比菜單上的更辣。",
        "這道菜很辣。",
        "菜單上的菜都很辣。",
      ],
    },
    {
      id: "unit-39-ex19",
      type: "translate",
      question:
        "Traduis en chinois : « Il ne faut pas oublier de prendre un parapluie. »",
      correctAnswer: "不要忘記帶傘。",
      options: [
        "不要忘記帶傘。",
        "你忘了帶傘。",
        "不可以帶傘。",
        "你應該買傘。",
      ],
    },
    {
      id: "unit-39-ex20",
      type: "translate",
      question:
        "Traduis en chinois : « Je voudrais aller à la gare, combien ça coûte en taxi ? »",
      correctAnswer: "我想去火車站，坐計程車多少錢？",
      options: [
        "我想去火車站，坐計程車多少錢？",
        "火車站在哪裡？坐計程車嗎？",
        "我要坐火車，計程車多少錢？",
        "計程車去火車站很貴。",
      ],
    },
  ],

  requiredScore: 0.7,
  prerequisites: ["unit-30"],
};
