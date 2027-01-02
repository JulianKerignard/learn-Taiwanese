# 學中文 · 日本語 — Learn Taiwanese & Japanese

Application web pour apprendre le **mandarin taïwanais** ou le **japonais**, conçue pour les francophones. Un seul code sert les deux éditions : l'interface est en français, le contenu en chinois traditionnel (pinyin + zhuyin) ou en japonais (rōmaji + kana).

| Édition | Adresse | Échelle de niveaux |
|---|---|---|
| Mandarin taïwanais | **[juliankerignard.fr/taiwan](https://juliankerignard.fr/taiwan)** | HSK |
| Japonais | **[juliankerignard.fr/japon](https://juliankerignard.fr/japon)** | JLPT |

L'interface est dessinée comme un **cahier d'exercices** : des carreaux d'écriture, une encre par édition (bleue pour le japonais, verte pour le mandarin), un stylo rouge qui ne sert qu'à corriger. Les règles sont dans [`DESIGN.md`](DESIGN.md).

## Fonctionnalités

Dans les deux éditions, sauf mention contraire.

- **Parcours** : des unités par niveau, avec cours, vocabulaire, dialogue et exercices. Dix thèmes (restaurant, transport, santé…) s'étudient à part.
- **Kana et kanji** (japonais) : une séance du jour de 15 ou 30 minutes pour les kana, puis les kanji du parcours, leçon par leçon. Les signes maîtrisés reviennent de plus en plus tard. Le rōmaji s'efface quand les hiragana sont acquis.
- **Révision** : répétition espacée [FSRS](https://github.com/open-spaced-repetition/ts-fsrs), un quota de mots nouveaux par jour, quatre exercices (reconnaître, retrouver, écouter, écrire). Une carte manquée revient dans la même séance.
- **Lecture** : des textes de trois difficultés, à toucher pour le sens et la traduction, avec questions à la fin.
- **Phonologie** : les tons du mandarin (`/taiwan/tones`), l'accent de Tokyo (`/japon/accent`).
- **Dictionnaire** : tous les mots du site, cherchés en français, dans la langue, en pinyin ou en rōmaji.
- **Tests blancs** : HSK 1 et 2, JLPT N5 et N4, chronométrés, avec une copie corrigée.
- **Jeux** : quiz éclair, associations, mot caché.
- **Progression** : tampons par jour d'étude, erreurs à refaire, bulletin et réglages.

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
npm test                     # Tests (node:test, dans tests/)
npm run validate             # Contrôles du corpus
npm run generate-game-words  # Mots des jeux, tirés du corpus
npm run generate-dictionary  # Dictionnaire, tiré du corpus
npm run generate-fonts       # Écritures manuscrites, coupées aux caractères du cours (Google Fonts)
npm run generate-audio       # Voix de tous les textes (Edge TTS)
```

Les commandes du corpus passent par les deux langues ; `validate`, `generate-game-words`, `generate-dictionary` et `generate-audio` existent aussi en `:zh` et `:ja`. `generate-fonts` et `generate-audio` demandent un accès réseau.

Le typage, le lint, les tests et `validate` doivent passer avant chaque mise en ligne. `validate` vérifie tout le contenu (questions sans bonne réponse, unités verrouillées, mots à deux lectures, fichiers générés périmés…). Après un changement de vocabulaire, relance `generate-game-words` et `generate-dictionary`.

### Déploiement

- `SESSION_SECRET` est **obligatoire** en production (`openssl rand -hex 32`), dans l'environnement du processus (pm2, systemd). Un `.env` déposé dans le dossier déployé est effacé au `rsync --delete` suivant.
- `APP_ORIGIN` (par ex. `https://juliankerignard.fr`) est recommandé pour la vérification d'origine du login et de la sauvegarde.
- Pas de `basePath` : la langue est le premier segment d'URL. Les ressources sont donc servies à la racine du domaine (`/_next`, `/api`, `/audio`), que le vhost nginx doit relayer en plus de `/taiwan` et `/japon`.

## Architecture

```
src/
├── app/[lang]/       # Toutes les pages, [lang] = taiwan | japon
├── app/api/          # auth, progress, tts, users
├── components/       # Composants partagés par les deux éditions
├── data/zh, data/ja  # Les deux corpus : même API, mêmes noms de champs
│   ├── course/       # Unités par chapitre ; index.ts (complet, serveur), meta.ts (métadonnées)
│   ├── lessons/, tests/, readings.ts, funfacts.ts…
│   └── dictionary.ts, game-words.ts   # Générés
├── lib/              # Logique : language.ts (registre des éditions), fsrs.ts, sync.ts, tts.ts…
└── types/
scripts/
├── run.mjs           # Lance un script pour une langue ou les deux
├── corpus.mjs        # Le corpus que lisent les scripts
├── validate/         # Les contrôles, un fichier par sujet
└── generate-*.mjs
tests/                # Tests de src/lib
```

[`CLAUDE.md`](CLAUDE.md) décrit chaque partie en détail.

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
