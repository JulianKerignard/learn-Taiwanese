# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A Next.js 16 app for French speakers learning Taiwanese Mandarin or Japanese. One
codebase serves both editions: spaced repetition (FSRS), gamification, graded reading,
phonology drills and mini-games. The UI is French throughout; the content is Traditional
Chinese with pinyin/zhuyin, or Japanese with rōmaji/kana.

**`DESIGN.md` is the reference for anything visible**: the idea (a squared exercise book), the
tokens, the page anatomy, the shared components and the wording. Read it before touching a page.

## Commands

```bash
npm run dev          # Dev server; / reopens the edition last used (cookie), /taiwan by default
npm run build        # Production build
npm run start        # Start production server
npm run lint         # ESLint
npm test             # tests/**/*.test.ts, with node:test
npm run generate-game-words  # Regenerate src/data/<lang>/game-words.ts (both languages)
npm run generate-dictionary  # Regenerate src/data/<lang>/dictionary.ts (both languages)
npm run generate-fonts       # Cut Iansui and Klee One to the characters the app writes, into
                             #   src/fonts/ (both languages). Needs network access to Google Fonts.
                             #   `npm run validate` warns when a character is missing.
npm run generate-audio       # Pre-generate TTS files into public/audio/<lang>/ (both languages;
                             #   generate-audio:zh / :ja for one). Needs network access to Edge TTS.
                             #   In practice the "Generate audio" GitHub workflow does it: it runs
                             #   on every push to main touching src/data/ (or by hand), commits the
                             #   new clips and redeploys.
npm run validate     # Corpus invariants, once per language (validate:zh, validate:ja)
                     #   A validator covering one corpus while the other ships
                     #   unchecked is worse than none: both runs must pass.
npm test             # tests/*.test.ts with node:test, a few seconds
```

`tests/` holds short tests on behaviour; `openBrowser()` (`tests/browser.ts`) gives them localStorage
and an edition. None may depend on the time or the time zone of the machine. `check.yml` runs lint,
types, tests and validate on every branch but main, where `deploy.yml` runs them before deploying.

`scripts/run.mjs <script> [zh|ja] [flags]` launches a script once per language; `scripts/corpus.mjs`
gives it the corpus. The checks live in `scripts/validate/`, one file per subject: a new invariant
goes in the file of its subject, as an error if the corpus already meets it.

## Architecture

### Languages

`src/lib/language.ts` is the registry: URL segment, data directory, TTS voice, level
scale, phonology page and domain nouns for each edition. Nothing else may hardcode a
language. Client code that needs the language without a prop calls `currentLanguage()`,
which reads the first path segment.

### Routing

Next.js App Router with `output: "standalone"` and **no basePath**: the language is the
first route segment, `src/app/[lang]/`, with `[lang]` restricted to `taiwan` and `japon`.
That is what kept the Mandarin edition's public URLs intact through the merge — and why
assets now live at the domain root (`/_next`, `/api`, `/audio`) rather than under
`/taiwan`, which the nginx vhost has to forward.

An address an edition does not have (`[...missing]`, or `notFound()` in a page) gets
`src/app/[lang]/not-found.tsx`, with the edition's navigation. Call `notFound()` in
`generateMetadata` as well, or the tab keeps the edition's name alone. Such pages are rendered
once and kept in memory only (`isrFlushToDisk: false`): on disk, anyone could fill the server
with made-up addresses. A page's `title` is its own name; the layout adds the edition's.

### Data Layer (static, no CMS)

**Two corpora live side by side**: `src/data/zh/` (Mandarin, 88 units) and `src/data/ja/`
(Japanese, 52 units). They expose the same API and the same field names — see the shared
vocabulary below. Audio is split the same way, `public/audio/zh/` and `public/audio/ja/`:
34 filenames collided between the two, so the split is required, not cosmetic.

**Shared field vocabulary.** Both editions use one set of names, so a component never
has to know which language it is rendering:

