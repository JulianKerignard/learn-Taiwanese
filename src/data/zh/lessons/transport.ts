import type { Lesson } from "@/types";
import type { CourseSection } from "@/types/course";

const sections: CourseSection[] = [
  {
    title: "Le MRT de Taipei — Votre meilleur ami",
    type: "theory",
    content: [
      {
        type: "text",
        content:
          "Le MRT de Taipei (捷運 jiéyùn) est le système de transport le plus pratique, fiable et propre que vous utiliserez à Taiwan. Inauguré en 1996, il transporte aujourd'hui plus de 2 millions de passagers par jour. C'est le premier réflexe de tout résident : pour aller au travail, retrouver des amis, faire du shopping ou explorer la ville, le MRT est la colonne vertébrale de la mobilité à Taipei. Contrairement à beaucoup de métros dans le monde, celui de Taipei est remarquablement silencieux, climatisé, et les trains arrivent avec une ponctualité quasi-suisse. Les stations sont propres, bien éclairées, et la signalisation est bilingue (chinois et anglais). Pour un francophone fraîchement débarqué, c'est un soulagement immense : vous pouvez vous repérer facilement grâce aux noms en anglais et aux codes couleur des lignes.",
      },
      {
        type: "text",
        content:
          "Le réseau compte 6 lignes principales, chacune identifiée par une couleur. Comprendre ces lignes est essentiel pour naviguer efficacement dans Taipei et sa banlieue. Chaque ligne a ses particularités, ses stations emblématiques, et ses correspondances stratégiques. Prenez le temps de télécharger l'app officielle 'Taipei Metro' ou de sauvegarder la carte du réseau sur votre téléphone — vous la consulterez quotidiennement pendant vos premières semaines.",
      },
      {
        type: "text",
        content:
          "La ligne rouge (淡水信義線 Danshuǐ Xìnyì Xiàn) est probablement celle que vous emprunterez le plus souvent. Elle traverse Taipei du nord au sud, de Tamsui (淡水), le quartier côtier célèbre pour ses couchers de soleil et sa promenade, jusqu'à Xiangshan (象山) au sud, la station la plus proche de Taipei 101. En chemin, elle passe par des stations incontournables : Shilin (士林) pour le marché de nuit le plus célèbre de Taipei, Jiantan (劍潭) juste à côté, Yuanshan (圓山) pour le Grand Hôtel et le temple de Confucius, Zhongshan (中山) le quartier branché avec ses cafés et boutiques, et bien sûr Taipei Main Station (台北車站), le hub central où se croisent plusieurs lignes.",
      },
      {
        type: "example",
        content: "Ligne rouge : 淡水信義線",
        native: "我要坐紅線到淡水。",
        romanization: "Wǒ yào zuò hóng xiàn dào Dànshuǐ.",
        translation: "Je vais prendre la ligne rouge jusqu'à Tamsui.",
      },
      {
        type: "text",
        content:
          "La ligne bleue (板南線 Bǎnnán Xiàn) est la ligne est-ouest par excellence. Elle relie Yongning (永寧) à l'ouest jusqu'à Nangang Exhibition Center (南港展覽館) à l'est, en passant par Banqiao (板橋), un quartier résidentiel très vivant de New Taipei City, Taipei Main Station, Zhongxiao Fuxing (忠孝復興) — le cœur du quartier commercial de l'est —, et Sun Yat-sen Memorial Hall (國父紀念館). C'est la ligne idéale pour le shopping : les stations Zhongxiao Dunhua et Zhongxiao Fuxing sont entourées de centres commerciaux, boutiques et restaurants.",
      },
      {
        type: "text",
        content:
          "La ligne verte (松山新店線 Sōngshān Xīndiàn Xiàn) va de Songshan (松山) au nord-est, où se trouve le célèbre temple de Ciyou et le marché de nuit de Raohe, jusqu'à Xindian (新店) au sud, porte d'entrée vers les sentiers de randonnée et les rivières de la banlieue sud. Elle passe par Xiaonanmen (小南門), Chiang Kai-shek Memorial Hall (中正紀念堂) — un arrêt incontournable pour tout visiteur —, et Guting (古亭), un quartier universitaire animé.",
      },
      {
        type: "example",
        content: "Ligne verte : 松山新店線",
        native: "松山站可以逛饒河夜市。",
        romanization: "Sōngshān zhàn kěyǐ guàng Ráohé yèshì.",
        translation:
          "À la station Songshan, on peut visiter le marché de nuit de Raohe.",
      },
      {
        type: "text",
        content:
          "La ligne orange (中和新蘆線 Zhōnghé Xīnlú Xiàn) forme une boucle dans la partie ouest du réseau. Elle dessert des quartiers résidentiels importants comme Zhonghe (中和) et Xinzhuang (新莊), où vivent beaucoup d'expatriés grâce aux loyers plus abordables. Si vous cherchez un logement économique tout en restant connecté au centre de Taipei, les stations de la ligne orange méritent votre attention.",
      },
      {
        type: "text",
        content:
          "La ligne jaune (環狀線 Huánzhuàng Xiàn), la circulaire, est la plus récente du réseau. Mise en service en 2020, elle ne couvre pour l'instant qu'une portion ouest (de Xinbeitou à Zhonghe), mais son extension est en cours. Elle est surtout utile pour les correspondances entre lignes sans repasser par le centre-ville, ce qui fait gagner un temps précieux aux résidents des quartiers périphériques.",
      },
      {
        type: "text",
        content:
          "La ligne marron (文湖線 Wénhú Xiàn) est unique : c'est une ligne aérienne automatisée (sans conducteur) qui offre des vues imprenables sur la ville. Elle dessert le quartier de Neihu (內湖), le pôle technologique de Taipei où se concentrent les entreprises du secteur tech, ainsi que l'aéroport domestique de Songshan (松山機場). Si vous travaillez dans la tech à Taipei, vous la prendrez probablement tous les jours. Attention, les rames sont plus petites que sur les autres lignes, et elle peut être bondée aux heures de pointe.",
      },
      {
        type: "example",
        content: "Correspondances principales",
        native: "在台北車站可以轉紅線、藍線和台鐵。",
        romanization:
          "Zài Táiběi chēzhàn kěyǐ zhuǎn hóng xiàn, lán xiàn hé Táitiě.",
        translation:
          "À Taipei Main Station, on peut prendre la ligne rouge, la ligne bleue et le train TRA.",
      },
      {
        type: "warning",
        content:
          "Il est STRICTEMENT INTERDIT de manger, boire ou mâcher du chewing-gum dans le MRT, y compris sur les quais et dans les couloirs de correspondance. L'amende va de 1,500 à 7,500 NT$ (environ 45 à 225 euros). Les contrôleurs en civil sont réguliers et sans pitié. Même une bouteille d'eau ouverte peut vous valoir une amende. Attendez d'être sorti de la station pour boire.",
      },
      {
        type: "warning",
        content:
          "Les places réservées 博愛座 (bó'ài zuò) sont les sièges de couleur différente (généralement bleu foncé ou rose) situés près des portes. Ils sont destinés aux personnes âgées, femmes enceintes, personnes handicapées et voyageurs avec de jeunes enfants. À Taiwan, la pression sociale est TRÈS forte sur ce sujet : même si le wagon est vide, s'asseoir sur un siège 博愛座 quand on est jeune et en bonne santé peut provoquer des regards désapprobateurs, voire des remarques directes. Préférez toujours les sièges normaux.",
      },
      {
        type: "warning",
        content:
          "Les sorties de station sont numérotées (出口1, 出口2, etc.) et chaque sortie débouche à un endroit différent, parfois à plusieurs centaines de mètres de distance. TOUJOURS vérifier le numéro de sortie avant de monter les escaliers. L'app Google Maps vous indiquera généralement quelle sortie prendre. Les panneaux dans la station listent les lieux accessibles depuis chaque sortie.",
      },
      {
        type: "tip",
        content:
          "Le MRT fonctionne d'environ 6h00 du matin à minuit. La fréquence est de 2 à 3 minutes en heure de pointe (7h-9h et 17h-19h), et de 5 à 8 minutes en heures creuses. Le dernier train varie selon la ligne et la direction — vérifiez l'horaire du dernier train si vous sortez tard. Un bon réflexe : l'app Taipei Metro affiche les horaires en temps réel.",
      },
      {
        type: "tip",
        content:
          "Le tarif du MRT est calculé à la distance : de 20 à 65 NT$ environ (0,60 à 2 euros). Avec la EasyCard, vous bénéficiez d'une réduction de 20% par rapport au jeton. De plus, si vous prenez le MRT puis un bus dans l'heure, vous obtenez un transfert gratuit ou à prix réduit. Cumuler MRT + bus est la stratégie la plus économique pour se déplacer.",
      },
      {
        type: "example",
        content: "Acheter un jeton au distributeur",
        native: "請問，單程票多少錢？",
        romanization: "Qǐngwèn, dānchéng piào duōshǎo qián?",
        translation: "Excusez-moi, combien coûte un aller simple ?",
      },
      {
        type: "example",
        content: "Demander son chemin dans la station",
        native: "請問，往淡水方向在哪邊？",
        romanization: "Qǐngwèn, wǎng Dànshuǐ fāngxiàng zài nǎ biān?",
        translation:
          "Excusez-moi, la direction Tamsui, c'est de quel côté ?",
      },
    ],
  },
  {
    title: "Bus, taxi et HSR",
    type: "theory",
    content: [
      {
        type: "text",
        content:
          "Le bus (公車 gōngchē) est le complément indispensable du MRT. Là où le métro ne va pas, le bus prend le relais. Taipei et New Taipei City disposent d'un réseau de bus extrêmement dense avec des centaines de lignes. Le problème pour un débutant : le système de paiement est déroutant. Contrairement au MRT où vous bipez en entrant et en sortant, les bus ont deux systèmes différents selon la ligne. Certains fonctionnent en 上車付費 (shàngchē fùfèi, paiement en montant), d'autres en 下車付費 (xiàchē fùfèi, paiement en descendant), et certains en les deux ! Un panneau lumineux à l'avant du bus indique lequel s'applique. La règle d'or : bipez votre EasyCard en montant ET en descendant, comme ça vous ne vous tromperez jamais. Le système calculera automatiquement le bon montant.",
      },
      {
        type: "example",
        content: "Monter dans le bus",
        native: "上車請刷卡。",
        romanization: "Shàngchē qǐng shuā kǎ.",
        translation: "En montant, veuillez scanner votre carte.",
      },
      {
        type: "text",
        content:
          "Pour arrêter un bus, il faut lever la main quand vous le voyez arriver à votre arrêt. Ce n'est pas comme en France où le bus s'arrête automatiquement s'il y a quelqu'un à l'arrêt — ici, si vous ne faites pas signe, le chauffeur peut passer sans s'arrêter. Pour descendre, appuyez sur le bouton de sonnette (下車鈴 xiàchē líng) AVANT votre arrêt. L'annonce en chinois et parfois en anglais vous prévient du prochain arrêt, mais l'app '台北等公車' (Bus Tracker Taipei) est votre meilleure alliée : elle affiche la position des bus en temps réel, les temps d'attente estimés, et les itinéraires détaillés.",
      },
      {
        type: "tip",
        content:
          "L'app '台北等公車' (Taipei Bus Tracker) est indispensable. Elle fonctionne en chinois mais l'interface est intuitive. Elle montre en temps réel où se trouvent les bus, combien de temps il reste avant le prochain passage, et même le nombre de places disponibles sur certaines lignes. Google Maps intègre aussi les horaires de bus taiwanais et fonctionne très bien pour planifier des trajets multi-modaux.",
      },
      {
        type: "text",
        content:
          "Le taxi (計程車 jìchéngchē) à Taiwan est facilement reconnaissable : ils sont tous jaunes. Le compteur (跳表 tiàobiǎo) démarre à 70 NT$ (environ 2 euros) pour les 1.25 premiers kilomètres, puis augmente de 5 NT$ tous les 200 mètres ou toutes les 80 secondes d'attente. La nuit (23h-6h), un supplément de 20 NT$ s'applique au tarif de départ. Le pourboire n'existe PAS à Taiwan — ne laissez jamais de pourboire au chauffeur de taxi, cela pourrait même le mettre mal à l'aise. La grande majorité des chauffeurs ne parlent pas anglais. L'astuce numéro un : ayez l'adresse de votre destination écrite en caractères chinois sur votre téléphone et montrez-la au chauffeur. N'essayez pas de prononcer l'adresse, même si votre chinois progresse — les noms de rues et de quartiers ont des prononciations subtiles que les chauffeurs ne comprendront pas avec un accent étranger.",
      },
      {
        type: "example",
        content: "Prendre un taxi",
        native: "師傅，我要到這個地方。",
        romanization: "Shīfù, wǒ yào dào zhè ge dìfāng.",
        translation: "Chauffeur, je veux aller à cet endroit.",
      },
      {
        type: "example",
        content: "Demander le prix de la course",
        native: "到台北101大概多少錢？",
        romanization: "Dào Táiběi yī líng yī dàgài duōshǎo qián?",
        translation: "Combien ça coûte environ pour aller à Taipei 101 ?",
      },
      {
        type: "text",
        content:
          "Pour les taxis, vous pouvez aussi utiliser des apps. LINE TAXI est très populaire (intégré à l'app LINE que tout le monde utilise à Taiwan), et Uber fonctionne aussi, bien que les voitures soient en réalité des taxis affiliés. L'avantage des apps : le prix est calculé à l'avance, vous n'avez pas besoin de communiquer l'adresse oralement, et vous pouvez payer par carte. Appelez le chauffeur 師傅 (shīfù, littéralement 'maître') — c'est le terme respectueux standard.",
      },
      {
        type: "text",
        content:
          "Le HSR (高鐵 gāotiě, abrégé de 高速鐵路 gāosù tiělù) est le TGV taiwanais. Mis en service en 2007 avec la technologie du Shinkansen japonais, il relie Taipei (南港 Nangang) à Zuoying (左營, Kaohsiung) en seulement 1 heure et 30 minutes, à une vitesse maximale de 300 km/h. Le trajet couvre 345 kilomètres et dessert 12 gares le long de la côte ouest. C'est le moyen le plus rapide et le plus confortable pour voyager entre les grandes villes de l'ouest : Taipei, Taoyuan (pour l'aéroport international), Hsinchu (la 'Silicon Valley' de Taiwan), Taichung, Tainan, et Kaohsiung.",
      },
      {
        type: "example",
        content: "Réserver un billet de HSR",
        native: "我要買一張到高雄的高鐵票。",
        romanization: "Wǒ yào mǎi yì zhāng dào Gāoxióng de gāotiě piào.",
        translation: "Je voudrais un billet de HSR pour Kaohsiung.",
      },
      {
        type: "tip",
        content:
          "Le HSR propose des réductions 'early bird' (早鳥票 zǎoniǎo piào) allant de 10% à 35% si vous réservez 5 à 28 jours à l'avance. Réservez sur l'app officielle 'THSR' ou le site web (en anglais disponible). Les billets sont aussi disponibles aux distributeurs automatiques dans les gares ou aux guichets. Un billet Taipei-Kaohsiung coûte environ 1,490 NT$ en tarif plein (classe standard), soit environ 45 euros.",
      },
      {
        type: "text",
        content:
          "Le train régional (台鐵 Táitiě, abrégé de 台灣鐵路 Táiwān Tiělù) est le réseau ferroviaire classique qui fait le tour complet de l'île. Plus lent que le HSR mais beaucoup moins cher, il est surtout indispensable pour la côte est — Yilan (宜蘭), Hualien (花蓮), Taitung (台東) — où le HSR ne passe pas. Il existe plusieurs types de trains avec des vitesses et des prix différents : le Tze-Chiang Express (自強號) est le plus rapide et confortable, le Chu-Kuang Express (莒光號) est intermédiaire, et le Local Train (區間車) s'arrête à toutes les gares. Pour visiter les gorges de Taroko depuis Taipei, c'est le Tze-Chiang Express vers Hualien qu'il vous faut — environ 2h30 de trajet pour un paysage magnifique le long de la côte.",
      },
      {
        type: "example",
        content: "Train pour la côte est",
        native: "請問，到花蓮的自強號幾點發車？",
        romanization: "Qǐngwèn, dào Huālián de zìqiáng hào jǐ diǎn fāchē?",
        translation:
          "Excusez-moi, à quelle heure part le Tze-Chiang pour Hualien ?",
      },
    ],
  },
  {
    title: "La EasyCard et YouBike",
    type: "culture",
    content: [
      {
        type: "text",
        content:
          "La 悠遊卡 (yōuyóu kǎ, EasyCard) est bien plus qu'une simple carte de transport — c'est un véritable portefeuille électronique qui vous accompagnera partout à Taiwan. Lancée en 2002 initialement pour le MRT, elle a progressivement étendu ses usages jusqu'à devenir un outil quasi-indispensable de la vie quotidienne. Avec votre EasyCard, vous pouvez prendre le MRT, le bus, le YouBike, le train régional (台鐵), payer dans les convenience stores (7-Eleven, FamilyMart, Hi-Life, OK Mart), utiliser des distributeurs automatiques, payer le parking, et même régler certains achats dans les grandes chaînes de restauration rapide et les supermarchés.",
      },
      {
        type: "text",
        content:
          "Ou acheter votre EasyCard ? Plusieurs options s'offrent à vous. La plus simple : dans n'importe quelle station de MRT, aux distributeurs automatiques ou au guichet de service. Le coût est de 100 NT$ non remboursables pour la carte standard (ce n'est pas un dépôt, c'est le prix de la carte elle-même). Vous pouvez aussi l'acheter dans n'importe quel 7-Eleven ou FamilyMart — ils ont souvent des éditions limitées avec des designs mignons (personnages de dessins animés, collaborations spéciales) qui sont de vrais objets de collection. À l'aéroport de Taoyuan, des stands de vente de EasyCard vous attendent à la sortie des douanes. Conseil : achetez votre EasyCard dès votre arrivée à l'aéroport et chargez-la immédiatement avec au moins 500 NT$.",
      },
      {
        type: "example",
        content: "Acheter une EasyCard",
        native: "我要買一張悠遊卡，然後加值五百塊。",
        romanization: "Wǒ yào mǎi yì zhāng yōuyóu kǎ, ránhòu jiāzhí wǔbǎi kuài.",
        translation:
          "Je voudrais acheter une EasyCard et la recharger de 500 dollars.",
      },
      {
        type: "text",
        content:
          "Recharger (加值 jiāzhí) votre EasyCard est facile et peut se faire à de nombreux endroits : les machines de recharge dans les stations de MRT (elles acceptent les billets de 100 à 1000 NT$), les caisses des convenience stores (dites simplement '加值' suivi du montant), et certains distributeurs automatiques dans les gares. Le montant minimum de recharge est généralement de 100 NT$, et le solde maximum est de 10,000 NT$. Petite astuce : quand vous passez votre carte au portique du MRT, le solde restant s'affiche à l'écran. Si vous voyez un solde bas, rechargez avant votre prochain trajet pour éviter d'être bloqué au portique de sortie.",
      },
      {
        type: "example",
        content: "Recharger au convenience store",
        native: "我要加值三百。",
        romanization: "Wǒ yào jiāzhí sānbǎi.",
        translation: "Je voudrais recharger de 300 (dollars).",
      },
      {
        type: "tip",
        content:
          "Il existe aussi la iPASS (一卡通 yīkǎtōng), une carte concurrente surtout populaire dans le sud de Taiwan (Kaohsiung). Elle fonctionne aussi dans le MRT de Taipei et les bus. Si vous passez du temps à Kaohsiung, avoir une iPASS peut être pratique, mais la EasyCard reste la carte universelle recommandée.",
      },
      {
        type: "text",
        content:
          "YouBike (微笑單車 wēixiào dānchē, littéralement 'vélo sourire') est le système de vélo en libre-service de Taipei, et c'est l'un des mieux conçus au monde. Avec plus de 13,000 vélos répartis dans plus de 1,200 stations à travers Taipei et New Taipei City, vous trouverez une station YouBike pratiquement à chaque coin de rue. Le système est passé à la version YouBike 2.0 en 2020, avec des stations plus compactes et un système de déverrouillage par QR code. Pour vous inscrire, vous avez besoin de votre EasyCard et d'un numéro de téléphone taiwanais. L'inscription se fait sur le site web ou l'app YouBike, ou directement à une borne de station.",
      },
      {
        type: "example",
        content: "Utiliser YouBike",
        native: "這裡附近有YouBike的站嗎？",
        romanization: "Zhèlǐ fùjìn yǒu YouBike de zhàn ma?",
        translation: "Y a-t-il une station YouBike à proximité ?",
      },
      {
        type: "text",
        content:
          "Les tarifs de YouBike sont extrêmement compétitifs : les 30 premières minutes coûtent 5 NT$ (environ 0,15 euro), puis 10 NT$ par tranche de 30 minutes supplémentaires. Pour les trajets courts en ville — aller au marché, rejoindre une station de MRT éloignée, se balader le long de la rivière — c'est imbattable. Beaucoup de Taipeiens combinent MRT + YouBike pour leur trajet quotidien : MRT pour la partie longue, YouBike pour le 'dernier kilomètre' entre la station et la destination. Attention : remettez toujours le vélo à une station officielle, sinon des frais supplémentaires s'appliquent.",
      },
      {
        type: "example",
        content: "Rendre un YouBike",
        native: "附近的YouBike站滿了，怎麼辦？",
        romanization: "Fùjìn de YouBike zhàn mǎn le, zěnme bàn?",
        translation:
          "La station YouBike à proximité est pleine, comment faire ?",
      },
      {
        type: "tip",
        content:
          "L'app 'YouBike 微笑單車' montre en temps réel le nombre de vélos disponibles et de places vides à chaque station. Indispensable pour éviter de marcher jusqu'à une station vide ou de ne pas pouvoir rendre votre vélo à une station pleine. Télécharger cette app est un des premiers réflexes à avoir en arrivant à Taipei.",
      },
      {
        type: "tip",
        content:
          "Google Maps fonctionne parfaitement à Taiwan et affiche les noms des lieux en chinois. C'est votre outil numéro un pour la navigation. Cependant, pour les bus, l'app locale '台北等公車' est plus précise sur les horaires en temps réel. Pour le MRT, l'app officielle 'Taipei Metro' inclut un calculateur de trajet et les horaires du premier/dernier train. Prenez l'habitude de sauvegarder vos adresses fréquentes en chinois dans Google Maps (domicile, travail, école de langue) — cela facilitera énormément vos déplacements en taxi.",
      },
    ],
  },
  {
    title: "Le scooter — Le roi de Taiwan",
    type: "culture",
    content: [
      {
        type: "text",
        content:
          "Si vous n'avez jamais été à Taiwan, préparez-vous à un choc visuel : les scooters sont PARTOUT. Avec environ 14 millions de scooters enregistrés pour 23 millions d'habitants, Taiwan a l'une des densités de deux-roues motorisés les plus élevées au monde. À Taipei, aux heures de pointe, les intersections se transforment en véritables marées de scooters qui démarrent en peloton au feu vert. C'est impressionnant, un peu effrayant au début, et finalement fascinant. Le scooter n'est pas juste un moyen de transport à Taiwan — c'est un mode de vie. Les Taiwanais font tout en scooter : aller au travail, faire les courses (avec des sacs accrochés partout), transporter des objets improbables (meubles, caisses de fruits, animaux de compagnie), et même emmener toute la famille (oui, vous verrez régulièrement un couple avec un enfant à l'avant et un autre à l'arrière).",
      },
      {
        type: "text",
        content:
          "Pour conduire un scooter à Taiwan en tant qu'étranger, la situation est un peu complexe. Le permis international (Convention de Geneve ou de Vienne) n'est PAS directement valable pour les scooters à Taiwan. Vous avez besoin soit d'un permis taiwanais (ce qui nécessite de passer l'examen), soit d'une traduction assermentée de votre permis français validée par le bureau de représentation de France à Taiwan (Institut Français de Taipei). Cette traduction est ensuite présentée à l'office des transports (監理站 jiānlǐ zhàn) pour obtenir un permis local temporaire. Le processus prend quelques jours et coûte environ 500-600 NT$. Attention : le permis B français (voiture) ne donne droit qu'aux scooters de moins de 50cc à Taiwan. Pour un scooter de 125cc (le standard taiwanais), il faut le permis moto.",
      },
      {
        type: "text",
        content:
          "Si vous ne souhaitez pas passer par ces démarches administratives, ou si vous êtes là pour une courte période, les scooters en libre-service sont une excellente alternative. GoShare (by Gogoro) et iRent proposent des scooters électriques en libre-service dans les grandes villes. L'inscription se fait via l'app avec un permis valide (international accepté pour GoShare). Le prix est d'environ 2,5 NT$ par minute, soit environ 150 NT$ pour une heure. Pour une location à plus long terme, des boutiques de location privées proposent des scooters 125cc à partir de 2,000-3,000 NT$ par mois. Elles se trouvent facilement autour des gares et dans les quartiers étudiants.",
      },
      {
        type: "example",
        content: "Louer un scooter",
        native: "我想租一台機車，一個月多少錢？",
        romanization: "Wǒ xiǎng zū yì tái jīchē, yí ge yuè duōshǎo qián?",
        translation:
          "Je voudrais louer un scooter, combien ça coûte par mois ?",
      },
      {
        type: "text",
        content:
          "Les règles de circulation pour les scooters à Taiwan ont leurs particularités. Le casque est OBLIGATOIRE (amende de 500 NT$). Mais la règle la plus déroutante pour un Européen est le virage à gauche en deux temps, appelé 兩段式左轉 (liǎng duàn shì zuǒ zhuǎn) ou 'hook turn'. Sur les grands boulevards (routes à plus de 3 voies), les scooters n'ont PAS le droit de tourner à gauche directement. Ils doivent : 1) Rester dans la voie de droite et avancer jusqu'au coin de l'intersection, 2) S'arrêter, pivoter de 90 degrés vers la gauche, 3) Attendre le feu vert de la perpendiculaire, et 4) Repartir tout droit. C'est contre-intuitif mais cela évite que les scooters traversent plusieurs voies de circulation dense. Des panneaux et des marquages au sol indiquent les intersections où ce système s'applique.",
      },
      {
        type: "example",
        content: "Le hook turn expliqué",
        native: "這個路口要兩段式左轉。",
        romanization: "Zhè ge lùkǒu yào liǎng duàn shì zuǒ zhuǎn.",
        translation:
          "À cette intersection, il faut faire un virage à gauche en deux temps.",
      },
      {
        type: "warning",
        content:
          "La conduite à Taiwan peut sembler chaotique pour un Européen. Les scooters se faufilent entre les voitures, les piétons traversent parfois sans regarder, et les taxis changent de voie brusquement. Le plus grand danger : les angles morts. Les camions et les bus ne voient pas les scooters à côté d'eux. Règle d'or : ne restez JAMAIS à côté d'un gros véhicule, surtout dans un virage. Restez derrière ou passez vite devant.",
      },
      {
        type: "warning",
        content:
          "La pluie à Taiwan (surtout pendant la saison des pluies de mai à juin et pendant les typhons) rend la conduite en scooter extrêmement dangereuse. Les marquages au sol, les plaques d'égout et les rails de tramway deviennent des patinoires. Beaucoup de résidents taiwanais portent des ponchos imperméables (雨衣 yǔyī) en conduisant — vous en trouverez dans tous les convenience stores pour 100-200 NT$. Si la pluie est forte, prenez le MRT.",
      },
      {
        type: "example",
        content: "Acheter un poncho imperméable",
        native: "請問有沒有雨衣？",
        romanization: "Qǐngwèn yǒu méiyǒu yǔyī?",
        translation: "Excusez-moi, avez-vous des ponchos imperméables ?",
      },
      {
        type: "warning",
        content:
          "Les scooters électriques (Gogoro et autres) sont de plus en plus fréquents et ils sont quasi-silencieux. Ne comptez pas sur votre ouïe pour détecter un scooter qui approche — regardez toujours des deux côtés avant de traverser une rue, même dans une petite ruelle. Les scooters à Taiwan roulent aussi dans les ruelles (巷子 xiàngzi) où il n'y a souvent pas de trottoir.",
      },
      {
        type: "tip",
        content:
          "Si vous n'êtes pas à l'aise avec le scooter, ne forcez pas. Le MRT + bus + YouBike + taxi couvre 95% des besoins de déplacement à Taipei et dans les grandes villes. Le scooter est surtout indispensable dans les zones rurales et les petites villes de province où les transports en commun sont rares. Pour explorer la côte est (Hualien, Taitung), louer un scooter est presque une nécessité.",
      },
    ],
  },
];

