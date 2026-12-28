import type { CourseUnit } from "@/types/course";

export const unit02: CourseUnit = {
  id: "unit-02",
  number: 2,
  title: "Les tons : l'arme secrète",
  titleNative: "聲調——秘密武器",
  chapter: 1,
  description:
    "Maîtrise les quatre tons du mandarin et le ton neutre. Les tons changent le sens des mots : sans eux, tu parles une autre langue.",
  icon: "聲",

  sections: [
    {
      title: "Pourquoi les tons changent tout",
      type: "theory",
      content: [
        {
          type: "text",
          content:
            "Le mandarin est une langue tonale : la hauteur et la direction de la voix changent le sens du mot. Un même son peut signifier quatre choses totalement différentes selon le ton utilisé. Ce n'est pas de l'intonation émotionnelle comme en français — c'est du vocabulaire pur. Si tu ne retiens qu'une seule chose de tout ce cours, que ce soit ceci : les tons ne sont pas un « bonus » ni une « amélioration » de ta prononciation — ils font partie intégrante de chaque mot. Un mot prononcé avec le mauvais ton n'est pas un mot mal prononcé, c'est un AUTRE mot. C'est comme si tu disais « poisson » au lieu de « poison » en français : ce ne sont pas des variantes du même mot, ce sont des mots différents.",
        },
        {
          type: "text",
          content:
            "Il y a quatre tons principaux et un ton neutre (léger). Chaque ton est représenté par un accent sur la voyelle en pinyin, et par un symbole spécifique en zhuyin (bopomofo, le système phonétique taïwanais). Le premier ton (ˉ) est haut et plat, comme quand tu chantes une note tenue. Le deuxième ton (ˊ) monte, comme quand tu dis « Hein ? » avec surprise. Le troisième ton (ˇ) descend puis remonte, comme quand tu hésites « Hmm... ». Le quatrième ton (ˋ) descend brusquement, comme un ordre sec « Non ! ». En linguistique, on représente souvent les tons sur une échelle de 1 (le plus bas) à 5 (le plus haut). Le ton 1 se note 55 (haut-haut), le ton 2 se note 35 (milieu vers haut), le ton 3 se note 214 (bas, très bas, puis milieu), et le ton 4 se note 51 (haut vers très bas). Cette notation peut sembler abstraite, mais elle aide à comprendre que les tons ne sont pas des « accents » vagues — ce sont des trajectoires vocales très précises.",
        },
        {
          type: "example",
          native: "媽 麻 馬 罵",
          romanization: "mā má mǎ mà",
          translation:
            "maman / chanvre / cheval / insulter — Quatre sens pour un même son !",
          content:
            "L'exemple classique : mā (ton 1) = maman, má (ton 2) = chanvre, mǎ (ton 3) = cheval, mà (ton 4) = insulter. En ajoutant le ton neutre, on obtient 嗎 (ma, particule interrogative). Cela donne la phrase célèbre utilisée par tous les professeurs de chinois : 媽媽罵馬的麻嗎？(māma mà mǎ de má ma? — Est-ce que maman insulte le chanvre du cheval ?). Absurde, mais mémorable.",
        },
        {
          type: "tip",
          content:
            "Astuce gestuelle : accompagne chaque ton d'un geste de la main. Ton 1 : main à plat devant toi. Ton 2 : main qui monte. Ton 3 : main qui plonge et remonte (en V). Ton 4 : main qui tranche vers le bas. Ton corps mémorise plus vite que ton cerveau.",
        },
        {
          type: "text",
          content:
            "Les tons et le zhuyin (bopomofo) — la particularité taïwanaise :\n\nA Taïwan, on n'utilise pas le pinyin dans la vie quotidienne mais le zhuyin (注音符號), aussi appelé bopomofo. Les marques tonales en zhuyin sont placées à droite du symbole phonétique : le ton 2 est marqué par ˊ, le ton 3 par ˇ, le ton 4 par ˋ. Le ton 1 n'a AUCUNE marque — c'est le ton par défaut. Le ton neutre est marqué par un point en haut : ˙. Ce système est enseigné à tous les enfants taïwanais dès la première année d'école et reste utilisé partout : claviers de téléphone, dictionnaires, sous-titres pour enfants. En tant qu'apprenant, tu n'es pas obligé de maîtriser le zhuyin immédiatement, mais tu le rencontreras constamment à Taïwan — sur les menus, dans les livres pour enfants, et surtout sur les claviers. Beaucoup d'apprenants sérieux finissent par l'apprendre car il a un avantage sur le romanization: il ne crée pas d'interférences avec la prononciation française ou anglaise. Quand tu vois « shi » en pinyin, ton cerveau français veut prononcer « chi ». Avec le zhuyin ㄕ, il n'y a pas d'ambiguïté.",
        },
        {
          type: "text",
          content:
            "Le rythme et la prosodie — au-delà des tons individuels :\n\nLes tons ne fonctionnent pas en isolation. Dans une phrase, ils créent une mélodie globale — c'est la prosodie. Le mandarin a un rythme naturel basé sur des groupes de 2 à 4 syllabes. Chaque groupe forme une « unité rythmique » avec ses propres tensions tonales. C'est pour ça qu'un mot peut sonner différent seul et dans une phrase. Par exemple, 謝謝 (xièxiè, merci) prononcé seul a deux tons 4 très nets. Mais dans une phrase rapide comme 好的謝謝 (hǎo de xièxiè, « OK merci »), le deuxième 謝 s'allège presque en ton neutre. C'est naturel et correct — pas une erreur. L'oreille s'entraîne en écoutant des locuteurs natifs dans des situations réelles : podcasts taïwanais, dramas, conversations au marché. Ne te contente pas des enregistrements de manuel qui sont artificiellement lents et clairs.",
        },
        {
          type: "text",
          content:
            "Le ton neutre (ton 5 ou ton léger) est court et sans accent particulier. Il apparaît souvent sur la deuxième syllabe de certains mots courants : 媽媽 (māma, maman), 爸爸 (bàba, papa). La deuxième syllabe est prononcée légèrement, sans insister.",
        },
        {
          type: "text",
          content:
            "Comment produire PHYSIQUEMENT chaque ton :\n\n**Ton 1 (ˉ) — Haut et plat** : Imagine que tu chantes une note haute et que tu la tiens. Ta voix ne monte ni ne descend. C'est comme quand un médecin te demande de dire « aaaa » — une note stable. En français, on utilise naturellement cette hauteur quand on dit « mais oui ! » sur un ton affirmatif. Le piège : les Français ont tendance à laisser la voix descendre en fin de syllabe. En ton 1, il faut MAINTENIR la hauteur jusqu'au bout.\n\n**Ton 2 (ˊ) — Montant** : C'est le ton le plus naturel pour un Français car il ressemble à l'intonation interrogative. Quand tu dis « Hein ?! » avec surprise, ta voix monte exactement comme un ton 2. Ou quand tu dis « Quoi ? » — cette montée de la voix, c'est le ton 2. Pars du milieu et monte franchement vers le haut.\n\n**Ton 3 (ˇ) — Descend puis remonte** : C'est le ton le plus difficile. Imagine le son que tu fais quand tu réfléchis : « mmmh... » avec une voix qui descend dans les graves puis remonte légèrement. IMPORTANT : en conversation rapide, le ton 3 ne remonte presque jamais complètement — on prononce souvent juste la partie basse (« half third tone » ou 半三聲). C'est la norme à Taïwan, pas une erreur.\n\n**Ton 4 (ˋ) — Descendant brusque** : C'est le ton de l'autorité. Comme quand tu dis « NON ! » catégoriquement, ou « STOP ! » — une chute brutale de la voix du haut vers le bas. Ne le prononce pas doucement : le ton 4 doit être net et tranchant. Les Français ont tendance à l'adoucir, ce qui le rend méconnaissable.\n\n**Ton neutre (輕聲)** : Pas vraiment un ton, plutôt une absence de ton. Court, léger, sans accent. On le trouve dans les suffixes (嗎, 的, 了, 吧) et la deuxième syllabe des mots redoublés (媽媽 māma). Il prend sa hauteur du ton précédent.",
        },
        {
          type: "warning",
          content:
            "Les 5 erreurs tonales que TOUS les francophones font :\n\n1. **Confondre ton 2 et ton 3** : En français, on n'a pas de distinction entre un son montant et un son qui descend-remonte. Pour ton oreille française, les deux sonnent « montant ». Astuce : le ton 2 part du milieu et va vers le HAUT (comme « Quoi ? »). Le ton 3 part du milieu, descend dans les GRAVES, puis remonte à peine.\n\n2. **Adoucir le ton 4** : Les Français parlent avec une intonation relativement plate. Le ton 4 demande une chute BRUTALE que nous n'utilisons jamais naturellement. Exagère-le au début — même si tu as l'impression de crier.\n\n3. **Laisser tomber le ton 1** : Au lieu de maintenir la note haute, les Français laissent la voix descendre naturellement en fin de syllabe. Résultat : ça sonne comme un ton 4 raté.\n\n4. **Ignorer les tons dans les phrases** : Beaucoup de débutants prononcent correctement les tons des mots isolés mais les oublient dans les phrases. C'est normal au début, mais il faut en être conscient.\n\n5. **Ne pas pratiquer les tons assez tôt** : « Je ferai les tons plus tard » est la phrase qui garantit l'échec. Les tons sont du vocabulaire, pas de la décoration.",
        },
        {
          type: "tip",
          content:
            "Méthode des 5 minutes par jour pour les tons :\n\n1. Choisis 5 mots du vocabulaire du jour\n2. Prononce chaque mot 5 fois en exagérant le ton (comme un acteur)\n3. Enregistre-toi avec ton téléphone\n4. Écoute et compare avec l'audio du cours\n5. Recommence jusqu'à ce que ça colle\n\nFais ça TOUS LES JOURS pendant les 4 premières semaines. Après, les tons deviennent automatiques.",
        },
        {
          type: "tip",
          content:
            "Astuce mnémotechnique pour les 4 tons : Ton 1 = une ambulance au loin (sirène constante et haute). Ton 2 = un enfant surpris « Ah bon ?! ». Ton 3 = un ado blasé « mouais... ». Ton 4 = un père qui dit « Non ! » à son enfant. Associe chaque ton à cette image et la mémorisation sera instantanée.",
        },
        {
          type: "text",
          content:
            "Voici 10 paires de mots où seul le ton change. C'est la preuve que les tons ne sont pas optionnels — ils SONT le mot :\n\n• 買 mǎi (acheter, ton 3) vs 賣 mài (vendre, ton 4) — un caractère d'écart, un monde de différence\n• 問 wèn (demander, ton 4) vs 吻 wěn (embrasser, ton 3) — attention en demandant ton chemin\n• 湯 tāng (soupe, ton 1) vs 糖 táng (sucre, ton 2) — au restaurant, la confusion classique\n• 睡覺 shuìjiào (dormir) vs 水餃 shuǐjiǎo (raviolis) — classique au marché de nuit taïwanais\n• 杯 bēi (verre, ton 1) vs 北 běi (nord, ton 3) — au café ou en donnant des directions\n• 書 shū (livre, ton 1) vs 熟 shú (mûr/familier, ton 2) — en librairie ou au marché\n• 四 sì (quatre, ton 4) vs 十 shí (dix, ton 2) — le cauchemar des débutants quand on paie\n• 是 shì (être, ton 4) vs 師 shī (professeur, ton 1) — dans les présentations\n• 飛 fēi (voler, ton 1) vs 肥 féi (gras, ton 2) — ne confonds pas à table\n• 吃 chī (manger, ton 1) vs 遲 chí (en retard, ton 2) — « je mange » vs « je suis en retard »",
        },
        {
          type: "comparison",
          content:
            "Le français n'est pas une langue tonale mais utilise l'intonation pour exprimer des émotions ou marquer les questions. En chinois, l'intonation change le SENS du mot, pas l'émotion. C'est comme si en français, dire « pain » en montant la voix voulait dire « vin » et en la descendant voulait dire « bain ». Imagine la confusion si tu demandais du « vin » au boulanger ! C'est exactement ce que vivent les Chinois quand un étranger ne fait pas les tons. En français, « Tu viens » avec une voix montante est une question et avec une voix descendante une affirmation — mais le mot « viens » garde le même sens. En mandarin, changer la direction de la voix sur une syllabe change le mot lui-même. Cette différence fondamentale explique pourquoi les tons sont si difficiles à intégrer pour un francophone : notre cerveau traite la hauteur de la voix comme de l'émotion, pas comme du vocabulaire. Il faut littéralement reprogrammer cette habitude.",
        },
        {
          type: "text",
          content:
            "Les tons à Taïwan — particularités locales :\n\nLe mandarin parlé à Taïwan (國語, guóyǔ) a quelques particularités tonales par rapport au mandarin de Chine continentale (普通話, pǔtōnghuà). La différence la plus notable : le ton 3 est souvent prononcé comme un ton bas sans remontée (le « half third tone » mentionné plus haut). C'est tellement courant à Taïwan que c'est la norme, pas l'exception. Quand un Taïwanais dit 你好, le nǐ sonne presque comme un ton bas et plat, pas comme une descente-remontée complète.\n\nAutre particularité : le ton neutre est moins fréquent dans le mandarin taïwanais que dans le mandarin continental. Là où un Pékinois dira 東西 (dōngxi, avec xi en ton neutre léger), un Taïwanais dira souvent dōngxī avec un ton 1 plus marqué sur le deuxième caractère.\n\nEnfin, l'intonation générale du mandarin taïwanais est souvent décrite comme plus « douce » ou plus « chantante » que le mandarin pékinois. Les tons sont légèrement moins exagérés, le débit est parfois plus lent, et l'influence du taïwanais (閩南語, mǐnnányǔ) se ressent dans certaines intonations. Ne sois pas surpris si les tons que tu entends dans la rue à Taipei ne correspondent pas exactement aux enregistrements de manuel : c'est le mandarin vivant, celui que tu apprendras à parler naturellement.",
        },
      ],
    },
    {
      title: "Le sandhi tonal",
      type: "grammar",
      content: [
        {
          type: "text",
          content:
            "En pratique, les tons ne sont pas toujours prononcés tels quels. Certaines combinaisons provoquent un changement automatique appelé « sandhi tonal » (變調, biàndiào en chinois). C'est une règle de prononciation, pas d'écriture : le pinyin garde le ton original, mais tu prononces différemment. Le mot « sandhi » vient du sanskrit et signifie « jonction » — c'est ce qui se passe quand deux tons se rencontrent et que l'un s'adapte à l'autre. Il y a trois règles principales à connaître, et elles s'appliquent systématiquement. Une fois que tu les auras intégrées, elles deviendront aussi naturelles que la liaison en français (« les amis » → « lézami »).",
        },
        {
          type: "warning",
          content:
            "Règle n°1 : Quand deux tons 3 se suivent, le premier devient un ton 2. C'est pour ça que 你好 s'écrit nǐ hǎo mais se prononce « ní hǎo ». Le pinyin ne change pas, mais ta bouche dit ton 2 + ton 3.",
        },
        {
          type: "example",
          native: "你好",
          romanization: "nǐ hǎo → (prononcé) ní hǎo",
          translation: "Bonjour — Le premier ton 3 devient ton 2 à l'oral.",
          content: "Sandhi tonal : deux tons 3 consécutifs → le premier passe en ton 2.",
        },
        {
          type: "text",
          content:
            "Autres exemples courants du sandhi ton 3 + ton 3 que tu entendras tous les jours à Taïwan :\n\n• 可以 kěyǐ → kéyǐ (pouvoir, OK) — l'un des mots les plus fréquents\n• 很好 hěn hǎo → hén hǎo (très bien)\n• 所以 suǒyǐ → suóyǐ (donc, alors)\n• 老闆 lǎobǎn → láobǎn (patron, boss) — indispensable au restaurant\n• 洗澡 xǐzǎo → xízǎo (prendre une douche)\n• 水果 shuǐguǒ → shuíguǒ (fruit)\n• 小姐 xiǎojiě → xiáojiě (mademoiselle — attention, dans certains contextes à Taïwan ce terme peut être mal interprété, préfère 小姐 au restaurant pour appeler la serveuse)\n\nQuand trois tons 3 ou plus se suivent, la règle s'applique en cascade. Par exemple 我也好 (wǒ yě hǎo, « moi aussi ça va ») : les deux premiers deviennent ton 2 → wó yé hǎo. En pratique, ton oreille s'habituera naturellement à ces changements en écoutant des Taïwanais parler.",
        },
        {
          type: "text",
          content:
            "Règle n°2 : 不 (bù, ton 4) change de ton devant un autre ton 4. Devant un ton 4, 不 se prononce bú (ton 2). Par exemple : 不是 (bú shì, pas être), 不對 (bú duì, pas correct). Devant les tons 1, 2 et 3, il reste bù.",
        },
        {
          type: "example",
          native: "不是",
          romanization: "bù shì → (prononcé) bú shì",
          translation: "Ne pas être — 不 passe en ton 2 devant un ton 4.",
          content: "不 (ton 4) + ton 4 → 不 se prononce en ton 2.",
        },
        {
          type: "text",
          content:
            "Règle n°3 : 一 (yī, ton 1) change aussi. Devant un ton 4, il se prononce yí (ton 2) : 一個 (yí gè). Devant les tons 1, 2 et 3, il se prononce yì (ton 4) : 一杯 (yì bēi), 一年 (yì nián). Seul, ou en comptant, il reste yī.",
        },
        {
          type: "warning",
          content:
            "Les règles complètes de 一 (yī) : Devant un **ton 4**, 一 se prononce au **ton 2** (yí) : 一個 = yí gè. Devant un **ton 1, 2 ou 3**, 一 se prononce au **ton 4** (yì) : 一杯 = yì bēi, 一年 = yì nián, 一起 = yì qǐ. Seul ou en comptant, 一 garde son **ton 1** : 一二三 = yī èr sān.",
        },
        {
          type: "text",
          content:
            "Pourquoi le sandhi tonal existe-t-il ? Ce n'est pas une règle arbitraire inventée pour compliquer la vie des apprenants — c'est de la phonétique naturelle. Essaie de dire deux tons 3 de suite : ta voix doit descendre dans les graves, remonter, puis redescendre et remonter à nouveau. C'est physiquement épuisant et lent. Ton appareil vocal résiste naturellement à cette gymnastique. Donc les locuteurs natifs ont spontanément « simplifié » le premier ton 3 en ton 2 (montant) pour faciliter la transition. Le même phénomène existe pour 不 et 一 : quand deux tons 4 se suivent (不是 bù shì), la chute-chute rapide est inconfortable, alors le premier ton 4 s'allège en ton 2. C'est de l'ergonomie vocale, et ça se retrouve dans toutes les langues tonales du monde. La bonne nouvelle : à force de pratiquer, le sandhi devient automatique. Tu n'auras plus besoin d'y réfléchir — ta bouche fera le changement toute seule, exactement comme les natifs.",
        },
      ],
    },
    {
      title: "Pratiquer les tons",
      type: "practice",
      content: [
        {
          type: "text",
          content:
            "La clé pour maîtriser les tons, c'est la répétition par paires. Entraîne-toi avec des « tone pairs » : ton 1 + ton 1, ton 1 + ton 2, ton 1 + ton 3... jusqu'à couvrir les 20 combinaisons possibles (4 × 5). Commence par les plus courantes. Voici les combinaisons les plus fréquentes avec des mots réels pour pratiquer :\n\n• Ton 1 + Ton 1 : 今天 jīntiān (aujourd'hui), 飛機 fēijī (avion)\n• Ton 1 + Ton 2 : 中文 zhōngwén (chinois), 喝茶 hē chá (boire du thé)\n• Ton 1 + Ton 3 : 咖啡 kāfēi (café — le 啡 est ton 1, pas ton 3 ! Piège classique)\n• Ton 1 + Ton 4 : 工作 gōngzuò (travailler), 吃飯 chī fàn (manger/repas)\n• Ton 2 + Ton 1 : 明天 míngtiān (demain), 學生 xuéshēng (étudiant)\n• Ton 2 + Ton 2 : 人民 rénmín (peuple), 牛肉 niúròu (bœuf — attention, 肉 est ton 4 !)\n• Ton 2 + Ton 4 : 朋友 péngyǒu (ami — attention, 友 est ton 3 !)\n• Ton 3 + Ton 3 : 你好 nǐ hǎo → ní hǎo (bonjour, sandhi !)\n• Ton 4 + Ton 1 : 電腦 diànnǎo (ordinateur — attention, 腦 est ton 3)\n• Ton 4 + Ton 4 : 再見 zàijiàn (au revoir), 漂亮 piàoliang (joli)\n\nEntraîne-toi avec 2-3 paires par jour. En un mois, tu auras couvert toutes les combinaisons et tes tons seront beaucoup plus stables.",
        },
        {
          type: "tip",
          content:
            "Ne cherche pas la perfection dès le début. Les Taïwanais sont très patients et habitués aux étrangers qui apprennent. Même avec des tons approximatifs, le contexte aide énormément. L'important est de savoir que les tons existent et de s'y entraîner un peu chaque jour. Rappelle-toi : un enfant taïwanais met environ 3 ans à maîtriser tous les tons parfaitement. Tu ne vas pas y arriver en une semaine, et c'est normal. L'objectif des premières semaines n'est pas la perfection mais la conscience tonale — savoir que chaque syllabe a un ton et essayer de le produire.",
        },
        {
          type: "text",
          content:
            "Exercice quotidien : prends 5 mots du vocabulaire et répète chacun 10 fois en exagérant le ton. Enregistre-toi et compare. Fais ça 5 minutes par jour et en deux semaines, tes tons seront naturels.",
        },
        {
          type: "text",
          content:
            "Techniques avancées de pratique des tons :\n\n**La méthode de l'exagération** : Pendant les 2 premières semaines, exagère VOLONTAIREMENT chaque ton. Le ton 1, rends-le très haut et très long. Le ton 2, monte comme si tu étais outré. Le ton 3, plonge dans les graves comme un grognement. Le ton 4, tranche comme un coup de karaté vocal. Tu auras l'air ridicule — c'est le but. L'exagération crée une empreinte musculaire forte dans ton appareil vocal. Ensuite, quand tu « relâches » vers une prononciation normale, les tons restent en place.\n\n**La méthode du shadowing** : Trouve un podcast taïwanais ou un drama (推薦 : 台灣好湯 podcast, ou n'importe quel variety show taïwanais). Écoute une phrase, puis répète-la immédiatement en imitant EXACTEMENT l'intonation. Ne pense pas aux tons individuels — imite la mélodie globale. C'est comme apprendre une chanson : tu ne penses pas note par note, tu reproduis la mélodie. 10 minutes par jour de shadowing vaut mieux qu'une heure de grammaire.\n\n**La méthode du contraste** : Prends une paire minimale (ex: 買 mǎi / 賣 mài) et alterne rapidement entre les deux. mǎi-mài-mǎi-mài-mǎi-mài. Cela force ton cerveau à percevoir la différence et ta bouche à la produire. Commence lentement puis accélère.",
        },
        {
          type: "example",
          native: "湯 糖 躺 燙",
          romanization: "tāng táng tǎng tàng",
          translation: "soupe / sucre / s'allonger / brûlant",
          content:
            "Un autre quadruplet tonal pour s'entraîner. Celui-ci est particulièrement utile car les mots 湯 (soupe) et 糖 (sucre) sont très courants au restaurant. Au marché de nuit, tu entendras constamment ces sons. Essaie de dire les quatre à la suite, lentement, puis de plus en plus vite. Quand tu arriveras à les enchaîner sans hésiter, tes tons seront solides.",
        },
        {
          type: "example",
          native: "書 熟 鼠 樹",
          romanization: "shū shú shǔ shù",
          translation: "livre / familier (mûr) / souris (rat) / arbre",
          content:
            "Encore un quadruplet tonal avec le son « shu ». 書 (livre, ton 1) et 樹 (arbre, ton 4) sont parmi les mots les plus courants. Note que 熟 (ton 2) signifie à la fois « mûr » (pour un fruit) et « familier » (pour une personne ou un lieu) — un mot polyvalent. 鼠 (ton 3) veut dire souris ou rat, comme dans 老鼠 (lǎoshǔ). Pratique ce quadruplet après celui en « tang ».",
        },
        {
          type: "tip",
          content:
            "Astuce musicale : si tu joues d'un instrument ou chantes, tu as un avantage. Les tons sont des intervalles musicaux. Ton 1 = note haute tenue (sol). Ton 2 = glissando montant (do→sol). Ton 3 = descente et remontée (sol→do→mi). Ton 4 = chute rapide (sol→do).",
        },
        {
          type: "tip",
          content:
            "Pour les musiciens (et ceux qui veulent essayer) : les tons peuvent littéralement se CHANTER. Si tu joues de la musique, tu as un avantage ÉNORME car ton oreille est déjà entraînée aux intervalles.\n\n• Ton 1 = Sol tenu (note haute stable, comme une blanche sur la portée)\n• Ton 2 = Do → Sol (quinte montante, un saut ascendant net)\n• Ton 3 = Sol → Do → Mi (descente d'une quinte puis remontée d'une tierce)\n• Ton 4 = Sol → Do (quinte descendante rapide, comme un accent sforzando)\n\nSi tu ne joues pas de musique, essaie quand même de CHANTER les tons. Littéralement. Chante 媽麻馬罵 sur une mélodie : note tenue, montée, descente-remontée, chute. C'est beaucoup plus efficace que de simplement « parler » car le chant active les zones cérébrales du traitement mélodique, exactement celles dont tu as besoin pour les tons. Certaines études montrent que les personnes qui chantent les tons pendant l'apprentissage les maîtrisent 40% plus vite.",
        },
        {
          type: "text",
          content:
            "Comment les Taïwanais perçoivent les erreurs de tons :\n\nLes Taïwanais sont TRÈS habitués aux étrangers qui font des erreurs de tons. Ils sont généralement patients, encourageants, et devinent souvent le mot correct grâce au contexte. Mais certaines confusions sont sources de vrais malentendus — ou de fous rires :\n\n• Dire 睡覺 shuìjiào (dormir) au lieu de 水餃 shuǐjiǎo (raviolis) au marché de nuit : « Je voudrais dormir » au lieu de « Je voudrais des raviolis » — le vendeur aura un moment de perplexité.\n\n• Dire 我要問你 wǒ yào wèn nǐ (je veux te demander) au lieu de 我要吻你 wǒ yào wěn nǐ (je veux t'embrasser) — la différence entre un ton 4 et un ton 3 peut créer une situation très gênante avec un inconnu.\n\n• Dire 四十 sìshí (quarante) au lieu de 十四 shísì (quatorze) — ou l'inverse. Au marché, ça peut tripler ton addition. Les Taïwanais eux-mêmes confirment parfois en montrant les chiffres avec les doigts.\n\n• Dire 請問 qǐng wèn (excuse-moi / puis-je demander) avec les mauvais tons peut donner quelque chose d'incompréhensible.\n\nNe te décourage pas — ces erreurs font partie du voyage et deviennent des anecdotes amusantes à raconter. Les Taïwanais apprécient énormément l'effort d'apprendre leur langue, même imparfaitement. Un sourire et un 不好意思 (bù hǎo yìsi, « pardon ») suffisent à dédramatiser n'importe quelle confusion tonale.",
        },
      ],
    },
  ],

  dialogue: {
    context:
      "Au 7-Eleven à Taipei. Tu essaies de commander, mais les tons te jouent des tours.",
    lines: [
      {
        speaker: "Toi",
        native: "我要四杯水。",
        romanization: "wǒ yào sì bēi shuǐ.",
        french: "Je veux quatre verres d'eau.",
      },
      {
        speaker: "Employé",
        native: "四杯？四個人嗎？",
        romanization: "sì bēi? sì ge rén ma?",
        french: "Quatre verres ? Vous êtes quatre ?",
      },
      {
        speaker: "Toi",
        native: "不是，一杯！一杯水。",
        romanization: "bú shì, yì bēi! yì bēi shuǐ.",
        french: "Non, un verre ! Un verre d'eau.",
        note: "四 (sì, quatre) et 十 (shí, dix) sont souvent confondus par les débutants à cause des tons.",
      },
      {
        speaker: "Employé",
        native: "好，一杯水。大杯還是小杯？",
        romanization: "hǎo, yì bēi shuǐ. dà bēi háishì xiǎo bēi?",
        french: "D'accord, un verre d'eau. Grand ou petit ?",
      },
      {
        speaker: "Toi",
        native: "小杯，謝謝！",
        romanization: "xiǎo bēi, xièxiè!",
        french: "Petit, merci !",
      },
    ],
  },

  keyPoints: [
    "Le mandarin a 4 tons + 1 ton neutre. Chaque ton change le sens du mot.",
    "Sandhi tonal : deux tons 3 consécutifs → le premier se prononce ton 2 (你好 = ní hǎo).",
    "不 (bù) se prononce bú devant un ton 4. 一 (yī) change aussi selon le ton suivant.",
    "Les tons s'apprennent par la pratique des « tone pairs » et la répétition quotidienne.",
  ],

  vocabulary: [
    {
      term: "媽媽",
      romanization: "māma",
      reading: "ㄇㄚ ˙ㄇㄚ",
      french: "Maman",
      english: "Mom",
      example: {
        sentence: "我的媽媽是老師。",
        romanization: "wǒ de māma shì lǎoshī.",
        translation: "Ma maman est professeur.",
      },
    },
    {
      term: "馬",
      romanization: "mǎ",
      reading: "ㄇㄚˇ",
      french: "Cheval",
      english: "Horse",
      example: {
        sentence: "台灣有很多馬。",
        romanization: "Táiwān yǒu hěn duō mǎ.",
        translation: "Taïwan a beaucoup de chevaux.",
      },
    },
    {
      term: "買",
      romanization: "mǎi",
      reading: "ㄇㄞˇ",
      french: "Acheter",
      english: "To buy",
      example: {
        sentence: "我要買水。",
        romanization: "wǒ yào mǎi shuǐ.",
        translation: "Je veux acheter de l'eau.",
      },
    },
    {
      term: "賣",
      romanization: "mài",
      reading: "ㄇㄞˋ",
      french: "Vendre",
      english: "To sell",
      example: {
        sentence: "他賣水果。",
        romanization: "tā mài shuǐguǒ.",
        translation: "Il vend des fruits.",
      },
    },
    {
      term: "水",
      romanization: "shuǐ",
      reading: "ㄕㄨㄟˇ",
      french: "Eau",
      english: "Water",
      example: {
        sentence: "我要一杯水。",
        romanization: "wǒ yào yì bēi shuǐ.",
        translation: "Je veux un verre d'eau.",
      },
    },
    {
      term: "四",
      romanization: "sì",
      reading: "ㄙˋ",
      french: "Quatre",
      english: "Four",
      example: {
        sentence: "四個人。",
        romanization: "sì ge rén.",
        translation: "Quatre personnes.",
      },
    },
    {
      term: "十",
      romanization: "shí",
      reading: "ㄕˊ",
      french: "Dix",
      english: "Ten",
      example: {
        sentence: "十塊錢。",
        romanization: "shí kuài qián.",
        translation: "Dix dollars.",
      },
    },
    {
      term: "湯",
      romanization: "tāng",
      reading: "ㄊㄤ",
      french: "Soupe",
      english: "Soup",
      example: {
        sentence: "這個湯很好喝。",
        romanization: "zhège tāng hěn hǎo hē.",
        translation: "Cette soupe est très bonne.",
      },
    },
    {
      term: "糖",
      romanization: "táng",
      reading: "ㄊㄤˊ",
      french: "Sucre / bonbon",
      english: "Sugar / candy",
      example: {
        sentence: "你要加糖嗎？",
        romanization: "nǐ yào jiā táng ma?",
        translation: "Tu veux ajouter du sucre ?",
      },
    },
    {
      term: "大",
      romanization: "dà",
      reading: "ㄉㄚˋ",
      french: "Grand",
      english: "Big",
      example: {
        sentence: "大杯還是小杯？",
        romanization: "dà bēi háishì xiǎo bēi?",
        translation: "Grand verre ou petit verre ?",
      },
    },
    {
      term: "聽",
      romanization: "tīng",
      reading: "ㄊㄧㄥ",
      french: "Écouter",
      english: "To listen",
      example: {
        sentence: "你聽得懂嗎？",
        romanization: "nǐ tīng de dǒng ma?",
        translation: "Tu comprends (en écoutant) ?",
      },
    },
    {
      term: "說",
      romanization: "shuō",
      reading: "ㄕㄨㄛ",
      french: "Parler, dire",
      english: "To speak, to say",
      example: {
        sentence: "你會說中文嗎？",
        romanization: "nǐ huì shuō zhōngwén ma?",
        translation: "Tu sais parler chinois ?",
      },
    },
    {
      term: "讀",
      romanization: "dú",
      reading: "ㄉㄨˊ",
      french: "Lire",
      english: "To read",
      example: {
        sentence: "我喜歡讀書。",
        romanization: "wǒ xǐhuān dú shū.",
        translation: "J'aime lire.",
      },
    },
  ],

  exercises: [
    {
      id: "unit-02-ex1",
      type: "comprehension",
      question: "Combien de tons principaux a le mandarin ?",
      correctAnswer: "4 tons principaux + 1 ton neutre",
      options: [
        "4 tons principaux + 1 ton neutre",
        "3 tons",
        "5 tons égaux",
        "6 tons comme le cantonais",
      ],
    },
    {
      id: "unit-02-ex2",
      type: "comprehension",
      question: "Que signifie mǎ (ton 3) ?",
      correctAnswer: "Cheval",
      options: ["Cheval", "Maman", "Chanvre", "Insulter"],
    },
    {
      id: "unit-02-ex3",
      type: "comprehension",
      question:
        "Comment se prononce réellement 你好 (nǐ hǎo) à cause du sandhi tonal ?",
      correctAnswer: "ní hǎo (le premier ton 3 devient ton 2)",
      options: [
        "ní hǎo (le premier ton 3 devient ton 2)",
        "nǐ háo (le deuxième change)",
        "nì hǎo (le premier devient ton 4)",
        "nǐ hǎo (rien ne change)",
      ],
    },
    {
      id: "unit-02-ex4",
      type: "comprehension",
      question: "Comment se prononce 不 devant un ton 4 (comme dans 不是) ?",
      correctAnswer: "bú (ton 2)",
      options: ["bú (ton 2)", "bù (ton 4)", "bū (ton 1)", "bǔ (ton 3)"],
    },
    {
      id: "unit-02-ex5",
      type: "translate",
      question: "Quelle est la différence entre 買 (mǎi) et 賣 (mài) ?",
      correctAnswer: "買 = acheter (ton 3), 賣 = vendre (ton 4)",
      options: [
        "買 = acheter (ton 3), 賣 = vendre (ton 4)",
        "買 = vendre, 賣 = acheter",
        "Ils signifient la même chose",
        "買 = cher, 賣 = pas cher",
      ],
    },
    {
      id: "unit-02-ex6",
      type: "fill-blank",
      question:
        "我要___杯水。(Je veux un verre d'eau.) — Comment se prononce 一 ici ?",
      correctAnswer: "yì (ton 4, car suivi de 杯 ton 1)",
      options: [
        "yì (ton 4, car suivi de 杯 ton 1)",
        "yī (ton 1, pas de changement)",
        "yí (ton 2)",
        "yǐ (ton 3)",
      ],
      hint: "一 devant les tons 1, 2 et 3 se prononce en ton 4.",
      hintReading: "一 devant les tons 1, 2 et 3 se prononce en ton 4.",
    },
    {
      id: "unit-02-ex7",
      type: "listen",
      question: "買 — Quel ton entends-tu ?",
      correctAnswer: "Ton 3 (descendant puis remontant)",
      options: [
        "Ton 1 (haut et plat)",
        "Ton 2 (montant)",
        "Ton 3 (descendant puis remontant)",
        "Ton 4 (descendant brusque)",
      ],
      hint: "mai",
    },
    {
      id: "unit-02-ex8",
      type: "listen",
      question: "湯 — Quel ton entends-tu ?",
      correctAnswer: "Ton 1 (haut et plat)",
      options: [
        "Ton 1 (haut et plat)",
        "Ton 2 (montant)",
        "Ton 3 (descendant puis remontant)",
        "Ton 4 (descendant brusque)",
      ],
      hint: "tang",
    },
    {
      id: "unit-02-ex9",
      type: "comprehension",
      question: "Quelle phrase est correcte pour dire « acheter » ?",
      correctAnswer: "買 mǎi (ton 3)",
      options: [
        "買 mǎi (ton 3)",
        "賣 mài (ton 4)",
        "嗎 ma (ton neutre)",
        "媽 mā (ton 1)",
      ],
      hint: "Attention a ne pas confondre acheter et vendre — seul le ton change.",
    },
    {
      id: "unit-02-ex10",
      type: "comprehension",
      question: "Tu entends « shuìjiào ». Que signifie ce mot ?",
      correctAnswer: "Dormir (睡覺, tons 4-4)",
      options: [
        "Dormir (睡覺, tons 4-4)",
        "Raviolis (水餃, tons 3-3)",
        "Eau chaude (水澆, tons 3-1)",
        "Faire la cuisine (燒教, tons 1-4)",
      ],
      hint: "睡覺 (tons 4-4) = dormir. 水餃 (tons 3-3) = raviolis. Ne pas confondre !",
      hintReading: "睡覺 (tons 4-4) = dormir. 水餃 (tons 3-3) = raviolis. Ne pas confondre !",
    },
    {
      id: "unit-02-ex11",
      type: "fill-blank",
      question: "Je veux ___ (acheter) un café. Quel est le bon ton ?",
      correctAnswer: "買 mǎi (ton 3)",
      options: [
        "買 mǎi (ton 3)",
        "賣 mài (ton 4)",
        "罵 mà (ton 4)",
        "麻 má (ton 2)",
      ],
      hint: "Acheter = ton 3. Vendre = ton 4.",
    },
    {
      id: "unit-02-ex12",
      type: "fill-blank",
      question: "Je voudrais une ___ (soupe). Quel est le bon ton ?",
      correctAnswer: "湯 tāng (ton 1)",
      options: [
        "湯 tāng (ton 1)",
        "糖 táng (ton 2)",
        "躺 tǎng (ton 3)",
        "燙 tàng (ton 4)",
      ],
      hint: "Soupe = ton 1 (haut et plat). Sucre = ton 2 (montant).",
    },
  ],

  requiredScore: 0.6,
  prerequisites: ["unit-01"],
};