| Field | Mandarin | Japanese |
|---|---|---|
| `term` | 你好 | 行きます |
| `reading` | ㄋㄧˇ ㄏㄠˇ (zhuyin) | いきます (kana) |
| `romanization` | nǐhǎo (pinyin) | ikimasu (rōmaji) |
| `native` | a sentence in the target language | idem |
| `titleNative` | 發音與基礎 | かなと発音 |
| `segments` | optional (one character = one syllable) | required whenever a kanji appears |

`native` rather than `text`: `FunFact` and `GradedText` already own a `text` field.

HSK and JLPT are both proficiency scales: the shared API is `levels`, `getLevelBySlug()`,
`getLevelForUnit()`, `getLevelUnitMetas()`, and the type is `ProficiencyLevel`.

- **Course path**: `src/data/<lang>/course/chapterN/` — a `CourseUnit` per file with sections, vocabulary, exercises, dialogues. Indexed via `src/data/<lang>/course/index.ts` which exports `getUnitById()`, `getChapter()`, `getChapterUnits()`.
- **Course catalogue (metadata only)**: `src/data/<lang>/course/meta.ts` restates each unit's metadata (`CourseUnitMeta`: id, number, chapter, titles, description, icon, requiredScore, prerequisites) plus `chapters` and `levels`, and imports no unit module. **Client components must import from `@/data/<lang>/course/meta`, never `@/data/<lang>/course`** — the full index drags every unit module into the route's browser bundle. Only server components (`src/app/[lang]/path/[unit]/page.tsx`) and the dictionary read the full index.
- **Game words**: `src/data/<lang>/game-words.ts` is generated (`npm run generate-game-words`) from the units' and lessons' vocabulary so `/games/*` never bundles the course. `npm run validate` fails when it drifts.
- **Standalone lessons**: `src/data/<lang>/lessons/` — themed lessons independent of the course path.
- **Other**, all under `src/data/<lang>/`: `readings.ts` (3 difficulty levels), `dictionary.ts` (generated), `funfacts.ts`, plus the phonology data — `tone-pairs.ts` for Mandarin, `pitch-accent.ts` for Japanese.

All data is statically imported TypeScript — no database for content. SQLite (better-sqlite3) is only used server-side for user accounts and synced progress.

### Kana reading course (Japanese only)

`/japon/kana` teaches the learner to read hiragana and katakana before the course path
asks them to read anything: kana table, lesson-by-lesson introduction (a model to go over,
mnemonic + audio, then a quiz), drills and reading practice with words made only of signs
already taught.
Everything is gated on `language.readingCourse` (`{ slug: "kana", label: "Kana" }` for
Japanese, `null` for Mandarin) — the route, the "Kana" tab of the Apprendre pages, the home
page's first step and the first row of the course path. Never test for Japanese directly.

