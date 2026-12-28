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
- Cours dédié à `/japon/kana`, proposé en premier sur l'accueil tant que les hiragana de base ne sont pas maîtrisés
- **Séance du jour** (onglet par défaut) : objectif de 15 ou 30 minutes ; les signes dont la révision est due passent d'abord (intervalles de 1, 2, 4, 7 puis 14 jours), puis les leçons suivantes dans l'ordre de l'alphabet (freinées quand plus de 40 signes attendent), une consolidation qui remplit le temps et quelques mots à lire ; série de jours consécutifs et historique de la semaine, synchronisés avec le compte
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

### Examens blancs
- **HSK 1** : 40 questions (écoute + lecture), 40 minutes
- **HSK 2** : 60 questions (écoute + lecture), 55 minutes
- **JLPT N5** : 68 questions, 90 minutes
- **JLPT N4** : 72 questions, 115 minutes
- Compte à rebours, navigation libre, résultats par section

### Révision intelligente (FSRS)
- Répétition espacée [FSRS](https://github.com/open-spaced-repetition/ts-fsrs), 90 % de rétention cible, intervalle maximal de 365 jours
- 4 modes de révision : reconnaissance, rappel, écoute, écriture
- Quota de nouvelles cartes **par jour** (et non par session), nouvelles cartes intercalées parmi les cartes dues
- Regroupement thématique (par unité, chapitre, niveau) et recommandations fondées sur les cartes en retard et fragiles

### Dictionnaire
- Tous les mots du parcours, des leçons et des lectures, dédoublonnés
- Filtres par source (parcours / leçons / lectures) et par niveau
- Fiche détaillée avec les deux annotations, exemples et ajout aux flashcards

### Lecture graduée
- Textes à 3 niveaux de difficulté
- Mode texte complet avec info-bulle sur chaque mot (survol sur ordinateur, toucher sur mobile)
- Mode phrase par phrase avec audio et traduction

### Phonologie
- **Mandarin — tons** (`/taiwan/tones`) : présentation des 4 tons et du ton neutre, grille des paires de tons avec suivi de maîtrise, deux exercices (écoute → identification, tons → trouver le mot), règles de sandhi
- **Japonais — accent** (`/japon/accent`) : les 4 schémas d'accent de Tokyo (heiban, atamadaka, nakadaka, odaka), paires minimales et exercice d'écoute

### Jeux
- **Quiz éclair** : traduire un maximum de mots en 60 secondes
- **Associations** : relier les mots à leur traduction
- **Le mot caché** : retrouver les caractères d'un mot (mandarin) ou sa lecture en kana (japonais)

### Gamification
- XP par révision, niveaux (100 × N XP par niveau, jusqu'au niveau 60)
- Série quotidienne avec multiplicateurs (×1,5 dès 7 jours, ×2 dès 30 jours)
- Une carte de tampons, un par jour d'étude, et 14 succès à débloquer

### Leçons thématiques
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
│   │   ├── lessons/          # Leçons thématiques
│   │   ├── path/             # Parcours par niveau et unités
│   │   ├── progress/         # Tableau de bord
│   │   ├── reading/          # Lecture graduée
│   │   ├── revision/         # Révision thématique et sessions FSRS
│   │   └── tests/            # Examens blancs
│   └── api/                  # auth, progress, tts, users
├── components/               # Composants partagés par les deux éditions
├── data/
│   ├── zh/                   # Corpus mandarin
│   └── ja/                   # Corpus japonais — même API, mêmes noms de champs
│       ├── course/           # Unités par chapitre
│       │   ├── index.ts      # Catalogue complet — serveur uniquement
│       │   └── meta.ts       # Métadonnées seules — pour les composants client
│       ├── lessons/          # Leçons indépendantes
│       ├── tests/            # Examens blancs
│       ├── readings.ts       # Lecture graduée
│       ├── dictionary.ts     # Généré
│       ├── game-words.ts     # Généré
│       ├── kana.ts           # Japonais : signes, leçons et mots du cours de kana
│       ├── kanji.ts          # Japonais : sens, lectures, traits et niveau de chaque kanji
│       └── tone-pairs.ts / pitch-accent.ts
├── lib/
│   ├── language.ts           # Registre des éditions (URL, voix, niveaux, phonologie)
│   ├── sections.ts           # Rubriques de la navigation, pages « séance » sans barre
│   ├── fsrs.ts               # Répétition espacée et composition des sessions
│   ├── storage.ts            # localStorage, clés préfixées par édition
│   ├── use-client-state.ts   # État initialisé côté navigateur après l'hydratation
│   ├── sync.ts               # Synchronisation serveur
│   ├── auth.ts / db.ts       # Sessions signées, SQLite
│   ├── revision.ts           # Recommandations thématiques
│   ├── gamification.ts       # XP, niveaux, succès
│   ├── kana.ts               # Cours de kana : découpage, rōmaji, boîtes de Leitner
│   ├── kanji.ts              # Cours de kanji : leçons dérivées, exemples, options de quiz
│   ├── tts.ts                # Audio à 3 niveaux
│   └── progress.ts           # Progression du parcours
└── types/                    # Types TypeScript
```

Les composants client n'importent jamais `@/data/<lang>/course` (le catalogue complet), seulement `meta.ts`. Sinon, toutes les unités se retrouvent dans le bundle du navigateur.

## Contenu

### Mandarin

| Niveau | Unités | Vocabulaire | Statut |
|--------|--------|-------------|--------|
| HSK 1  | 40     | 434 mots    | Complet |
| HSK 2  | 40     | 400 mots    | Complet |
| HSK 3  | 8      | 74 mots     | En construction |
| HSK 4  | —      | —           | Prévu |

**88 unités en 8 chapitres, 888 entrées au dictionnaire, 10 leçons, 10 textes de lecture, 20 paires de tons, 2 examens blancs (100 questions)**

### Japonais

| Niveau  | Unités | Vocabulaire |
|---------|--------|-------------|
| JLPT N5 | 20     | 297 mots    |
| JLPT N4 | 20     | 305 mots    |
| JLPT N3 | 9      | 151 mots    |
| JLPT N2 | 3      | 54 mots     |

**52 unités en 8 chapitres, 1 000 entrées au dictionnaire, 10 leçons, 9 textes de lecture, 2 examens blancs (140 questions)**

## Audio

L'app utilise un système audio à 3 niveaux :
1. **Audio pré-généré** (MP3, `public/audio/zh/` et `public/audio/ja/`) : instantané
2. **Edge TTS** via `/api/tts` : haute qualité, légère latence, cache serveur
3. **Web Speech API** : repli sur la synthèse du navigateur

Les deux langues ont chacune leur dossier audio : 34 noms de fichiers existaient dans les deux.

## Licence

Ce projet est à usage éducatif.
