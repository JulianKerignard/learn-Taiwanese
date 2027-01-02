# 學中文 · 日本語 — Learn Taiwanese & Japanese

Application web pour apprendre le **mandarin taïwanais** ou le **japonais**, conçue pour les francophones. Un seul code sert les deux éditions : l'interface est en français, le contenu en chinois traditionnel (pinyin + zhuyin) ou en japonais (rōmaji + kana).

| Édition | Adresse | Échelle de niveaux |
|---|---|---|
| Mandarin taïwanais | **[juliankerignard.fr/taiwan](https://juliankerignard.fr/taiwan)** | HSK |
| Japonais | **[juliankerignard.fr/japon](https://juliankerignard.fr/japon)** | JLPT |

L'interface est dessinée comme un **cahier d'exercices** : des carreaux d'écriture, une encre par édition (bleue pour le japonais, verte pour le mandarin), un stylo rouge qui ne sert qu'à corriger. Les règles sont dans [`DESIGN.md`](DESIGN.md).

## Fonctionnalités

Tout ce qui suit existe dans les deux éditions, sauf mention contraire.

### Apprendre à lire les kana (japonais)
- Cours dédié à `/japon/kana`, proposé en premier sur l'accueil tant que les hiragana de base ne sont pas acquis ; la page des kanji y renvoie aussi
- **Séance du jour** (onglet « Aujourd'hui », gardée jusqu'au soir si on la quitte en route) : objectif de 15 ou 30 minutes ; les signes dont la révision est due passent d'abord (intervalles de 1, 2, 4, 7 puis 14 jours), puis les leçons suivantes dans l'ordre de l'alphabet (freinées quand plus de 40 signes attendent), une consolidation qui remplit le temps et quelques mots à lire 
- Tableau interactif des hiragana et katakana : 46 signes de base, 25 avec (han)dakuten, 33 sons contractés (yōon), les combinaisons du katakana pour les sons étrangers (ファ, ティ…), っ et ー
- Parcours leçon par leçon : chaque leçon présente quelques signes avec un moyen mnémotechnique et l'audio, puis un quiz
- Entraînement à maîtrise espacée (boîtes de Leitner, 0 à 5 ; un signe est maîtrisé à partir de la boîte 3) qui insiste sur les signes confondus (シ/ツ, ソ/ン, ぬ/め)
- Lecture de vrais mots écrits uniquement avec les signes déjà appris
- Progression enregistrée dans le navigateur et synchronisée avec le compte
- Une fois 40 des 46 hiragana de base maîtrisés, le rōmaji disparaît des cartes de révision au profit des kana (désactivable dans les réglages de la page Progression) ; les kanji des cartes portent leurs furigana

### Apprendre les kanji (japonais)
- Cours dédié à `/japon/kanji`, juste après les kana ; le cours de kana le propose dès que les hiragana sont presque tous maîtrisés
- Les leçons suivent le parcours : chaque unité apporte ses kanji nouveaux (une leçon par unité), puis ceux des leçons thématiques et des lectures graduées
- Pour chaque kanji : sens, lectures on et kun, nombre de traits, niveau JLPT, moyen mnémotechnique pour les plus fréquents et jusqu'à quatre mots du cours avec furigana et audio
- Quiz en trois formes : kanji → sens, lecture d'un mot, mot → kanji manquant
- Liste complète groupée par niveau du parcours ou par niveau JLPT, recherche par sens, lecture (kana ou rōmaji) ou caractère
- Entraînement libre et maîtrise espacée (mêmes boîtes de Leitner que les kana), synchronisée avec le compte

### Parcours structuré par niveaux
- Chaque unité contient un cours théorique, du vocabulaire avec audio, des exercices interactifs et des dialogues
- Prérequis et points de contrôle pour valider la progression
- Détail des unités par niveau dans [Contenu](#contenu)

### Tests blancs
- **HSK 1** : 40 questions (écoute + lecture), 40 minutes
- **HSK 2** : 60 questions (écoute + lecture), 55 minutes
- **JLPT N5** : 68 questions, 90 minutes
- **JLPT N4** : 72 questions, 115 minutes
- Compte à rebours, questions dans l'ordre qu'on veut, épreuve reprise là où elle a été quittée
- À la fin, une copie corrigée : les erreurs avec leur explication d'abord, puis les résultats par section ; elle se rouvre depuis la liste des tests

### Révision (FSRS)
- Répétition espacée [FSRS](https://github.com/open-spaced-repetition/ts-fsrs), 90 % de rétention cible, intervalle maximal de 365 jours
- 4 exercices : reconnaître, retrouver, écouter, écrire ; un mot nouveau est montré avant d'être demandé
- Quota de cartes nouvelles **par jour** (et non par séance), intercalées parmi les cartes à revoir
- Une carte manquée revient à la fin de la même séance ; chaque bouton annonce dans combien de temps il fera revenir la carte
- Révision de tout, ou d'une unité, d'un niveau, d'un thème

### Dictionnaire
- Tous les mots du parcours, des thèmes et des lectures, chacun une seule fois
- Recherche en français, dans la langue, en pinyin ou en rōmaji, sur les débuts de mots : « eau » donne 水 et non « bureau »
- Filtres par source et par niveau, fiche avec les deux prononciations, les exemples et l'ajout aux cartes

### Lecture
- Textes de trois difficultés, écrits dans des carreaux, avec le pinyin, le zhuyin, le rōmaji ou les furigana au choix
- Toucher un mot donne son sens, toucher la phrase donne sa traduction ; écoute du texte entier
- Questions de compréhension à la fin, avec une copie corrigée

### Phonologie
- **Mandarin — tons** (`/taiwan/tones`) : les 4 tons et le ton neutre, les paires de tons, les règles de sandhi, et un exercice d'écoute sur dix mots
- **Japonais — accent** (`/japon/accent`) : les 4 schémas d'accent de Tokyo (平板, 頭高, 中高, 尾高), des paires de mots que seul l'accent distingue, et un exercice d'écoute sur dix mots

### Jeux
- **Quiz éclair** : traduire le plus de mots possible en 60 secondes
- **Associations** : relier d'un trait les mots à leur traduction
- **Le mot caché** : retrouver les caractères d'un mot (mandarin) ou sa lecture en kana (japonais)

### Progression
- Une carte de tampons, un par jour d'étude, et la série de jours d'affilée
- Un bulletin : les erreurs à reprendre avec un bouton pour les refaire, les sept derniers jours, une ligne par matière, 14 tampons à gagner
- Réglages : prononciation affichée sous les mots, cartes nouvelles par jour

### Thèmes
Dix leçons par édition, indépendantes du parcours, chacune avec vocabulaire, phrases, quiz et notes culturelles : bases, survie, restaurant, transport, achats, logement, vie sociale, travail, santé, culture.

### Comptes et synchronisation
La progression vit dans le `localStorage` du navigateur. Se connecter (nom d'utilisateur seul, sans mot de passe) permet de la synchroniser entre appareils. Il n'y a pas de secret par compte : quiconque connaît un nom d'utilisateur peut s'y connecter. Aucune donnée sensible ne doit donc être synchronisée. Voir `CLAUDE.md` pour le modèle de menace.

## Stack technique

| Technologie | Usage |
|-------------|-------|
| [Next.js 16](https://nextjs.org/) | Framework React, App Router, `output: "standalone"` |
| [TypeScript](https://www.typescriptlang.org/) | Typage strict |
| [Tailwind CSS 4](https://tailwindcss.com/) | Styles |
| [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) | Répétition espacée |
| [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) | Comptes et progression synchronisée |
| [Edge TTS](https://github.com/nicholasgasior/edge-tts-universal) | Synthèse vocale (zh-TW-HsiaoChenNeural, ja-JP-NanamiNeural) |

## Lancer le projet

```bash
npm install
npm run dev
```

L'application est accessible sur `http://localhost:3000` : `/` rouvre la dernière édition utilisée (`/taiwan` par défaut), l'édition japonaise est sur `/japon`.

### Commandes

```bash
npm run dev                  # Serveur de développement
npm run build                # Build production
npm run start                # Serveur production
npm run lint                 # ESLint (règles React Compiler bloquantes)
npm run validate             # Invariants du corpus, pour les deux langues
npm run generate-game-words  # Régénérer src/data/<lang>/game-words.ts
npm run generate-dictionary  # Régénérer src/data/<lang>/dictionary.ts
npm run generate-fonts       # Redécouper les deux écritures manuscrites aux caractères du cours (src/fonts/).
                             #   Demande un accès réseau à Google Fonts ; `validate` prévient s'il manque un caractère.
npm run generate-audio       # Pré-générer l'audio TTS dans public/audio/<lang>/ (les deux langues ;
                             #   generate-audio:zh ou :ja pour une seule). Demande un accès réseau à Edge TTS.
```

Il n'y a pas de framework de test : le typage, le lint et `npm run validate` servent de filets de sécurité. `validate` doit passer pour **les deux** corpus.

### Déploiement

- `SESSION_SECRET` est **obligatoire** en production (`openssl rand -hex 32`), dans l'environnement du processus (pm2, systemd). Un `.env` déposé dans le dossier déployé est effacé au `rsync --delete` suivant.
- `APP_ORIGIN` (par ex. `https://juliankerignard.fr`) est recommandé pour la vérification d'origine du login et de la sauvegarde.
- Pas de `basePath` : la langue est le premier segment d'URL. Les ressources sont donc servies à la racine du domaine (`/_next`, `/api`, `/audio`), que le vhost nginx doit relayer en plus de `/taiwan` et `/japon`.

## Architecture

```
src/
├── app/
│   ├── [lang]/               # Toutes les pages, [lang] = taiwan | japon
│   │   ├── [phonologie]/     # /taiwan/tones ou /japon/accent
│   │   ├── dictionary/       # Dictionnaire
│   │   ├── funfacts/         # Anecdotes culturelles
│   │   ├── games/            # speed-quiz, matching, hangman
│   │   ├── kana/             # Cours de lecture des kana (japonais seulement)
│   │   ├── kanji/            # Cours de kanji calé sur le parcours (japonais seulement)
│   │   ├── lessons/          # Thèmes
│   │   ├── path/             # Parcours par niveau et unités
│   │   ├── progress/         # Bulletin et réglages
│   │   ├── reading/          # Lecture
│   │   ├── revision/         # Ce qui est à réviser, et les séances
│   │   └── tests/            # Tests blancs
│   └── api/                  # auth, progress, tts, users
├── components/               # Composants partagés par les deux éditions
├── data/
│   ├── zh/                   # Corpus mandarin
│   └── ja/                   # Corpus japonais — même API, mêmes noms de champs
│       ├── course/           # Unités par chapitre
│       │   ├── index.ts      # Catalogue complet — serveur uniquement
│       │   └── meta.ts       # Métadonnées seules — pour les composants client
│       ├── lessons/          # Thèmes, indépendants du parcours
│       ├── tests/            # Tests blancs
│       ├── readings.ts       # Textes à lire
│       ├── dictionary.ts     # Généré
│       ├── game-words.ts     # Généré
│       ├── kana.ts           # Japonais : signes, leçons et mots du cours de kana
│       ├── kanji.ts          # Japonais : sens, lectures, traits et niveau de chaque kanji
│       └── tone-pairs.ts / pitch-accent.ts
├── lib/
│   ├── language.ts           # Registre des éditions (URL, voix, niveaux, phonologie)
│   ├── sections.ts           # Rubriques de la navigation et leurs onglets
│   ├── fsrs.ts               # Répétition espacée et composition des séances
│   ├── cards.ts              # Créer et compter des cartes, sans charger l'algorithme
│   ├── review.ts             # Déroulé d'une séance, mauvaises réponses proposées
│   ├── schedule.ts           # Ce qui est à réviser, dit en français
│   ├── zhuyin.ts / pinyin.ts # Le zhuyin tiré du pinyin
│   ├── storage.ts            # localStorage, clés préfixées par édition
│   ├── use-client-state.ts   # État initialisé côté navigateur après l'hydratation
│   ├── sync.ts / merge.ts    # Échanges avec le compte, clés synchronisées et règles de fusion
│   ├── saved-progress.ts     # Progression gardée par le serveur
│   ├── auth.ts / db.ts       # Sessions signées, SQLite
│   ├── revision.ts           # Recommandations thématiques
│   ├── gamification.ts       # Points et tampons du bulletin
│   ├── kana.ts               # Cours de kana : découpage, rōmaji, boîtes de Leitner
│   ├── kanji.ts              # Cours de kanji : leçons dérivées, exemples, options de quiz
│   ├── tts.ts                # Audio à 3 niveaux
│   └── progress.ts           # Progression du parcours
└── types/                    # Types TypeScript
```

Les composants client n'importent jamais `@/data/<lang>/course` (le catalogue complet), seulement `meta.ts`. Sinon, toutes les unités se retrouvent dans le bundle du navigateur.

## Contenu

Le vocabulaire est compté unité par unité : un mot repris dans deux unités compte deux fois.

### Mandarin

| Niveau | Unités | Vocabulaire | Statut |
|--------|--------|-------------|--------|
| HSK 1  | 40     | 498 mots    | Complet |
| HSK 2  | 40     | 454 mots    | Complet |
| HSK 3  | 8      | 86 mots     | En construction |
| HSK 4  | —      | —           | Prévu |

**88 unités en 8 chapitres, 889 entrées au dictionnaire, 10 thèmes, 10 textes à lire, 20 paires de tons, 2 tests blancs (100 questions)**

### Japonais

| Niveau  | Unités | Vocabulaire |
|---------|--------|-------------|
| JLPT N5 | 20     | 342 mots    |
| JLPT N4 | 20     | 351 mots    |
| JLPT N3 | 9      | 159 mots    |
| JLPT N2 | 3      | 54 mots     |

**52 unités en 8 chapitres, 955 entrées au dictionnaire, 10 thèmes, 9 textes à lire, 2 tests blancs (140 questions)**

## Audio

L'app utilise un système audio à 3 niveaux :
1. **Audio pré-généré** (MP3, `public/audio/zh/` et `public/audio/ja/`) : instantané
2. **Edge TTS** via `/api/tts` : haute qualité, légère latence, cache serveur
3. **Web Speech API** : repli sur la synthèse du navigateur

Les deux langues ont chacune leur dossier audio : 34 noms de fichiers existaient dans les deux.

## Licence

Ce projet est à usage éducatif.