const transportLesson: Lesson = {
  id: "lesson-04",
  slug: "transport",
  title: "Se déplacer",
  titleNative: "交通",
  description:
    "Maîtrisez le vocabulaire du MRT, bus, taxi et train pour vous déplacer facilement à Taiwan.",
  icon: "車",
  category: "daily",
  order: 4,
  sections,
  vocabulary: [
    {
      term: "捷運",
      romanization: "jiéyùn",
      reading: "ㄐㄧㄝˊ ㄩㄣˋ",
      french: "MRT / Métro",
      english: "MRT / Metro",
      example: {
        sentence: "我要坐捷運去台北101。",
        romanization: "Wǒ yào zuò jiéyùn qù Táiběi yī líng yī.",
        translation: "Je vais prendre le MRT pour aller à Taipei 101.",
      },
    },
    {
      term: "公車",
      romanization: "gōngchē",
      reading: "ㄍㄨㄥ ㄔㄜ",
      french: "Bus",
      english: "Bus",
    },
    {
      term: "計程車",
      romanization: "jìchéngchē",
      reading: "ㄐㄧˋ ㄔㄥˊ ㄔㄜ",
      french: "Taxi",
      english: "Taxi",
      example: {
        sentence: "請幫我叫一台計程車。",
        romanization: "Qǐng bāng wǒ jiào yì tái jìchéngchē.",
        translation: "Appelez-moi un taxi, s'il vous plaît.",
      },
    },
    {
      term: "火車站",
      romanization: "huǒchē zhàn",
      reading: "ㄏㄨㄛˇ ㄔㄜ ㄓㄢˋ",
      french: "Gare ferroviaire",
      english: "Train station",
    },
    {
      term: "高鐵",
      romanization: "gāotiě",
      reading: "ㄍㄠ ㄊㄧㄝˇ",
      french: "TGV / Train à grande vitesse",
      english: "High-speed rail (HSR)",
    },
    {
      term: "車票",
      romanization: "chēpiào",
      reading: "ㄔㄜ ㄆㄧㄠˋ",
      french: "Billet",
      english: "Ticket",
    },
    {
      term: "悠遊卡",
      romanization: "yōuyóu kǎ",
      reading: "ㄧㄡ ㄧㄡˊ ㄎㄚˇ",
      french: "Carte EasyCard",
      english: "EasyCard",
      example: {
        sentence: "我要買一張悠遊卡。",
        romanization: "Wǒ yào mǎi yì zhāng yōuyóu kǎ.",
        translation: "Je voudrais acheter une EasyCard.",
      },
    },
    {
      term: "站",
      romanization: "zhàn",
      reading: "ㄓㄢˋ",
      french: "Station / Arrêt",
      english: "Station / Stop",
    },
    {
      term: "出口",
      romanization: "chūkǒu",
      reading: "ㄔㄨ ㄎㄡˇ",
      french: "Sortie",
      english: "Exit",
    },
    {
      term: "入口",
      romanization: "rùkǒu",
      reading: "ㄖㄨˋ ㄎㄡˇ",
      french: "Entrée",
      english: "Entrance",
    },
    {
      term: "轉車",
      romanization: "zhuǎnchē",
      reading: "ㄓㄨㄢˇ ㄔㄜ",
      french: "Correspondance",
      english: "Transfer",
    },
    {
      term: "到",
      romanization: "dào",
      reading: "ㄉㄠˋ",
      french: "Arriver à",
      english: "To arrive at",
      example: {
        sentence: "到了嗎？",
        romanization: "Dào le ma?",
        translation: "On est arrivé ?",
      },
    },
  ],
  phrases: [
    {
      native: "請問，到台北車站怎麼走？",
      romanization: "Qǐngwèn, dào Táiběi chēzhàn zěnme zǒu?",
      reading:
        "ㄑㄧㄥˇ ㄨㄣˋ ㄉㄠˋ ㄊㄞˊ ㄅㄟˇ ㄔㄜ ㄓㄢˋ ㄗㄣˇ ㄇㄜ˙ ㄗㄡˇ",
      french: "Comment aller à la gare de Taipei ?",
      english: "How do I get to Taipei Main Station?",
      context: "台北車站 est le hub de transport principal de Taipei.",
    },
    {
      native: "我要買一張悠遊卡。",
      romanization: "Wǒ yào mǎi yì zhāng yōuyóu kǎ.",
      reading: "ㄨㄛˇ ㄧㄠˋ ㄇㄞˇ ㄧˋ ㄓㄤ ㄧㄡ ㄧㄡˊ ㄎㄚˇ",
      french: "Je voudrais acheter une EasyCard.",
      english: "I'd like to buy an EasyCard.",
      context:
        "La 悠遊卡 fonctionne pour le MRT, les bus, le YouBike et même certains magasins.",
    },
    {
      native: "請問這班車到九份嗎？",
      romanization: "Qǐngwèn zhè bān chē dào Jiǔfèn ma?",
      reading:
        "ㄑㄧㄥˇ ㄨㄣˋ ㄓㄜˋ ㄅㄢ ㄔㄜ ㄉㄠˋ ㄐㄧㄡˇ ㄈㄣˋ ㄇㄚ˙",
      french: "Ce bus va-t-il à Jiufen ?",
      english: "Does this bus go to Jiufen?",
    },
    {
      native: "我要到這個地址。",
      romanization: "Wǒ yào dào zhè ge dìzhǐ.",
      reading: "ㄨㄛˇ ㄧㄠˋ ㄉㄠˋ ㄓㄜˋ ㄍㄜˋ ㄉㄧˋ ㄓˇ",
      french: "Je veux aller à cette adresse.",
      english: "I want to go to this address.",
      context:
        "Montrez l'adresse sur votre téléphone au chauffeur de taxi.",
    },
    {
      native: "下一站是哪裡？",
      romanization: "Xià yí zhàn shì nǎlǐ?",
      reading: "ㄒㄧㄚˋ ㄧˊ ㄓㄢˋ ㄕˋ ㄋㄚˇ ㄌㄧˇ",
      french: "Quel est le prochain arrêt ?",
      english: "What's the next stop?",
    },
    {
      native: "我要在這裡下車。",
      romanization: "Wǒ yào zài zhèlǐ xiàchē.",
      reading: "ㄨㄛˇ ㄧㄠˋ ㄗㄞˋ ㄓㄜˋ ㄌㄧˇ ㄒㄧㄚˋ ㄔㄜ",
      french: "Je veux descendre ici.",
      english: "I want to get off here.",
    },
    {
      native: "悠遊卡可以加值嗎？",
      romanization: "Yōuyóu kǎ kěyǐ jiāzhí ma?",
      reading: "ㄧㄡ ㄧㄡˊ ㄎㄚˇ ㄎㄜˇ ㄧˇ ㄐㄧㄚ ㄓˊ ㄇㄚ˙",
      french: "Puis-je recharger la EasyCard ?",
      english: "Can I top up the EasyCard?",
      context:
        "On peut recharger aux bornes du MRT ou dans les convenience stores (7-Eleven, FamilyMart).",
    },
    {
      native: "請問出口幾號？",
      romanization: "Qǐngwèn chūkǒu jǐ hào?",
      reading: "ㄑㄧㄥˇ ㄨㄣˋ ㄔㄨ ㄎㄡˇ ㄐㄧˇ ㄏㄠˋ",
      french: "Quelle est la sortie numéro... ?",
      english: "Which exit number?",
      context:
        "Les stations de MRT ont plusieurs sorties numérotées.",
    },
  ],
  culturalNotes: [
    "Le MRT de Taipei (捷運) est l'un des systèmes de métro les plus propres au monde. Il est interdit de manger, boire ou mâcher du chewing-gum dans le MRT (amende de 1500 à 7500 NT$).",
    "La 悠遊卡 (EasyCard) est indispensable : elle fonctionne dans le MRT, les bus, les YouBike, les trains locaux, et même dans les 7-Eleven et FamilyMart pour payer.",
    "Le 高鐵 (Taiwan High Speed Rail) relie Taipei à Kaohsiung en seulement 1h30. Réservez à l'avance pour obtenir des réductions (early bird).",
    "Les taxis à Taiwan sont jaunes. Ils utilisent le compteur (跳表 tiàobiǎo). On peut aussi utiliser des apps comme LINE TAXI ou Uber.",
  ],
  quiz: [
    {
      id: "transport-q1",
      type: "term-to-french",
      question: "捷運",
      correctAnswer: "MRT / Métro",
      options: ["Bus", "MRT / Métro", "Taxi", "Train"],
    },
    {
      id: "transport-q2",
      type: "french-to-term",
      question: "Carte EasyCard",
      correctAnswer: "悠遊卡",
      options: ["信用卡", "悠遊卡", "車票", "身分證"],
    },
    {
      id: "transport-q3",
      type: "reading-to-term",
      question: "chūkǒu",
      correctAnswer: "出口",
      options: ["入口", "出口", "門口", "路口"],
    },
    {
      id: "transport-q4",
      type: "term-to-french",
      question: "高鐵",
      correctAnswer: "TGV / Train à grande vitesse",
      options: [
        "Bus express",
        "TGV / Train à grande vitesse",
        "Avion",
        "Ferry",
      ],
    },
    {
      id: "transport-q5",
      type: "french-to-term",
      question: "Billet",
      correctAnswer: "車票",
      options: ["車票", "車站", "車門", "車廂"],
    },
    {
      id: "transport-q6",
      type: "term-to-french",
      question: "計程車",
      correctAnswer: "Taxi",
      options: ["Bus", "Ambulance", "Taxi", "Camion"],
    },
  ],
};

export default transportLesson;
