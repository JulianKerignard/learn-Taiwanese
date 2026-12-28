import type { CourseUnit } from "@/types/course";

export const unit27: CourseUnit = {
  id: "unit-27",
  number: 27,
  title: "Raconter sa journée",
  titleNative: "說說你的一天",
  chapter: 5,
  description:
    "Apprenez à raconter une séquence d'événements en combinant les particules d'aspect (了, 過, 會) et les connecteurs temporels. Découvrez la salutation culturelle 你吃了嗎？ et maîtrisez l'aspect progressif avec 正在.",
  icon: "天",

  sections: [
    {
      title: "Enchaîner les événements — 先...然後...最後",
      type: "grammar",
      content: [
        {
          type: "text",
          content:
            "Pour raconter sa journée, il ne suffit pas de lister des actions — il faut les enchaîner de manière fluide. Le chinois utilise des marqueurs temporels et des connecteurs de séquence pour structurer un récit. Comme vu dans les unités précédentes, 了 marque l'accomplissement d'une action (unité 15), 過 l'expérience (unité 16), et 了₂ le changement de situation (unité 21). Cette unité se concentre sur COMMENT les combiner dans un récit cohérent.",
        },
        {
          type: "text",
          content:
            "La structure de base pour raconter une séquence est : 先 (xiān, d'abord) + action₁，然後 (ránhòu, ensuite) + action₂，最後 (zuìhòu, enfin) + action₃. C'est l'ossature de tout récit chronologique.",
        },
        {
          type: "example",
          native: "我先去了市場，然後回家做飯，最後看了電視。",
          romanization: "wǒ xiān qù le shìchǎng, ránhòu huíjiā zuòfàn, zuìhòu kàn le diànshì.",
          translation: "D'abord je suis allé au marché, ensuite je suis rentré cuisiner, enfin j'ai regardé la télé.",
          content: "Structure 先...然後...最後 avec 了 sur les actions accomplies spécifiques.",
        },
        {
          type: "text",
          content:
            "Les marqueurs de temps de la journée structurent le récit par moments : 早上 (zǎoshang, le matin), 中午 (zhōngwǔ, midi), 下午 (xiàwǔ, l'après-midi), 晚上 (wǎnshang, le soir). En chinois, ces marqueurs se placent AVANT le verbe, souvent en tête de phrase ou juste après le sujet.",
        },
        {
          type: "example",
          native: "早上我去了學校，中午跟同學吃了飯，下午上了三堂課，晚上回家休息。",
          romanization: "zǎoshang wǒ qù le xuéxiào, zhōngwǔ gēn tóngxué chī le fàn, xiàwǔ shàng le sān táng kè, wǎnshang huíjiā xiūxi.",
          translation: "Le matin je suis allé à l'école, à midi j'ai mangé avec des camarades, l'après-midi j'ai eu trois cours, le soir je me suis reposé à la maison.",
          content: "Les marqueurs temporels (早上, 中午, 下午, 晚上) rythment le récit de la journée.",
        },
        {
          type: "example",
          native: "我昨天先去了銀行，然後買了東西，最後去朋友家吃晚餐。",
          romanization: "wǒ zuótiān xiān qù le yínháng, ránhòu mǎi le dōngxi, zuìhòu qù péngyǒu jiā chī wǎncān.",
          translation: "Hier, d'abord je suis allé à la banque, ensuite j'ai fait des courses, enfin je suis allé dîner chez un ami.",
          content: "Combinaison de 昨天 (marqueur de jour) avec 先...然後...最後 (séquence).",
        },
        {
          type: "tip",
          content:
            "Quand vous racontez votre journée, n'oubliez pas que 了 n'est pas obligatoire sur chaque verbe. Seules les actions spécifiques et accomplies qui méritent d'être soulignées prennent 了. Les verbes dans une séquence fluide peuvent parfois s'en passer si le contexte temporel est déjà clair (comme après 昨天).",
        },
      ],
    },
    {
      title: "正在 — En train de",
      type: "grammar",
      content: [
        {
          type: "text",
          content:
            "Pour dire qu'une action est en cours au moment où l'on parle, on utilise 正在 (zhèngzài) ou simplement 在 (zài) devant le verbe. C'est l'aspect progressif du chinois, l'équivalent de « être en train de » en français. On peut aussi ajouter 呢 (ne) en fin de phrase pour renforcer le caractère en cours.",
        },
        {
          type: "example",
          native: "我正在吃飯。",
          romanization: "wǒ zhèngzài chīfàn.",
          translation: "Je suis en train de manger.",
          content: "正在 + verbe = action en cours. C'est le présent progressif.",
        },
        {
          type: "example",
          native: "她在看書呢。",
          romanization: "tā zài kànshū ne.",
          translation: "Elle est en train de lire.",
          content: "在 + verbe + 呢 : forme plus décontractée avec 呢 pour insister sur « en ce moment ».",
        },
        {
          type: "example",
          native: "你在做什麼？我正在寫功課。",
          romanization: "nǐ zài zuò shénme? wǒ zhèngzài xiě gōngkè.",
          translation: "Tu fais quoi ? Je suis en train de faire mes devoirs.",
          content: "Question-réponse classique avec l'aspect progressif.",
        },
        {
          type: "comparison",
          content:
            "Ne confondez pas 在 (progressif) et 了 (accompli). 我在吃飯 = je suis en train de manger (en cours). 我吃了飯 = j'ai mangé (terminé). 在 décrit une action non terminée, 了 décrit une action bouclée. Ce sont deux perspectives opposées sur l'action.",
        },
        {
          type: "warning",
          content:
            "正在 / 在 ne s'utilise PAS avec les verbes d'état comme 是, 喜歡, 知道. On ne dit pas *我正在喜歡. Comme pour 了, seules les actions dynamiques acceptent l'aspect progressif.",
        },
      ],
    },
    {
      title: "你吃了嗎？ — La salutation secrète",
      type: "culture",
      content: [
        {
          type: "text",
          content:
            "你吃了嗎？ (nǐ chī le ma?) signifie littéralement « Tu as mangé ? ». Mais à Taiwan (et en Chine), ce n'est pas vraiment une question sur la nourriture. C'est une salutation, l'équivalent de « Ça va ? ». Ne soyez pas surpris si quelqu'un vous demande si vous avez mangé : il ne vous invite pas à dîner, il prend de vos nouvelles.",
        },
        {
          type: "example",
          native: "嘿，你吃了嗎？",
          romanization: "hēi, nǐ chī le ma?",
          translation: "Hey, tu as mangé ? (= Ça va ?)",
          content: "Salutation quotidienne, pas une vraie question sur le repas.",
        },
        {
          type: "text",
          content:
            "Cette habitude vient de l'importance de la nourriture dans la culture chinoise. Historiquement, demander si quelqu'un a mangé était une façon de s'assurer de son bien-être. Aujourd'hui, c'est devenu une formule de politesse automatique.",
        },
        {
          type: "text",
          content:
            "Raconter sa journée est un geste social important à Taiwan. Les amis et collègues partagent volontiers les détails de leur quotidien. Ne soyez pas surpris si on vous demande en détail ce que vous avez fait, mangé, et où vous êtes allé.",
        },
        {
          type: "text",
          content:
            "La journée typique d'un Taiwanais commence souvent au 早餐店 (zǎocāndiàn), le petit magasin de petit-déjeuner, omniprésent à chaque coin de rue. On y achète un 蛋餅 (dàn bǐng, crêpe aux œufs) ou un 三明治 (sānmíngzhì, sandwich) avec un 豆漿 (doujiāng, lait de soja). Le déjeuner, c'est souvent un 便當 (biàndāng, bento/boîte repas) acheté dans un des innombrables petits restaurants.",
        },
        {
          type: "example",
          native: "我早上去早餐店買了蛋餅，然後去上班。",
          romanization: "wǒ zǎoshang qù zǎocāndiàn mǎi le dàn bǐng, ránhòu qù shàngbān.",
          translation: "Ce matin je suis allé au petit-dej acheter une crêpe aux œufs, puis je suis allé travailler.",
          content: "Structure typique pour raconter sa matinée.",
        },
        {
          type: "tip",
          content:
            "Quand on vous dit 你吃了嗎？, répondez simplement 吃了 (oui, j'ai mangé) ou 還沒 (pas encore). Si vous répondez 還沒, il est possible que la personne vous propose d'aller manger ensemble.",
        },
        {
          type: "text",
          content:
            "Pour raconter une histoire fluide en chinois, vous avez besoin de connecteurs qui structurent le temps. Voici les essentiels au-delà de 先...然後...最後 :\n\nSimultanéité : 一邊...一邊 (yìbiān...yìbiān, en même temps)\n我一邊吃飯一邊看電視。(wǒ yìbiān chīfàn yìbiān kàn diànshì, je mange tout en regardant la télé.)\nCette structure est très utile pour décrire le multitache quotidien. 一邊走路一邊聽音樂 (marcher en écoutant de la musique), 一邊工作一邊喝咖啡 (travailler en buvant du café). Les deux actions doivent être simultanées et compatibles — on ne peut pas dire 一邊睡覺一邊跑步 (dormir en courant).\n\nDès que : 一...就 (yī...jiù, dès que)\n我一回家就洗澡。(wǒ yī huíjiā jiù xǐzǎo, dès que je rentre, je prends une douche.)\n下雨的時候，我就不出門。(xiàyǔ de shíhòu, wǒ jiù bù chūmén, quand il pleut, je ne sors pas.)\nCette structure exprime une réaction automatique. Le 一 se place juste avant le premier verbe, le 就 avant le second. C'est très courant pour décrire les habitudes : 我一起床就喝咖啡 (dès que je me lève, je bois du café).\n\nDurée continue : 了...了 (le...le, depuis... et ça continue)\n我學中文學了三個月了。(wǒ xué zhōngwén xué le sān ge yuè le, j'apprends le chinois depuis 3 mois — et je continue.)\n他在台灣住了兩年了。(tā zài Táiwān zhù le liǎng nián le, il habite à Taiwan depuis 2 ans — et il y habite encore.)\nLe premier 了 est le 了 d'accomplissement (après le verbe), le second 了 est le 了 de changement de situation (en fin de phrase). Ensemble, ils créent le sens de « depuis... et ça continue encore ».\n\nFréquence : 每天/每次/每年 + 都 (měitiān/měicì/měinián + dōu, chaque jour/fois/an, toujours)\n我每天都喝珍珠奶茶。(wǒ měitiān dōu hē zhēnzhū nǎichá, je bois du bubble tea tous les jours.)\n她每次來台灣都去夜市。(tā měicì lái Táiwān dōu qù yèshì, à chaque fois qu'elle vient à Taiwan, elle va au marché de nuit.)\nLe 都 (dōu) renforce l'idée de « sans exception ». Sans 都, la phrase est moins forte : 我每天喝珍珠奶茶 = je bois du bubble tea tous les jours (en général). Avec 都 : tous les jours SANS EXCEPTION.",
        },
        {
          type: "example",
          native: "我一邊走路一邊聽音樂",
          romanization: "wǒ yìbiān zǒulù yìbiān tīng yīnyuè",
          translation: "Je marche en écoutant de la musique",
          content: "一邊...一邊 pour deux actions simultanées. Très courant dans la vie quotidienne.",
        },
        {
          type: "example",
          native: "我一到台灣就愛上了這裡的食物",
          romanization: "wǒ yī dào Táiwān jiù ài shàng le zhèlǐ de shíwù",
          translation: "Dès que je suis arrivé à Taiwan, je suis tombé amoureux de la nourriture d'ici",
          content: "一...就 exprime une réaction immédiate. 愛上 = tomber amoureux de (complément résultatif).",
        },
        {
          type: "example",
          native: "我在台北住了半年了",
          romanization: "wǒ zài Táiběi zhù le bàn nián le",
          translation: "J'habite à Taipei depuis six mois (et j'y habite encore)",
          content: "了...了 exprime une durée qui continue. 半年 = six mois.",
        },
        {
          type: "text",
          content:
            "La salutation 你吃了嗎？ (nǐ chī le ma?, tu as mangé ?) est l'une des particularités les plus connues de la culture chinoise. Ce n'est PAS une vraie question sur la nourriture — c'est l'équivalent de « ça va ? ». Elle vient d'une époque où les famines étaient courantes et manger était un privilège. Demander si quelqu'un avait mangé, c'était s'assurer qu'il allait bien, qu'il avait de quoi survivre.\n\nAujourd'hui c'est resté comme salutation, surtout entre voisins, collègues et personnes âgées. Les jeunes Taiwanais l'utilisent moins, mais vous l'entendrez quand même régulièrement. Si on vous le demande, la réponse standard est 吃了 (chī le, j'ai mangé) même si ce n'est pas vrai. Ne répondez pas par un exposé détaillé de votre menu — souriez et dites 吃了，你呢？(chī le, nǐ ne?, j'ai mangé, et toi ?).\n\nCette salutation révèle quelque chose de profond sur la culture taiwanaise : l'importance de la nourriture comme lien social. À Taiwan, manger ensemble est l'activité sociale par excellence. On ne dit pas « on se voit ? » mais 要不要一起吃飯？(yào bú yào yìqǐ chīfàn?, on mange ensemble ?). Les relations se construisent et se maintiennent autour de la table. Un collègue qui vous invite à déjeuner vous fait un honneur. Un ami qui partage son plat vous montre son affection.\n\nAutres salutations courantes qui ne sont pas de vraies questions :\n- 去哪裡？(qù nǎlǐ?, tu vas où ?) — ne détaillez pas votre itinéraire, dites juste 出去走走 (chūqù zǒuzǒu, je sors faire un tour).\n- 下班了？(xiàbān le?, tu as fini le travail ?) — répondez simplement 對啊 (duì a, oui).\n- 最近怎麼樣？(zuìjìn zěnmeyàng?, comment ça va ces derniers temps ?) — répondez 還不錯 (hái búcuò, pas mal).",
        },
        {
          type: "example",
          native: "去哪裡？出去走走。",
          romanization: "qù nǎlǐ? chūqù zǒuzǒu.",
          translation: "Tu vas où ? Je sors faire un tour.",
          content: "Salutation quotidienne entre voisins. 走走 (redoublement du verbe) = se balader un peu.",
        },
      ],
    },
  ],

  dialogue: {
    context:
      "Vous racontez votre première semaine à Taiwan à votre ami 小華 (Xiǎo Hua) par message LINE.",
    lines: [
      {
        speaker: "小華",
        native: "你來台灣一個星期了！怎麼樣？",
        romanization: "nǐ lái Táiwān yí ge xīngqī le! zěnmeyàng?",
        french: "Ça fait une semaine que tu es à Taiwan ! C'est comment ?",
      },
      {
        speaker: "你",
        native: "很好！我先去了台北101，然後去了夜市，最後還去了九份。",
        romanization: "hěn hǎo! wǒ xiān qù le Táiběi yī-líng-yī, ránhòu qù le yèshì, zuìhòu hái qù le Jiǔfèn.",
        french: "Super ! D'abord je suis allé à Taipei 101, puis au marché de nuit, et enfin j'ai même été à Jiufen.",
      },
      {
        speaker: "小華",
        native: "你吃過臭豆腐嗎？",
        romanization: "nǐ chī guò chòudòufu ma?",
        french: "Tu as déjà goûté le tofu puant ?",
      },
      {
        speaker: "你",
        native: "吃過了！因為很特別，所以我很喜歡。我正在學怎麼用筷子夾它。",
        romanization: "chī guò le! yīnwèi hěn tèbié, suǒyǐ wǒ hěn xǐhuān. wǒ zhèngzài xué zěnme yòng kuàizi jiā tā.",
        french: "Oui ! Comme c'est très spécial, j'aime beaucoup. Je suis en train d'apprendre à le prendre avec des baguettes.",
        note: "正在 exprime l'action en cours (aspect progressif).",
      },
      {
        speaker: "小華",
        native: "太好了！你聽懂台灣人說的中文嗎？",
        romanization: "tài hǎo le! nǐ tīng dǒng Táiwānrén shuō de Zhōngwén ma?",
        french: "Super ! Tu comprends le chinois que parlent les Taiwanais ?",
        note: "聽懂 est un complément résultatif : écouter + comprendre.",
      },
      {
        speaker: "你",
        native: "有時候聽懂，有時候聽不懂。可是我每天都在學！",
        romanization: "yǒu shíhòu tīng dǒng, yǒu shíhòu tīng bù dǒng. kěshì wǒ měitiān dōu zài xué!",
        french: "Parfois je comprends, parfois non. Mais j'apprends tous les jours !",
        note: "聽不懂 est la forme négative du complément résultatif. 在學 = en train d'apprendre.",
      },
      {
        speaker: "小華",
        native: "這個週末我會帶你去吃早餐店，先吃蛋餅，然後喝豆漿。",
        romanization: "zhège zhōumò wǒ huì dài nǐ qù chī zǎocāndiàn, xiān chī dàn bǐng, ránhòu hē dòujiāng.",
        french: "Ce week-end je t'emmènerai manger dans un petit-dej, d'abord des crêpes aux œufs, puis du lait de soja.",
      },
    ],
  },

  keyPoints: [
    "先...然後...最後 pour structurer un récit chronologique. Les marqueurs temporels (早上, 中午, 下午, 晚上) rythment la journée.",
    "正在 / 在 + verbe (+ 呢) = être en train de. Aspect progressif pour une action en cours. Ne s'utilise pas avec les verbes d'état.",
    "Les connecteurs avancés (一邊...一邊, 一...就, 了...了, 每天...都) enrichissent le récit et permettent d'exprimer simultanéité, réaction immédiate, durée et fréquence.",
    "你吃了嗎？ (Tu as mangé ?) est une salutation courante à Taiwan, pas une vraie question sur le repas. Répondez 吃了 ou 還沒.",
    "Pour raconter sa journée, combinez les particules d'aspect déjà apprises (了 pour l'accompli, 過 pour l'expérience, 會 pour le futur) avec les connecteurs de séquence.",
  ],

  vocabulary: [
    {
      term: "先",
      romanization: "xiān",
      reading: "ㄒㄧㄢ",
      french: "D'abord, en premier",
      english: "First",
      example: {
        sentence: "先洗手，然後吃飯。",
        romanization: "xiān xǐ shǒu, ránhòu chīfàn.",
        translation: "D'abord se laver les mains, ensuite manger.",
      },
    },
    {
      term: "然後",
      romanization: "ránhòu",
      reading: "ㄖㄢˊ ㄏㄡˋ",
      french: "Ensuite, après",
      english: "Then, after that",
      example: {
        sentence: "先吃飯，然後去看電影。",
        romanization: "xiān chīfàn, ránhòu qù kàn diànyǐng.",
        translation: "D'abord on mange, ensuite on va voir un film.",
      },
    },
    {
      term: "最後",
      romanization: "zuìhòu",
      reading: "ㄗㄨㄟˋ ㄏㄡˋ",
      french: "Enfin, finalement",
      english: "Finally, at last",
      example: {
        sentence: "最後我們回家了。",
        romanization: "zuìhòu wǒmen huíjiā le.",
        translation: "Enfin, nous sommes rentrés.",
      },
    },
    {
      term: "所以",
      romanization: "suǒyǐ",
      reading: "ㄙㄨㄛˇ ㄧˇ",
      french: "Donc, par conséquent",
      english: "So, therefore",
      example: {
        sentence: "太晚了，所以我回家了。",
        romanization: "tài wǎn le, suǒyǐ wǒ huí jiā le.",
        translation: "Il est trop tard, donc je suis rentré.",
      },
    },
    {
      term: "因為",
      romanization: "yīnwèi",
      reading: "ㄧㄣ ㄨㄟˋ",
      french: "Parce que",
      english: "Because",
      example: {
        sentence: "因為很累，所以我想休息。",
        romanization: "yīnwèi hěn lèi, suǒyǐ wǒ xiǎng xiūxi.",
        translation: "Parce que je suis fatigué, je veux me reposer.",
      },
    },
    {
      term: "可是",
      romanization: "kěshì",
      reading: "ㄎㄜˇ ㄕˋ",
      french: "Mais",
      english: "But, however",
      example: {
        sentence: "好吃，可是太辣了。",
        romanization: "hǎochī, kěshì tài là le.",
        translation: "C'est bon, mais trop épicé.",
      },
    },
    {
      term: "早上",
      romanization: "zǎoshang",
      reading: "ㄗㄠˇ ㄕㄤˋ",
      french: "Le matin",
      english: "Morning",
      example: {
        sentence: "我早上七點起床。",
        romanization: "wǒ zǎoshang qī diǎn qǐchuáng.",
        translation: "Je me lève à 7h le matin.",
      },
    },
    {
      term: "下午",
      romanization: "xiàwǔ",
      reading: "ㄒㄧㄚˋ ㄨˇ",
      french: "L'après-midi",
      english: "Afternoon",
      example: {
        sentence: "下午我去圖書館。",
        romanization: "xiàwǔ wǒ qù túshūguǎn.",
        translation: "L'après-midi je vais à la bibliothèque.",
      },
    },
    {
      term: "晚上",
      romanization: "wǎnshang",
      reading: "ㄨㄢˇ ㄕㄤˋ",
      french: "Le soir",
      english: "Evening, night",
      example: {
        sentence: "晚上我們去夜市。",
        romanization: "wǎnshang wǒmen qù yèshì.",
        translation: "Ce soir on va au marché de nuit.",
      },
    },
    {
      term: "吃飯",
      romanization: "chīfàn",
      reading: "ㄔ ㄈㄢˋ",
      french: "Manger (un repas)",
      english: "To eat (a meal)",
      example: {
        sentence: "你吃飯了嗎？",
        romanization: "nǐ chīfàn le ma?",
        translation: "Tu as mangé ?",
      },
    },
    {
      term: "回家",
      romanization: "huíjiā",
      reading: "ㄏㄨㄟˊ ㄐㄧㄚ",
      french: "Rentrer à la maison",
      english: "To go home",
      example: {
        sentence: "我五點回家。",
        romanization: "wǒ wǔ diǎn huíjiā.",
        translation: "Je rentre à 5h.",
      },
    },
    {
      term: "睡覺",
      romanization: "shuìjiào",
      reading: "ㄕㄨㄟˋ ㄐㄧㄠˋ",
      french: "Dormir",
      english: "To sleep",
      example: {
        sentence: "我十一點睡覺。",
        romanization: "wǒ shíyī diǎn shuìjiào.",
        translation: "Je dors à 23h.",
      },
    },
    {
      term: "起床",
      romanization: "qǐchuáng",
      reading: "ㄑㄧˇ ㄔㄨㄤˊ",
      french: "Se lever",
      english: "To get up",
      example: {
        sentence: "我每天六點起床。",
        romanization: "wǒ měitiān liù diǎn qǐchuáng.",
        translation: "Je me lève à 6h tous les jours.",
      },
    },
    {
      term: "出門",
      romanization: "chūmén",
      reading: "ㄔㄨ ㄇㄣˊ",
      french: "Sortir (de chez soi)",
      english: "To go out",
      example: {
        sentence: "下雨了，我不想出門。",
        romanization: "xiàyǔ le, wǒ bù xiǎng chūmén.",
        translation: "Il pleut, je ne veux pas sortir.",
      },
    },
    {
      term: "正在",
      romanization: "zhèngzài",
      reading: "ㄓㄥˋ ㄗㄞˋ",
      french: "En train de",
      english: "In the process of, currently doing",
      example: {
        sentence: "我正在吃飯，等一下。",
        romanization: "wǒ zhèngzài chīfàn, děng yīxià.",
        translation: "Je suis en train de manger, attends un peu.",
      },
    },
    {
      term: "洗",
      romanization: "xǐ",
      reading: "ㄒㄧˇ",
      french: "Laver",
      english: "To wash",
      example: {
        sentence: "我先洗了臉，然後吃早餐。",
        romanization: "wǒ xiān xǐ le liǎn, ránhòu chī zǎocān.",
        translation: "D'abord je me suis lavé le visage, ensuite j'ai pris le petit déjeuner.",
      },
    },
    {
      term: "穿",
      romanization: "chuān",
      reading: "ㄔㄨㄢ",
      french: "Porter (vêtement)",
      english: "To wear",
      example: {
        sentence: "今天很熱，穿短褲吧。",
        romanization: "jīntiān hěn rè, chuān duǎnkù ba.",
        translation: "Il fait chaud aujourd'hui, mets un short.",
      },
    },
    {
      term: "換",
      romanization: "huàn",
      reading: "ㄏㄨㄢˋ",
      french: "Changer",
      english: "To change, exchange",
      example: {
        sentence: "我要換衣服。",
        romanization: "wǒ yào huàn yīfu.",
        translation: "Je vais me changer.",
      },
    },
    {
      term: "送",
      romanization: "sòng",
      reading: "ㄙㄨㄥˋ",
      french: "Envoyer, offrir",
      english: "To send, to give (gift)",
      example: {
        sentence: "他送了我一個禮物。",
        romanization: "tā sòng le wǒ yí ge lǐwù.",
        translation: "Il m'a offert un cadeau.",
      },
    },
  ],

  exercises: [
    {
      id: "unit-27-ex1",
      type: "fill-blank",
      question: "我吃___小籠包。(J'ai déjà mangé des xiaolongbao dans ma vie.)",
      correctAnswer: "過",
      options: ["過", "了", "會", "很"],
      optionsHint: ["guò", "le", "huì", "hěn"],
      optionsReading: ["ㄍㄨㄛˋ", "ㄌㄜ˙", "ㄏㄨㄟˋ", "ㄏㄣˇ"],
      hint: "Quelle particule indique une expérience de vie ?",
      hintReading: "Quelle particule indique une experience de vie ?",
    },
    {
      id: "unit-27-ex2",
      type: "translate",
      question: "Comment dit-on « Demain j'irai au marché de nuit » ?",
      correctAnswer: "明天我會去夜市",
      options: ["明天我會去夜市", "明天我去了夜市", "明天我去過夜市", "明天我想了夜市"],
      optionsHint: ["míngtiān wǒ huì qù yèshì", "míngtiān wǒ qù le yèshì", "míngtiān wǒ qù guò yèshì", "míngtiān wǒ xiǎng le yèshì"],
      optionsReading: ["ㄇㄧㄥˊ ㄊㄧㄢ ㄨㄛˇ ㄏㄨㄟˋ ㄑㄩˋ ㄧㄝˋ ㄕˋ", "ㄇㄧㄥˊ ㄊㄧㄢ ㄨㄛˇ ㄑㄩˋ ㄌㄜ˙ ㄧㄝˋ ㄕˋ", "ㄇㄧㄥˊ ㄊㄧㄢ ㄨㄛˇ ㄑㄩˋ ㄍㄨㄛˋ ㄧㄝˋ ㄕˋ", "ㄇㄧㄥˊ ㄊㄧㄢ ㄨㄛˇ ㄒㄧㄤˇ ㄌㄜ˙ ㄧㄝˋ ㄕˋ"],
    },
    {
      id: "unit-27-ex3",
      type: "fill-blank",
      question: "___下雨，___我不想出門。(Parce qu'il pleut, je ne veux pas sortir.)",
      correctAnswer: "因為...所以",
      options: ["因為...所以", "可是...然後", "然後...所以", "還是...可是"],
      optionsHint: ["yīnwèi...suǒyǐ", "kěshì...ránhòu", "ránhòu...suǒyǐ", "háishì...kěshì"],
      optionsReading: ["ㄧㄣ ㄨㄟˋ...ㄙㄨㄛˇ ㄧˇ", "ㄎㄜˇ ㄕˋ...ㄖㄢˊ ㄏㄡˋ", "ㄖㄢˊ ㄏㄡˋ...ㄙㄨㄛˇ ㄧˇ", "ㄏㄞˊ ㄕˋ...ㄎㄜˇ ㄕˋ"],
      hint: "Quelle paire de connecteurs exprime cause et conséquence ?",
      hintReading: "Quelle paire de connecteurs exprime cause et consequence ?",
    },
    {
      id: "unit-27-ex4",
      type: "translate",
      question: "Que signifie 你吃了嗎？ dans la vie quotidienne à Taiwan ?",
      correctAnswer: "C'est une salutation (= Ça va ?), pas une vraie question sur le repas",
      options: [
        "C'est une salutation (= Ça va ?), pas une vraie question sur le repas",
        "C'est une invitation à dîner ensemble",
        "C'est une question médicale sur l'appétit",
        "C'est une façon de demander l'heure du repas",
      ],
    },
    {
      id: "unit-27-ex5",
      type: "fill-blank",
      question: "我___吃飯，等一下。(Je suis en train de manger, attends un peu.)",
      correctAnswer: "正在",
      options: ["正在", "已經", "快要", "剛才"],
      optionsHint: ["zhèngzài", "yǐjīng", "kuàiyào", "gāngcái"],
      optionsReading: ["ㄓㄥˋ ㄗㄞˋ", "ㄧˇ ㄐㄧㄥ", "ㄎㄨㄞˋ ㄧㄠˋ", "ㄍㄤ ㄘㄞˊ"],
      hint: "Quelle expression signifie « être en train de » ?",
      hintReading: "Quelle expression signifie « etre en train de » ?",
    },
    {
      id: "unit-27-ex6",
      type: "comprehension",
      question: "Que signifie le complément résultatif 聽懂 ?",
      correctAnswer: "Écouter et comprendre (le résultat de l'écoute est la compréhension)",
      options: [
        "Écouter et comprendre (le résultat de l'écoute est la compréhension)",
        "Écouter attentivement",
        "Entendre un bruit",
        "Écouter sans comprendre",
      ],
    },
    {
      id: "unit-27-ex7",
      type: "reorder",
      question: "Remettez dans l'ordre : 然後 / 先 / 吃飯 / 去 / 看電影",
      correctAnswer: "先吃飯然後去看電影",
      options: ["先", "吃飯", "然後", "去", "看電影"],
      optionsHint: ["xiān", "chīfàn", "ránhòu", "qù", "kàn diànyǐng"],
      optionsReading: ["ㄒㄧㄢ", "ㄔ ㄈㄢˋ", "ㄖㄢˊ ㄏㄡˋ", "ㄑㄩˋ", "ㄎㄢˋ ㄉㄧㄢˋ ㄧㄥˇ"],
      hint: "Structure : 先 + action1，然後 + action2",
      hintReading: "Structure : ㄒㄧㄢ + action1，ㄖㄢˊ ㄏㄡˋ + action2",
    },
    {
      id: "unit-27-ex8",
      type: "reorder",
      question: "Remettez dans l'ordre : 正在 / 我 / 呢 / 看書",
      correctAnswer: "我正在看書呢",
      options: ["我", "正在", "看書", "呢"],
      optionsHint: ["wǒ", "zhèngzài", "kànshū", "ne"],
      optionsReading: ["ㄨㄛˇ", "ㄓㄥˋ ㄗㄞˋ", "ㄎㄢˋ ㄕㄨ", "ㄋㄜ˙"],
      hint: "Structure : Sujet + 正在 + Verbe + 呢",
      hintReading: "Structure : Sujet + ㄓㄥˋ ㄗㄞˋ + Verbe + ㄋㄜ˙",
    },
  ],

  requiredScore: 0.6,
  prerequisites: ["unit-26"],
};
