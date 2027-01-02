import type { CourseUnit } from "@/types/course";

export const unit09: CourseUnit = {
  id: "unit-09",
  number: 9,
  title: "Au restaurant et au marché de nuit",
  titleNative: "餐廳和夜市",
  chapter: 2,
  description:
    "Commander à manger, reconnaître les plats taïwanais les plus courants et se repérer dans un marché de nuit.",
  icon: "餐",

  sections: [
    {
      title: "Commander à manger",
      type: "grammar",
      content: [
        {
          type: "text",
          content:
            "Pour commander à manger à Taïwan, deux structures : 我要 (wǒ yào, je veux) et 請給我 (qǐng gěi wǒ, s'il vous plaît donnez-moi). La première est directe et naturelle, la seconde est un peu plus polie.",
        },
        {
          type: "example",
          native: "我要一碗滷肉飯",
          romanization: "wǒ yào yì wǎn lǔròu fàn",
          translation: "Je voudrais un bol de riz au porc braisé",
          content: "我要 + quantité + classificateur + plat : la formule de commande standard.",
        },
        {
          type: "example",
          native: "請給我一杯珍珠奶茶",
          romanization: "qǐng gěi wǒ yì bēi zhēnzhū nǎichá",
          translation: "S'il vous plaît, donnez-moi un bubble tea",
          content: "請給我 est plus poli, idéal dans un restaurant avec service à table.",
        },
        {
          type: "text",
          content:
            "La question qu'on te posera partout : 內用還是外帶？(nèiyòng háishì wàidài?) = « Sur place ou à emporter ? ». 內用 = sur place, 外帶 = à emporter.",
        },
        {
          type: "tip",
          content:
            "Quand le vendeur demande 內用還是外帶？(sur place ou à emporter ?), réponds simplement **內用** ou **外帶**. Pas besoin de faire une phrase complète. On peut aussi dire 我要內用 (je veux sur place) mais c'est plus long que nécessaire.",
        },
        {
          type: "example",
          native: "內用還是外帶？",
          romanization: "nèiyòng háishì wàidài?",
          translation: "Sur place ou à emporter ?",
          content: "還是 (háishì) signifie « ou bien » dans une question à choix.",
        },
        {
          type: "text",
          content:
            "Quand tu as fini de manger et veux payer : 買單 (mǎidān) ou 結帳 (jiézhàng). Les deux signifient « l'addition, s'il vous plaît ». 買單 est plus courant dans la conversation.",
        },
        {
          type: "example",
          native: "買單！",
          romanization: "mǎidān!",
          translation: "L'addition !",
          content: "À Taïwan, on paie souvent à la caisse en sortant, pas à table.",
        },
        {
          type: "tip",
          content:
            "Pas de pourboire à Taïwan. Le service est inclus. Laisser un pourboire peut même mettre mal à l'aise le serveur.",
        },
        {
          type: "text",
          content:
            "Dans beaucoup de restaurants, tu reçois un bon de commande papier (菜單 càidān ou 點菜單 diǎncàidān) où tu coches les plats et les quantités avec un crayon. Pas besoin de parler. Tu remets le papier au serveur. C'est pratique pour un débutant en chinois. Tu verras souvent les colonnes : 品名 (pǐnmíng, nom du plat), 數量 (shùliàng, quantité), 單價 (dānjià, prix unitaire). Coche, indique la quantité, remets la feuille, c'est tout. Dans les restaurants plus haut de gamme ou les stands de marché de nuit, il faut commander à l'oral : c'est là que 我要... et 給我... servent. Dans certains restaurants modernes, la commande se fait aussi par tablette ou QR code avec menu numérique, souvent disponible en anglais dans les zones touristiques. Autre système courant : les distributeurs automatiques de tickets (券 quàn) à l'entrée, surtout dans les restaurants de ramen japonais très populaires à Taïwan.",
        },
        {
          type: "tip",
          content:
            "La phrase à connaître au restaurant : 有什麼推薦的嗎？(yǒu shénme tuījiàn de ma? « vous recommandez quoi ? »). Les Taïwanais adorent recommander leur nourriture et tu obtiendras le meilleur plat de la maison. Autre astuce : dis 跟他一樣 (gēn tā yīyàng, la même chose que lui) en pointant le plat d'un autre client. C'est courant à Taïwan. Personne ne sera offensé : au contraire, c'est un compliment indirect pour le plat. Si tu veux demander ce qu'un autre client mange, tu peux dire : 請問他吃的是什麼？(qǐngwèn tā chī de shì shénme? « excusez-moi, qu'est-ce qu'il mange ? »). Le serveur te répondra avec plaisir.",
        },
        {
          type: "warning",
          content:
            "Les allergies alimentaires à Taïwan : la cuisine taïwanaise utilise beaucoup de 花生 huāshēng (cacahuètes), 蝦 xiā (crevettes), 醬油 jiàngyóu (sauce soja, qui contient du blé), et 味精 wèijīng (MSG/glutamate). Si tu as des allergies, apprends par cœur : 我對...過敏 (wǒ duì...guòmǐn, je suis allergique à...). Écris-le aussi sur une carte que tu montreras. Certains vendeurs de marché de nuit ne comprennent pas toujours bien les étrangers dans le bruit ambiant. Les phrases à savoir : 這個有花生嗎？(zhège yǒu huāshēng ma? « est-ce qu'il y a des cacahuètes dedans ? »), 我不能吃海鮮 (wǒ bù néng chī hǎixiān, je ne peux pas manger de fruits de mer), 我對蝦過敏，吃了會很嚴重 (wǒ duì xiā guòmǐn, chī le huì hěn yánzhòng : je suis allergique aux crevettes, ça peut être grave si j'en mange). Taïwan est un pays où l'on prend les allergies au sérieux, mais c'est à toi de le dire clairement. Prépare une carte en chinois avec tes allergies : les pharmacies et hôpitaux sont aussi très accessibles en cas de problème.",
        },
      ],
    },
    {
      title: "La cuisine taïwanaise",
      type: "theory",
      content: [
        {
          type: "text",
          content:
            "La nourriture est le premier sujet de conversation à Taïwan. Les Taïwanais se saluent avec 你吃了嗎？(nǐ chī le ma? « tu as mangé ? ») au lieu de « ça va ? ». Savoir commander est donc le premier besoin d'un étranger. La commande varie selon le type d'établissement.\n\n**Stand de rue ou marché de nuit.** Commande orale : on pointe du doigt, on paye en espèces. Il n'y a pas toujours de menu : regarde ce que les autres commandent.\n\n**Restaurant avec menu.** Souvent un formulaire papier (菜單 càidān) où tu coches les plats et la quantité. Pas besoin de parler au serveur. Donne le papier. C'est pratique pour les débutants en chinois.\n\n**Supérette.** Les 7-Eleven et FamilyMart ont un micro-ondes. Achète un bento (便當 biàndāng), on te demandera 要加熱嗎？(yào jiārè ma? « voulez-vous réchauffer ? »), réponds 好 (oui) ou 不用 (bú yòng, pas besoin).\n\n**Restaurant de hot pot** (火鍋 huǒguō). Tu choisis une base de bouillon (麻辣 málà pour épicé, 番茄 fānqié pour tomate, 藥膳 yàoshàn pour herbes chinoises), puis les ingrédients au buffet. C'est la sortie habituelle des Taïwanais, entre amis, en couple ou en famille.\n\n**Les plats à connaître.** Ils sont partout : 滷肉飯 (lǔ ròu fàn, riz au porc braisé : le plat national, 35-50 NT$, dans chaque restaurant), 牛肉麵 (niú ròu miàn, soupe de nouilles au bœuf : Taïwan en est obsédé, il y a même un festival annuel à Taipei), 小籠包 (xiǎo lóng bāo, raviolis vapeur : inventés à Shanghai, mais Taïwan prétend les avoir perfectionnés grâce à 鼎泰豐 Dǐn Tài Fēng / Din Tai Fung), 珍珠奶茶 (zhēn zhū nǎi chá, bubble tea : inventé à Taïwan à Taichung en 1983 par le salon de thé 春水堂 Chūn Shuǐ Táng, une fierté nationale), 蚵仔煎 (ô-á-jiān en taïwanais, prononciation standard : é zǐ jiān, omelette aux huîtres : un classique des marchés de nuit), 臭豆腐 (chòu dòu fu, tofu puant : l'odeur est horrible, et ceux qui l'aiment gagnent le respect des Taïwanais), 鳳梨酥 (fèng lí sū, gâteau à l'ananas : le souvenir que tout le monde ramène de Taïwan, la marque 微熱山丘 Wēirè Shānqiū / SunnyHills est la référence).",
        },
        {
          type: "text",
          content:
            "À Taïwan, le petit-déjeuner se prend souvent dehors. Les 早餐店 (zǎocān diàn, littéralement « boutique de petit-déjeuner »), présents dans chaque quartier, sont de petits restaurants qui ouvrent dès 5h-6h du matin et ferment vers 11h. Le menu typique : 蛋餅 (dàn bǐng, crêpe roulée aux œufs : le classique, souvent garnie de maïs, jambon ou thon), 燒餅油條 (shāobǐng yóutiáo, galette feuilletée avec beignet frit : le petit-déjeuner traditionnel chinois), 飯糰 (fàntuán, boule de riz gluant fourrée : avec 油條, viande séchée, légumes marinés), 豆漿 (dòujiāng, lait de soja : chaud ou froid, sucré 甜 ou salé 鹹), 蘿蔔糕 (luóbo gāo, galette de radis blanc : frite à la poêle, servie avec de la sauce soja). Un petit-déjeuner complet coûte entre 50 et 80 NT$. Les 早餐店 sont un lieu social important : beaucoup de Taïwanais y vont tous les matins et connaissent personnellement le patron.",
        },
        {
          type: "text",
          content:
            "Le bubble tea (珍珠奶茶 zhēnzhū nǎichá), inventé à Taichung en 1983 par le salon de thé 春水堂 (Chūn Shuǐ Táng), est une fierté nationale. Les chaînes les plus populaires : 50嵐 (Wǔshí Lán), 清心福全 (Qīngxīn Fúquán), CoCo都可. Quand tu commandes, on te pose deux questions. Le niveau de sucre : 全糖 (quán táng, 100%), 半糖 (bàn táng, 50%), 微糖 (wēi táng, 30%), 無糖 (wú táng, 0%). Le niveau de glace : 正常冰 (zhèngcháng bīng, normal), 少冰 (shǎo bīng, peu de glace), 去冰 (qù bīng, sans glace). Les Taïwanais commandent souvent 半糖少冰 ou 微糖去冰. Commande 半糖少冰 la première fois : c'est le bon équilibre.",
        },
        {
          type: "example",
          native: "我要一杯珍珠奶茶，半糖少冰。",
          romanization: "Wǒ yào yì bēi zhēnzhū nǎichá, bàn táng shǎo bīng.",
          translation:
            "Je voudrais un bubble tea, 50% de sucre et peu de glace.",
          content: "La commande standard du bubble tea : boisson + sucre + glace.",
        },
        {
          type: "text",
          content:
            "Le gâteau à l'ananas (鳳梨酥 fènglísū) est le souvenir que tout le monde ramène de Taïwan. Un petit sablé fourré de pâte d'ananas (ou mélange ananas-melon d'hiver pour les versions traditionnelles). Les marques les plus réputées : 佳德 (Jiā Dé, Chia Te : longues files d'attente devant leur boutique à Taipei), 微熱山丘 (Wēirè Shānqiū, SunnyHills : 100% ananas, plus acidulé), et 小潘 (Xiǎo Pān, excellent rapport qualité-prix). Un coffret de 12 pièces coûte entre 300 et 500 NT$ selon la marque.",
        },
        {
          type: "text",
          content:
            "Quelques mots utiles pour tes préférences : 素食 (sùshí) = végétarien, 辣 (là) = piquant, 不辣 (bú là) = pas piquant. La cuisine taïwanaise est généralement moins épicée que la cuisine du Sichuan, mais mieux vaut demander.",
        },
        {
          type: "text",
          content:
            "Le hot pot (火鍋 huǒguō) est la sortie favorite des Taïwanais, entre amis, en couple, en famille. C'est une fondue chinoise : un bouillon qui mijote au centre de la table, et tu y plonges les ingrédients de ton choix. Première étape : choisir la base de bouillon. Les options classiques : 麻辣 (málà, épicé au poivre du Sichuan), 番茄 (fānqié, tomate), 藥膳 (yàoshàn, herbes médicinales chinoises), 昆布 (kūnbù, algue kombu, léger). Beaucoup de restaurants proposent un pot divisé en deux (鴛鴦鍋 yuānyāng guō, « pot mandarin duck ») pour avoir deux bouillons différents. Ensuite, tu te sers au buffet d'ingrédients : viandes tranchées fin, légumes, tofu, fruits de mer, nouilles, boulettes.",
        },
        {
          type: "example",
          native: "我們要鴛鴦鍋，一個麻辣，一個番茄。",
          romanization: "Wǒmen yào yuānyāng guō, yí ge málà, yí ge fānqié.",
          translation:
            "Nous voudrions un pot double, un côté épicé et un côté tomate.",
          content: "鴛鴦鍋 permet de satisfaire ceux qui aiment le piquant et ceux qui ne l'aiment pas.",
        },
        {
          type: "example",
          native: "可以不要辣嗎？",
          romanization: "kěyǐ bú yào là ma?",
          translation: "C'est possible sans piquant ?",
          content: "可以...嗎？ = est-ce possible de... ? Très utile au restaurant.",
        },
      ],
    },
    {
      title: "Les marchés de nuit",
      type: "culture",
      content: [
        {
          type: "text",
          content:
            "Les marchés de nuit (夜市 yèshì) sont des lieux de vie : les familles, les amis et les couples viennent y manger, jouer et flâner. Les plus célèbres de Taipei sont 士林夜市 (Shìlín yèshì, marché de Shilin) et 饒河夜市 (Ráohé yèshì, marché de Raohe).",
        },
        {
          type: "text",
          content:
            "L'expression du marché de nuit : 好吃 (hǎochī) = délicieux. Tu l'entendras partout et tu la diras toi-même. Pour demander à goûter : 可以試吃嗎？(kěyǐ shìchī ma?) = « On peut goûter ? ». Beaucoup de stands offrent des dégustations.",
        },
        {
          type: "example",
          native: "好吃！",
          romanization: "hǎochī!",
          translation: "C'est délicieux !",
          content: "好 (bon) + 吃 (manger) = bon à manger.",
        },
        {
          type: "example",
          native: "可以試吃嗎？",
          romanization: "kěyǐ shìchī ma?",
          translation: "On peut goûter ?",
          content: "試 (shì) = essayer. 試吃 = essayer de manger = goûter/déguster.",
        },
        {
          type: "text",
          content:
            "À Taïwan, les reçus de caisse (統一發票 tǒngyī fāpiào) sont aussi des billets de loterie. Tous les deux mois, un tirage au sort a lieu avec des prix allant de 200 NT$ à 10 millions NT$. Garde tes tickets.",
        },
        {
          type: "tip",
          content:
            "Au marché de nuit, la plupart des stands ne prennent que du liquide. Prévois des petites coupures (100 NT$ et 50 NT$). Un plat coûte entre 60 et 120 NT$ (1,50 à 3,50 euros).",
        },
        {
          type: "tip",
          content:
            "Les marchés de nuit (夜市 yèshì) ont leurs règles non écrites.\n\n**On goûte avant d'acheter.** Pour les fruits, les stands proposent souvent des échantillons. Dis 可以試吃嗎？(kěyǐ shìchī ma? « puis-je goûter ? »).\n\n**On mange debout ou en marchant.** Les tables sont rares. Certains stands ont des chaises, mais la norme est de manger en déambulant.\n\n**On garde tous ses reçus** (統一發票 tǒngyī fāpiào). Ils participent à une loterie nationale bimestrielle. Le gros lot est de 10 millions NT$ (environ 285 000 euros). Les Taïwanais vérifient religieusement leurs numéros sur l'app officielle 統一發票兌獎. Même un reçu de 35 NT$ pour un thé peut gagner.\n\n**On signale ses allergies.** Beaucoup de plats contiennent des cacahuètes (花生 huāshēng), du sésame (芝麻 zhīma), des fruits de mer (海鮮 hǎixiān). Si tu es allergique, apprends 我對...過敏 (wǒ duì...guòmǐn, je suis allergique à...).\n\n**On paie surtout en espèces.** Certains grands stands acceptent LINE Pay ou la EasyCard, mais ne compte pas dessus : aie toujours des espèces.\n\n**On choisit son heure.** La plupart ouvrent vers 17h-18h et ferment vers minuit-1h. Le pic de fréquentation est entre 20h et 22h. C'est là qu'il y a le plus d'ambiance, mais aussi le plus de monde. Si tu veux éviter la foule, va vers 18h (début) ou après 22h30 (fin de soirée, certains stands bradent les restes). Le jour de la semaine compte aussi : les vendredis et samedis soir sont les plus chargés.",
        },
        {
          type: "warning",
          content:
            "Si tu es végétarien (素食 sùshí), tu mangeras bien à Taïwan. Le bouddhisme y a créé une culture végétarienne riche. Il y a des restaurants 素食 partout, reconnaissables au symbole 卍 (le svastika bouddhiste, qui n'a rien à voir avec le nazisme) ou au mot 素 en grand sur la devanture. Mais attention : le végétarisme taïwanais bouddhiste exclut souvent aussi l'ail (蒜 suàn), l'oignon (洋蔥 yángcōng), le poireau (韭菜 jiǔcài) et l'échalote (紅蔥頭 hóng cōngtóu) pour des raisons religieuses. Ce sont les « cinq aliments âcres » (五辛 wǔxīn) interdits dans le bouddhisme. Si tu dis juste 素食, on te servira sans viande ni ail ni oignon. Si tu veux du végétarien « normal » (style occidental, avec ail et oignon), précise : 我不吃肉，但是可以吃蒜和洋蔥 (wǒ bù chī ròu, dànshì kěyǐ chī suàn hé yángcōng : je ne mange pas de viande mais je mange de l'ail et de l'oignon). Il existe aussi le terme 蛋奶素 (dàn nǎi sù) pour ovo-lacto-végétarien (œufs et lait OK), et 全素 (quán sù) pour vegan strict. Taïwan est un des pays les plus faciles au monde pour être végétarien : les options sont partout et souvent délicieuses.",
        },
        {
          type: "text",
          content:
            "Il existe plus de 300 marchés de nuit (夜市 yèshì) à travers l'île. Les plus célèbres : 士林夜市 Shìlín yèshì (le plus grand de Taipei, un classique pour les touristes mais aussi les locaux), 饒河街夜市 Ráohé jiē yèshì (le plus ancien de Taipei, une longue rue couverte, célèbre pour son 胡椒餅 hújiāobǐng à l'entrée), 通化街夜市 Tōnghuà jiē yèshì (aussi appelé Linjiang, plus petit et plus local, fréquenté par les habitants du quartier de Da'an), 寧夏夜市 Níngxià yèshì (spécialisé dans la nourriture traditionnelle taïwanaise, souvent classé « meilleur marché de nuit pour la bouffe »), et en dehors de Taipei : 逢甲夜市 Féngjiǎ yèshì à Taichung (le plus grand de tout Taïwan, un labyrinthe de stands et de ruelles).\n\nIls ouvrent vers 17h-18h et ferment vers minuit-1h. On n'y va pas seulement pour manger : il y a aussi des jeux (夾娃娃機 jiá wáwa jī, machines à griffes que les Taïwanais adorent, 套圈圈 tào quānquān, lancer d'anneaux, 打彈珠 dǎ tánzhū, flipper), des vêtements, des accessoires, des coques de téléphone, des massages de pieds.\n\n**Le protocole.** On fait la queue sans couper (les Taïwanais sont très disciplinés pour ça), on paie avant de manger pour les stands à emporter, on mange debout ou en marchant (sauf les restaurants assis dans le marché). Certains marchés de nuit ont une zone de tables communes (座位區 zuòwèi qū). Cherche-la si tu veux t'asseoir.",
        },
        {
          type: "text",
          content:
            "Les 10 plats de marché de nuit à connaître, et comment les prononcer :\n1) 臭豆腐 chòudòufu (tofu puant, ça sent horrible mais c'est délicieux, l'épreuve classique des étrangers. Il existe en version frite, croustillante dehors et moelleuse dedans, servie avec du chou mariné)\n2) 滷肉飯 lǔròufàn (riz au porc braisé, un plat du quotidien, un bol de riz blanc nappé de porc émincé mijoté dans la sauce soja sucrée, souvent à moins de 50 NT$)\n3) 蚵仔煎 ézǐjiān (omelette aux huîtres, spécialité 100% taïwanaise, une crêpe épaisse avec des petites huîtres, des œufs et une sauce sucrée-épicée)\n4) 大腸包小腸 dàchángbāoxiǎocháng (littéralement « gros intestin enveloppe petit intestin », une saucisse de porc grillée dans un pain de riz gluant, garnie de légumes marinés et d'ail)\n5) 鹽酥雞 yánsūjī (poulet frit taïwanais aux épices, l'en-cas le plus courant des marchés de nuit : tu choisis tes morceaux et accompagnements dans une vitrine, c'est frit à la commande et assaisonné de sel, poivre et feuilles de basilic)\n6) 珍珠奶茶 zhēnzhūnǎichá (bubble tea, inventé à Taïwan à Taichung dans les années 1980, les perles de tapioca sont faites maison dans les bons stands)\n7) 芒果冰 mángguǒbīng (glace pilée à la mangue fraîche, surtout en été, de mai à septembre, quand les mangues d'Aiwen sont à leur meilleur)\n8) 蔥油餅 cōngyóubǐng (crêpe feuilletée à la ciboule, croustillante, huileuse, parfois servie avec un œuf au plat dessus)\n9) 胡椒餅 hújiāobǐng (pain au poivre et porc, cuit dans un four tandoori, la pâte est croustillante et la farce juteuse et poivrée)\n10) 豆花 dòuhuā (dessert au tofu soyeux, servi dans un sirop sucré avec des garnitures au choix : cacahuètes, haricots rouges, taro, perles de tapioca).",
        },
      ],
    },
  ],

  dialogue: {
    context:
      "Tu es au marché de nuit de Shilin (士林夜市) et tu commandes à un stand de cuisine de rue.",
    lines: [
      {
        speaker: "Vendeur",
        native: "你好！要吃什麼？",
        romanization: "nǐ hǎo! yào chī shénme?",
        french: "Bonjour ! Qu'est-ce que vous voulez manger ?",
      },
      {
        speaker: "Toi",
        native: "我要一碗滷肉飯，還有一杯珍珠奶茶。",
        romanization: "wǒ yào yì wǎn lǔròu fàn, háiyǒu yì bēi zhēnzhū nǎichá.",
        french: "Je voudrais un bol de riz au porc braisé et un bubble tea.",
        note: "還有 (háiyǒu) = et aussi, en plus.",
      },
      {
        speaker: "Vendeur",
        native: "要辣嗎？",
        romanization: "yào là ma?",
        french: "Vous voulez piquant ?",
      },
      {
        speaker: "Toi",
        native: "不要辣，謝謝。",
        romanization: "bú yào là, xièxiè.",
        french: "Pas piquant, merci.",
      },
      {
        speaker: "Vendeur",
        native: "好，一共八十五塊。",
        romanization: "hǎo, yígòng bāshíwǔ kuài.",
        french: "D'accord, 85 dollars en tout.",
        note: "一共 (yígòng) = en tout. 塊 (kuài) est le mot courant pour NT$ (dollars taïwanais).",
      },
      {
        speaker: "Toi",
        native: "好吃！謝謝！",
        romanization: "hǎochī! xièxiè!",
        french: "C'est délicieux ! Merci !",
      },
    ],
  },

  keyPoints: [
    "我要 + plat pour commander. 請給我 est la version polie.",
    "內用 = sur place, 外帶 = à emporter. On te posera cette question partout.",
    "Les marchés de nuit (夜市) : une cuisine pas chère, et des reçus qui servent de billets de loterie.",
    "好吃 = délicieux. 素食 = végétarien. 辣/不辣 = piquant/pas piquant.",
  ],

  vocabulary: [
    {
      term: "我要",
      romanization: "wǒ yào",
      reading: "ㄨㄛˇ ㄧㄠˋ",
      french: "Je veux, je voudrais",
      english: "I want",
      example: {
        sentence: "我要一碗麵。",
        romanization: "wǒ yào yì wǎn miàn.",
        translation: "Je voudrais un bol de nouilles.",
      },
    },
    {
      term: "給我",
      romanization: "gěi wǒ",
      reading: "ㄍㄟˇ ㄨㄛˇ",
      french: "Donnez-moi",
      english: "Give me",
      example: {
        sentence: "請給我一杯水。",
        romanization: "qǐng gěi wǒ yì bēi shuǐ.",
        translation: "Donnez-moi un verre d'eau, s'il vous plaît.",
      },
    },
    {
      term: "內用",
      romanization: "nèiyòng",
      reading: "ㄋㄟˋ ㄩㄥˋ",
      french: "Sur place",
      english: "Dine in",
      example: {
        sentence: "我要內用。",
        romanization: "wǒ yào nèiyòng.",
        translation: "Je mange sur place.",
      },
    },
    {
      term: "外帶",
      romanization: "wàidài",
      reading: "ㄨㄞˋ ㄉㄞˋ",
      french: "À emporter",
      english: "Takeout",
      example: {
        sentence: "外帶，謝謝。",
        romanization: "wàidài, xièxiè.",
        translation: "À emporter, merci.",
      },
    },
    {
      term: "好吃",
      romanization: "hǎochī",
      reading: "ㄏㄠˇ ㄔ",
      french: "Délicieux",
      english: "Delicious",
      example: {
        sentence: "這個很好吃！",
        romanization: "zhège hěn hǎochī!",
        translation: "C'est très bon !",
      },
    },
    {
      term: "滷肉飯",
      romanization: "lǔròu fàn",
      reading: "ㄌㄨˇ ㄖㄡˋ ㄈㄢˋ",
      french: "Riz au porc braisé",
      english: "Braised pork rice",
      example: {
        sentence: "台灣的滷肉飯很好吃。",
        romanization: "Táiwān de lǔròu fàn hěn hǎochī.",
        translation: "Le riz au porc braisé taïwanais est délicieux.",
      },
    },
    {
      term: "珍珠奶茶",
      romanization: "zhēnzhū nǎichá",
      reading: "ㄓㄣ ㄓㄨ ㄋㄞˇ ㄔㄚˊ",
      french: "Bubble tea",
      english: "Bubble milk tea",
      example: {
        sentence: "我每天喝珍珠奶茶。",
        romanization: "wǒ měitiān hē zhēnzhū nǎichá.",
        translation: "Je bois du bubble tea tous les jours.",
      },
    },
    {
      term: "水",
      romanization: "shuǐ",
      reading: "ㄕㄨㄟˇ",
      french: "Eau",
      english: "Water",
      example: {
        sentence: "請給我一杯水。",
        romanization: "qǐng gěi wǒ yì bēi shuǐ.",
        translation: "Un verre d'eau, s'il vous plaît.",
      },
    },
    {
      term: "飯",
      romanization: "fàn",
      reading: "ㄈㄢˋ",
      french: "Riz (cuit), repas",
      english: "Rice / meal",
      example: {
        sentence: "你吃飯了嗎？",
        romanization: "nǐ chīfàn le ma?",
        translation: "Tu as mangé ? (salutation courante)",
      },
    },
    {
      term: "麵",
      romanization: "miàn",
      reading: "ㄇㄧㄢˋ",
      french: "Nouilles",
      english: "Noodles",
      example: {
        sentence: "牛肉麵很好吃。",
        romanization: "niúròu miàn hěn hǎochī.",
        translation: "La soupe de nouilles au bœuf est délicieuse.",
      },
    },
    {
      term: "辣",
      romanization: "là",
      reading: "ㄌㄚˋ",
      french: "Piquant, épicé",
      english: "Spicy",
      example: {
        sentence: "這個太辣了！",
        romanization: "zhège tài là le!",
        translation: "C'est trop piquant !",
      },
    },
    {
      term: "素食",
      romanization: "sùshí",
      reading: "ㄙㄨˋ ㄕˊ",
      french: "Végétarien",
      english: "Vegetarian",
      example: {
        sentence: "有素食的嗎？",
        romanization: "yǒu sùshí de ma?",
        translation: "Vous avez des plats végétariens ?",
      },
    },
    {
      term: "買單",
      romanization: "mǎidān",
      reading: "ㄇㄞˇ ㄉㄢ",
      french: "L'addition",
      english: "The bill / check",
      example: {
        sentence: "我要買單。",
        romanization: "wǒ yào mǎidān.",
        translation: "Je voudrais l'addition.",
      },
    },
    {
      term: "碗",
      romanization: "wǎn",
      reading: "ㄨㄢˇ",
      french: "Bol (classificateur)",
      english: "Bowl (measure word)",
      example: {
        sentence: "一碗滷肉飯。",
        romanization: "yì wǎn lǔròu fàn.",
        translation: "Un bol de riz au porc braisé.",
      },
    },
    {
      term: "喝",
      romanization: "hē",
      reading: "ㄏㄜ",
      french: "Boire",
      english: "To drink",
      example: {
        sentence: "你要喝什麼？",
        romanization: "nǐ yào hē shénme?",
        translation: "Qu'est-ce que tu veux boire ?",
      },
    },
    {
      term: "飽",
      romanization: "bǎo",
      reading: "ㄅㄠˇ",
      french: "Rassasié",
      english: "Full (after eating)",
      example: {
        sentence: "我吃飽了。",
        romanization: "wǒ chī bǎo le.",
        translation: "J'ai assez mangé.",
      },
    },
  ],

  exercises: [
    {
      id: "unit-09-ex1",
      type: "translate",
      question: "Comment dit-on « Je voudrais un bol de nouilles au bœuf » ?",
      correctAnswer: "我要一碗牛肉麵",
      options: [
        "我要一碗牛肉麵",
        "給我一碗滷肉飯",
        "我吃牛肉麵",
        "我要一杯牛肉麵",
      ],
      optionsHint: [
        "wǒ yào yì wǎn niúròu miàn",
        "gěi wǒ yì wǎn lǔròufàn",
        "wǒ chī niúròu miàn",
        "wǒ yào yì bēi niúròu miàn",
      ],
      optionsReading: ["ㄨㄛˇ ㄧㄠˋ ㄧˋ ㄨㄢˇ ㄋㄧㄡˊ ㄖㄡˋ ㄇㄧㄢˋ", "ㄍㄟˇ ㄨㄛˇ ㄧˋ ㄨㄢˇ ㄌㄨˇ ㄖㄡˋ ㄈㄢˋ", "ㄨㄛˇ ㄔ ㄋㄧㄡˊ ㄖㄡˋ ㄇㄧㄢˋ", "ㄨㄛˇ ㄧㄠˋ ㄧˋ ㄅㄟ ㄋㄧㄡˊ ㄖㄡˋ ㄇㄧㄢˋ"],
    },
    {
      id: "unit-09-ex2",
      type: "comprehension",
      question: "Que signifie 內用還是外帶 ?",
      correctAnswer: "Sur place ou à emporter ?",
      options: [
        "Sur place ou à emporter ?",
        "Piquant ou pas piquant ?",
        "Grand ou petit ?",
        "Chaud ou froid ?",
      ],
      hint: "nèiyòng háishì wàidài",
    },
    {
      id: "unit-09-ex3",
      type: "fill-blank",
      question: "這個很___！(C'est délicieux !)",
      correctAnswer: "好吃",
      options: ["好吃", "好喝", "好看", "好玩"],
      optionsHint: ["hǎochī", "hǎohē", "hǎokàn", "hǎowán"],
      optionsReading: ["ㄏㄠˇ ㄔ", "ㄏㄠˇ ㄏㄜ", "ㄏㄠˇ ㄎㄢˋ", "ㄏㄠˇ ㄨㄢˊ"],
      hint: "好 + quel verbe pour « manger » ?",
      hintReading: "好 + quel verbe pour « manger » ?",
    },
    {
      id: "unit-09-ex4",
      type: "translate",
      question: "Que signifie 可以試吃嗎 ?",
      correctAnswer: "On peut goûter ?",
      options: [
        "On peut goûter ?",
        "C'est bon à manger ?",
        "On peut payer ?",
        "C'est combien ?",
      ],
      hint: "kěyǐ shìchī ma",
    },
    {
      id: "unit-09-ex5",
      type: "comprehension",
      question: "Quel plat est considéré comme le plat national de Taïwan ?",
      correctAnswer: "滷肉飯 (riz au porc braisé)",
      options: [
        "滷肉飯 (riz au porc braisé)",
        "小籠包 (raviolis vapeur)",
        "牛肉麵 (nouilles au bœuf)",
        "珍珠奶茶 (bubble tea)",
      ],
    },
    {
      id: "unit-09-ex6",
      type: "fill-blank",
      question: "不要___，謝謝。(Pas piquant, merci.)",
      correctAnswer: "辣",
      options: ["辣", "甜", "鹹", "酸"],
      optionsHint: ["là", "tián", "xián", "suān"],
      optionsReading: ["ㄌㄚˋ", "ㄊㄧㄢˊ", "ㄒㄧㄢˊ", "ㄙㄨㄢ"],
      hint: "Quel caractère signifie « piquant » ?",
    },
    {
      id: "unit-09-ex7",
      type: "listen",
      question: "我要一碗滷肉飯，外帶。",
      correctAnswer: "Je voudrais un bol de lu rou fan, à emporter.",
      options: [
        "Je voudrais un bol de lu rou fan, à emporter.",
        "Je voudrais du bubble tea.",
        "L'addition s'il vous plaît.",
        "C'est délicieux !",
      ],
      hint: "wǒ yào yì wǎn lǔròufàn, wàidài.",
    },
  ],

  requiredScore: 0.6,
  prerequisites: ["unit-08"],
};