- **Types** `src/types/kana.ts` (the contract), **data** `src/data/ja/kana.ts` (signs,
  lessons, words — read by server pages through `kanaData()` in `src/data/server.ts`),
  **logic** `src/lib/kana.ts` (pure; it re-exports `kana-reading.ts`, segmentation, rōmaji
  converter and typed answers, `mastery.ts`, the Leitner boxes, and `kana-session.ts`, the day's session). Client
  components get the data as props; the home page receives only the basic-table ids.
- **Mastery** (`src/lib/mastery.ts`, shared with the kanji) is a Leitner box per sign (0–7,
  mastered from `MASTERED_BOX` = 3, waiting 0, 1, 2, 4, 7, 14, 30, 60 days), stored under
  `KEYS.kanaProgress` keyed by `Kana.id`, synced as `kana_progress` (merged per sign, the
  later `lastSeen` wins — never the higher box, since a miss drops a box to 0). A right answer
  moves a sign up **only once it is due**: repeated the same day it changes neither the box nor
  `due`, so a sign is mastered on its third day at the earliest. `due` is absent from older
  records: `dueAt()` then counts from `lastSeen`. A lesson is done, and the next one proposed,
  once its signs have all been answered (`allMet()`), not once they are mastered.
- **Signs mixed up**: `answerQuiz()` (`components/signs/quiz.ts`) brings a missed sign back three
  questions later, with the sign given in its place, which loses one box (`mixedUp()`). A sitting
  gains some ten questions at most.
- **Daily session** (`DailySession.tsx`, the page's default tab; its state and its steps in
  `useDailySession.ts`): `planDailySession()` in
  `src/lib/kana.ts` sizes a 15- or 30-minute session — due reviews first (minus 4 h of slack), then
  the next lessons in learning order (up to 2 or 3, none past `BACKLOG_LIMIT` due signs),
  then consolidation capped at `PRACTICE_PER_SIGN` questions per known sign, then words to
  read. The plan is frozen at start; each step's questions are built as it begins. Days are
  stored under `KEYS.kanaDaily` (`KanaDaily`: goal + per-day seconds/answers/learned/done),
  synced as `kana_daily` (days unioned, max per field); `dailyStreak()` counts finished days
  ending today or yesterday. Finishing a session also calls `stampDay()` and
  `addStudyTime()`. A session left halfway is kept under `KEYS.kanaSession` until the evening
  (never synced): `pausedSession()` finds it again, and the home page offers it.
- **Shared pieces**: `src/components/signs/` holds what the kana and the kanji courses have in
  common: the sign whose ink follows its mastery (`Ink.tsx`), the quiz, the drill, the marked
  copy, the lesson rows. A sitting is a view of the page, named in the URL's hash
  (`useHashView()`): Back leaves the sitting, not the page. An open sign has its own history entry
  (`useSheetSign.ts`), outside the URL.
- **Rōmaji** is wāpuro-style Hepburn without macrons (コーヒー "koohii"), and the converter in
  `src/lib/kana.ts` is the grader. `npm run validate` (ja) recomputes every sign's and word's
  rōmaji with it, checks the table counts (46 basic, 25 dakuten, 33 yōon per script), that
  every sign is taught by exactly one lesson, that confusables are symmetric, and that every
  word is spelt with taught signs only.

### Kanji course (Japanese only)

`/japon/kanji` follows the kana course and the course path. Gated on `language.kanjiCourse`
(`{ slug: "kanji", label: "Kanji" }`, `null` for Mandarin): the route (`generateStaticParams`
only for editions that have it), the "Kanji" tab right after Kana, and the kana page's
"Passe aux kanji" row, from 75 % of the hiragana mastered until a first kanji is answered.

- **Types** `src/types/kanji.ts`, **data** `src/data/ja/kanji.ts` (one entry per kanji the
  vocabulary writes: French meanings, on'yomi in katakana, kun'yomi in hiragana with okurigana
  after a dot, strokes, JLPT level, optional mnemonic), **logic** `src/lib/kanji.ts` (pure).
- **Lessons are derived, never authored**: `deriveKanjiLessons()` gives a kanji to the first
  unit, by number, whose vocabulary writes it. The page adds lessons for the kanji only the
  standalone lessons and graded readings write ("Hors parcours"). Adding vocabulary to a unit
  can therefore move a kanji between lessons; the progress, keyed by the character, survives.
- **The server page** (`src/app/[lang]/kanji/page.tsx`) derives the lessons and up to four
  example words per kanji (`examplesFor()`, in the order of the path), and sends each word once with
  its furigana `segments`; kanji reference words by index. The client never sees a corpus.
- **Mastery** is that of the kana (`src/lib/mastery.ts`) under
  `KEYS.kanjiProgress`, keyed by the character, synced as `kanji_progress`. The recommended
  lesson is the first with a kanji never answered up to the learner's current course unit
  (`KEYS.courseProgress.currentUnit`), else the first at all.
- **Review** (`KanjiReview.tsx`): while kanji are due, they take the place of the next lesson at
  the top of the page, thirty at a time, one question each.
- **Quiz** (`kanji-ui.ts`): kanji → meaning, reading of an example word, word → missing kanji.
  `buildKanjiOptions()` guarantees no two options share a meaning, or a reading when the
  reading is printed.

### Pronunciation (Mandarin)

The corpus writes the Mandarin of Taiwan, which is what the voice says: 東西 dōngxī, 朋友 péngyǒu,
星期 xīngqí, 垃圾 lèsè, with a neutral tone only where Taiwan has one (漂亮 piàoliang, 覺得 juéde).
A word is written in one piece (xièxiè, yóuyǒng, jìnlái), a name or a language with a capital
(Táiwān, Zhōngwén), and the validator fails on a word spelt two ways. 不 and 一 are written with the tone they take in the sentence (bú yào, yí ge). Zhuyin follows from
the pinyin through `toZhuyin()` in `src/lib/zhuyin.ts`, the neutral dot before its syllable (˙ㄇㄚ);
`npm run validate` fails on a word whose two readings disagree.

### Rōmaji weaning and furigana

`src/lib/display.ts` decides how a card is annotated. `effectiveDisplayMode()` turns
"romanization" and "both" into "reading" once the learner has mastered 40 of the 46 basic
hiragana (`HIRAGANA_READY`), in an edition with a `readingCourse`, unless
`settings.weanRomanization === false`. Client code reads it through `useDisplayMode()`.
Furigana is gated on `usesFurigana(language)` (`kanjiCourse !== null`); `cardSegments()`
works it out from the reading (`furigana()` in `src/lib/japanese.ts`) for old cards without
`segments`. The settings live in the "Réglages" tab of `/progress`.

In an edition with a reading course, typed answers (no options, not reorder) go through
`matchesTypedAnswer()` in `src/lib/kana.ts`: width and punctuation are folded, and a kana-only
answer also accepts rōmaji.

### State & Persistence

No external state library. All client state flows through React hooks + localStorage. The `src/lib/storage.ts` module defines a `KEYS` object mapping all storage keys (cards, progress, settings, gamification, favorites, study_time, mistakes). Authenticated users get server sync for the keys declared in `src/lib/merge.ts`.

`storageGet()` returns the fallback for a value of another shape than it; `withDefaults()` fills the missing fields of a record. Study days (streak, study time) are the learner's **local** days: `localDayKey()`, and `shiftedDayKey()` to step from one to another, never `toISOString()` nor a 24-hour subtraction.

**Sync rules**. `src/lib/merge.ts` (pure) declares what is synced, in one table, `SYNCED`: the local key, its
server name, its merge rule. `src/lib/sync.ts` is the client's exchanges and their visible state;
`src/lib/saved-progress.ts` the account's rows, behind the two `/api/progress` routes.

- **A new synced key** is one line in `SYNCED`, plus a case in `tests/merge.test.ts`, whose `merge()` checks what every
  rule owes: the same result in either order, and when merged again. Fields a rule does not know must survive it.
- **A card held by both sides**: the copy with more lapses wins, then the later review. `lapses` never goes down, so the
  other copy has not heard of that failure; the later one winning sent forgotten words away for months.
- **Points add up**: both histories' events over the larger older total, not the larger total.
- **Both directions merge.** `/api/progress/save` merges what it receives into the stored rows with the same per-key rules as `syncDown()`: two signed-in devices never overwrite each other. Blank values therefore erase nothing.
- **Both editions travel together**: every pull covers `/taiwan` and `/japon`, whichever is being viewed. Only the keys written since the last save go up (3 s debounce, 20 s at most), or on the way out of the page. Saves are gzipped (the server caps the inflated size), except a last save under 60 KB, sent as it is because the page may not outlive the compression.
- **When**: pulled at login, on every page load while signed in, and when a tab comes back after 5 minutes. `/api/progress/load` answers 304 on an unchanged ETag. A pull that changes something fires a `storage` event; read stored state shown as it stands through `useStoredState()` (`use-client-state.ts`) to follow it and the other tabs.
- **One account per exchange**: requests carry `X-Account`, the owner of this browser's data, and the server refuses them
  under another session. `sync-owner` is written once the first pull has succeeded: until then the data is anonymous, and a
  past reset of the account does not erase it.
- **Reset** goes through `resetEdition()`, the account first and nothing at all if it refuses: a per-edition marker (`<prefix>-reset-at`, `reset_at` on the server) tells the server, then the other devices, to drop what predates it. A save from before the marker gets a 409, which triggers a pull.
- **Accounts sharing a browser**: `sync-owner` names the account the local data belongs to. It outlives the logout; signing in as someone else sets the previous account's keys aside under `account-<id>/…` instead of merging them. A key added to `KEYS` follows by itself.

Mock test drafts (`KEYS.testDraft`, one per test id) are written every second, straight to localStorage: never synced.

### Spaced Repetition (FSRS)

Implemented in `src/lib/fsrs.ts` using ts-fsrs. Creating and counting cards live in
`src/lib/cards.ts`, which does not load the scheduler: only the review session should.
Config: 90% retention target, 365-day max interval, one learning and one relearning step of ten
minutes. Four review modes: recognize, recall, listening, writing. Includes SM-2 → FSRS
migration path. `schedule(card)` gives the four outcomes of an answer, each with the card it
leaves and the wait: what a button announces is what its press stores. ts-fsrs's own fuzz is off:
of the days it would draw from, `schedule()` takes the one with the fewest cards. A card promised for
a day is due from 4 a.m. local on, so that "demain" holds whatever the hour. A card forgotten four
times (`isLeech()`) waits a week at least. `pace()` stretches every interval, by a quarter at most,
for a learner who remembers better than the curve expects, after 100 answers; each card carries its
part of that history in `tested`, so it syncs with it. These figures come from a simulation of 180
days: measure again before changing one.

`composeSession()` builds the queue for one sitting. `settings.dailyNewCards` is a quota
for the **calendar day**, not for the sitting — cards carry `introducedOn` (local day) so
three sessions in one evening still introduce one day's worth. New cards are interleaved
through the due ones instead of queued last, and due cards are shuffled: they are all owed
today, and a stable order lets position become a cue.
A sitting asks `SITTING` (60) cards already met at most, the likeliest to be still known first: after
an absence they are the ones a review saves. `getStats().rest` is what it leaves. `newCardsFor()` lets
in fewer new cards when the day is heavy (past twelve times the quota, and never for less than a sitting).

A card never graded is new, not due, whatever its `nextReview` says. The quota is counted over
the whole store, never inside one topic, and the "à réviser" counts (`countToReview()`) are what
a session would serve: cards owed, plus the new ones the quota still allows. `src/lib/schedule.ts` turns
those counts into words (the week ahead, "5 minutes de révision", "17 cartes, dont 10 nouvelles"),
so the home page, the review page and the end of a sitting never disagree.

A sitting (`revision/[topic]/`, its plan in `src/lib/review.ts`, pure but for `recordAnswer()`):
`planSitting()` shows a new word before asking it, four screens later.

- **The question follows the card's stability** (`modeFor()`, nothing stored): recognise under a day,
  listen under 5, say under 30, then say and trace in turn. Known each time, a word climbs one rung
  per review; forgotten, it falls about one. The sound is only given when the word is to be traced.
- **Order** (`bringBack()`, `keepApart()`): a card owed again within twenty minutes comes back at the
  end of the same sitting, one rung easier if missed, three askings at most; near the end, words
  already found are asked again in front of it, so that three screens go by. Two words easily
  confused never follow each other while another can go between.
- **Often forgotten** (`isLeech()`) and still under 5 days, a word is shown again before its question,
  with the learner's other cards that share its characters, and a sentence (`waysInto()`).
- **Wrong answers** (`distractorsFor()`) are drawn among the six cards nearest in characters or in
  sound, tones aside; never one that shares the word, the sound or a sense.
- **Grades** (`gradesFor()`): a right choice among four is never "Facile", and "Difficile" is the one
  proposed after a hesitation or right after the word was shown.

Every answer is stored as it is given, so leaving halfway loses nothing.

### Mistakes and passed units

`src/lib/mistakes.ts` decides when an exercise comes back. A question missed in a unit is asked
again the next day, then 3 and 7 days after each right answer (`WAITS`), and is known after the
third; a right answer before its day counts for nothing, a new miss starts again. A passed unit is asked again
(two questions) after 7 days, then after as long again each time: 14, 28, 56… Both are served by
one sitting, `/progress#refaire` (`Redo.tsx`), eight questions at most, mistakes first;
`countToRedo()` says how many it holds now.

Everything lives in `KEYS.mistakes`, one map text → number merged by the higher of each entry: an
entry may only grow, and anything that is not an answer goes under the prefix `settled:`, which
older versions skip. The words behind the mistakes of a unit or a theme (`missedWords()`) are
offered as cards on the marked copy; a card that exists is never touched. Done again, exercises
start with what was missed, in another order (`askAgain()`).

### Games and ear drills

What is played over and over leans on what the learner knows least, always with a share of chance.
The three games take their words from `practiceOrder()` (`src/lib/game-data.ts`): about one in two is
a card being forgotten or an answer missed in the exercises. The tone and accent sittings go through
`drawDrill()` (`src/lib/drills.ts`): seven of the ten are the least well answered, three come from the
rest, so that what is acquired is still heard. Their tries are stored on the device only, never synced:
`KEYS.toneDrillProgress` by pair of tones, `KEYS.accentDrillProgress` by word.

### Audio (3-tier fallback)

Handled by `src/lib/tts.ts`. Clips play through **one long-lived Web Audio context**, resumed
on the release of every tap (and inside every `speak()` call), dropped when its clock stands still
(iOS, after a lock): a fresh `<audio>` per clip woke the
output device each time and clipped the first syllable, and iOS refuses `<audio>.play()` once a
fetch has outlived the tap. Each `speak()` takes a request number; a clip that arrives after a
newer request is dropped instead of cutting it off. Fetched clips are cached (LRU, 200). An
`<audio>` element remains the fallback where Web Audio cannot decode or play.
On Safari the audio session is "ambient": the voices play over the music of another app, and the silent switch mutes
them. `settings.mixWithMusic === false` makes it "playback": heard whatever the switch says, music stopped.

Bandwidth and latency: `next.config.ts` serves `/audio/*.mp3` with a 30-day `Cache-Control`
(a clip's name is the hash of its text, so a URL never changes meaning) and the manifest with
one hour; `/api/tts` answers are kept 30 days. Every `AudioButton` calls `warmSpeech()`, which
fetches the manifest and the browser's list of voices once per page load, when the browser is
idle. `stopSpeech()` silences whatever is playing (leaving a text that is being read aloud). Flows that move from item to
item call `prefetchSpeech()` for what is about to be heard — the kana and kanji quizzes (this
question and the next), the kana discover step (this sign and the next), the review session
(this card and the next), the daily session's words. Prefetch is skipped with Save-Data or on
2G-class connections, and is capped at six texts per call.

1. Pre-generated MP3 from `public/audio/` (manifest.json lookup). `scripts/generate-audio.mjs`
   collects every text a button can say: vocabulary, sentences, dialogues, exercises, kana and
   kanji examples, tones, accents, anecdotes. A new kind of button needs its texts added there.
2. Edge TTS API route (`/api/tts`, the edition's voice from `LANGUAGES[…].tts` — zh-TW-HsiaoChenNeural or ja-JP-NanamiNeural — server-side cache of 500 entries).
   After a failure it answers 503 at once for ten minutes, so the browser's voice takes over without a wait
3. Web Speech API browser fallback

### Auth

Username-only login, **no password and no proof of possession**. This is a deliberate product
choice for a personal learning app, and it has a consequence that must not be glossed over.

**Threat model — read this before treating the session layer as a security boundary.**

Anyone who knows a username can sign in as that account: `POST /api/auth/login` issues a valid
session for whatever name it is given. Signing the cookie (below) removed *cookie forgery*, not
account takeover — an attacker no longer needs to craft `Cookie: taiwan-user=3`, they simply ask the
login endpoint for a session. Treat synced progress as public-ish data: **never store anything
sensitive in a user's synced keys**, and never list the usernames: the directory `/api/users` used to
expose was the other half of that takeover, and it is gone on purpose with the leaderboard it fed.

Closing this properly requires a per-account secret (a generated code or a password), which
contradicts the no-password design. That trade-off is open, not solved.

**What the session layer does protect.** `src/lib/auth.ts` HMACs the user id with `SESSION_SECRET`,
and `getSessionUserId()` is the only way API routes read it. An unsigned or tampered cookie yields
`null`, so a cookie cannot be minted without the secret, and pre-existing unsigned sessions are
invalidated rather than trusted.

**`SESSION_SECRET` is required in production.** Without it the app throws on the first login instead
of silently signing with a per-process random key. Generate one with `openssl rand -hex 32`. It must
live in the **process environment** (pm2 ecosystem file, systemd unit) — a `.env` dropped into the
deployed directory is wiped by the next `rsync --delete`. Changing the value logs everyone out.

**`APP_ORIGIN` should be set too** (e.g. `https://juliankerignard.fr`). The Origin check on login and
save compares against it and ignores request headers entirely. Without it the check falls back to
`x-forwarded-host` then `host` — which still works behind a proxy that rewrites `Host`, but is looser.

Also enforced: `sameSite: "strict"` plus the Origin check above (login-CSRF), `/api/progress/save`
caps each key at 2 MB (once merged; the other keys are saved all the same) and the body at 4 MB measured in **bytes**, and
`db.pragma("foreign_keys = ON")` — off by default in SQLite, which made the `user_data` foreign key
decorative.

Login looks an account up **before** validating the character set, so an account created under the
older, laxer rules (a space, an apostrophe) can still sign in; the stricter rules apply to new names.
A name nobody has gets a 404 with `unknown`, and an account only with `create: true`, once the
learner has confirmed: a typo used to open a second, empty account.

`better-sqlite3` only loads under the Node version it was compiled for: `deploy.yml` fetches the build of
the server's own, then asks the login route for an answer and fails when there is none.

API routes: `/api/auth/{login,logout,me}`, `/api/progress/{load,save}`.
SQLite stores users and their synced data in `src/lib/db.ts`.

### Gamification

`src/lib/gamification.ts`: XP per review grade (0–15 pts), hard mode bonus (+5), streak multipliers (up to 2x), leveling (100×N XP per level, max 60), 14 achievements.

### Navigation and page frame

`src/lib/sections.ts` lists the six families (Accueil, Apprendre, Réviser, S'exercer, Dictionnaire,
Progression) and their sections, per edition. `TopBar` (wide screens), `TabBar` (phones) and
`Contents` (footer) in `SiteNav.tsx`, and the tabs of `PageHead`, all read it: a new section is
added there and nowhere else.

A `SittingHead` on the page (a review, a quiz, a mock test, a game) hides the navigation and the
footer, in CSS (`:root:has(.sitting-head)`): no route is listed anywhere, and an empty review or
the cover of a test keeps its navigation.

The home page is prerendered as a first visit. An inline script in the root layout sets
`data-returning` on `<html>` when the edition has stored data, and `.until-ready` keeps the first
visitor's texts invisible until the learner's own state has been read, and the footer with them.
A text only a first visitor needs, which would push the page down when it appears (a locked unit),
is prerendered with `.first-visit`, which a returning learner's page leaves no room for.

`src/app/[lang]/today.ts` (pure) decides what the home page proposes, `steps.ts` words each step
and `home-store.ts` reads the store. `planToday()` lists the day's steps in one fixed order
(review, kana session, words of the unit just passed, kanji, past questions, unit, a text to read "en
plus") and the first one left makes the headline, with the page's only primary button. Four steps
at most; kanji and past questions (`countToRedo()`) only from five to ask. With 60 cards late by more than a day
(`SITTING`), or after a week away, everything new is moved to "ensuite", never locked; once 60
cards are answered the day is done, whatever is left of the pile. Words are never added to the
cards on their own: `wordlessUnits()` finds the passed units without any, and the home page (three
days) then the review page lead to the button of the unit. What is done today stays
in the list, circled. `PathProgress.completedOn` (local day per unit) is how it knows that a unit
was finished today.

### Types

In `src/types/`:
- `index.ts`: Core domain types (VocabularyItem, Lesson, FSRSCardState, SM2Card, ReviewMode, UserProgress, UserSettings, GamificationData)
- `course.ts`: Course-specific types (CourseUnit, Chapter, Exercise, ContentBlock, DialogueLine, PathProgress)
- `test.ts`: Mock tests (MockTest, TestSection, TestResult)
- `kana.ts` / `kanji.ts`: the reading and kanji courses' contracts (see above)

## Git

- **Ne JAMAIS inclure de référence à Claude ou Anthropic dans les commits** (pas de `Co-Authored-By`, pas de mention Claude/Anthropic dans les messages de commit).
- Commits en français avec des messages conventionnels (`feat:`, `fix:`, `refactor:`, etc.).

## Conventions

- Path alias: `@/*` maps to `./src/*`
- Styling: Tailwind CSS 4 via `@tailwindcss/postcss`. Tokens and the few shared classes live in
  `globals.css`; `DESIGN.md` says when to use which. Two colours come from the edition
  (`spot`, `rule`…, set by `[data-lang]`, or by `[data-edition]` for a link to the other one):
  never write a Tailwind palette colour (`stone-500`, `rose-600`).
- Fonts: `--font-cjk` resolves to Iansui, and to Klee One under `[data-lang="ja"]`, which
  `src/app/[lang]/layout.tsx` stamps: shared characters are drawn differently in the two countries.
  Both are cut by `scripts/generate-fonts.mjs` to the characters of their edition, in files of 32
  that follow the pages (signs of the interface, titles, units' signs, common characters, the
  rest): a first screen loads one to five of them, a unit some fifteen. A character outside the data and the registry
  goes in the script's `PAGES`. French, pinyin and rōmaji are set in Archivo, a 56 KB subset
  (`src/fonts/archivo.woff2`, regenerated as `src/app/layout.tsx` explains).
  Next preloads on every page any font whose built name ends in `.p.woff2`, which a slice's hash
  can do by chance. After `generate-fonts` and a build, `ls .next/static/media | grep '\.p\.woff2'`
  must be empty; otherwise change `SLICE` by one.
- Links in navigation and long lists are `IntentLink` (`src/components/IntentLink.tsx`), which
  prefetches when the reader reaches for it: every page is static, so `next/link` would download
  each visible destination whole. Keep `next/link` for a page's one obvious next step.
- Items of a long list take `SKIP_OFFSCREEN` (`src/lib/offscreen.ts`) and an `--offscreen-size`
  near their real height: off screen, neither their layout nor their font slices are paid for.
  Call `layOutEverything()` before a programmatic scroll through such a list.
- A JSX text that holds an entity (`&nbsp;`) loses the space it opens or closes with beside an
  expression: `{n} unités&nbsp;:` renders "52unités". Write that space `{" "}`.
- `lang` on a fragment of target-language text comes from `useContentLang()`
  (`src/components/ContentLanguage.tsx`), never from a literal: `currentLanguage()` reads
  `window.location` and resolves to the default edition during SSR.
- Browser-only initial state (localStorage, feature checks, random draws) goes through
  `useClientState()` from `src/lib/use-client-state.ts`, never a `setState` in a mount
  effect: the prerender gets the fallback, the browser value is read once hydration is
  over. The React Compiler lint rules are blocking (`error`), so the old pattern fails lint.
- Utility: `cn()` from `src/lib/cn.ts` (clsx + tailwind-merge) for conditional class merging.
- Content language: UI in French; learning content in the edition's language with its two
  annotations (pinyin/zhuyin, or rōmaji/kana) plus French and English.
