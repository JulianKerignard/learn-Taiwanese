# DESIGN.md

How this app looks and speaks, and what to build a screen with. Read it before writing any
interface code; `src/app/globals.css` holds the tokens and classes named here.

## The idea: an exercise book

A learner of Japanese or Chinese practises in a squared exercise book: one character per
square, a dashed cross to place the strokes, a model printed once and greyed twice to be
traced, and a teacher who marks in red. The interface is that book.

- **One ink per edition.** Black text plus one colour: blue for Japanese, green for Taiwan
  Mandarin. Nothing on the page may be another colour, except the red pen and the "right"
  green below.
- **The character is the picture.** No emoji, no illustration, no decorative icon. Where
  another app puts an icon, this one puts a character in a practice square.
- **Squares hold characters.** A ruling is drawn where a character is written or is about to be,
  never as a background: behind a sentence, it crosses it out.
- **Rulings, not boxes.** Content is separated by thin rules and white space. A frame means a
  real object of the book: a practice square, an answer to pick, a field to fill in. No card
  grids, no panels, no box around a paragraph.
- **The ink is what is known.** A sign to learn is printed in the light grey-blue of a model to
  go over; it fills with black, a third per right answer in a row, and a red cross says it was
  missed. Use this (`signs/Ink`) for mastery rather than a percentage or a badge.
- **The red pen only marks.** Stamps, grades, what is wrong. Never decoration, never a button,
  never a brand accent, and never the right answer: a mistake is struck out in red, and what was
  expected stands beside it in black.

What this rules out, whatever the reason: shadows, gradients, blur, glass, pastel pills and
badges, coloured side borders, rounded corners above 4px, centred page headings, a subtitle
that repeats the title, uppercase letter-spaced micro-labels, rows of "icon + number + label"
tiles, one colour per category or level, scale or lift on hover, confetti.

## Tokens

| Token | Use |
|---|---|
| `ink`, `soft` | Text; secondary text. `soft` is the lightest text allowed on white. |
| `spot`, `spot-ink` | The edition's colour, and its darker shade for hover. |
| `rule`, `wash` | Rules and squares; the tint behind a hovered or current row, and behind example sentences. |
| `pen`, `pen-wash` | The teacher's marks, wrong answers, errors. |
| `ok`, `ok-wash` | A right answer, at the moment it is given. Nowhere else. |
| `tone-1` … `tone-4`, `tone-neutral` | The four Mandarin tones, where the tone is the subject. |

Text: `text-xs` 13px (the minimum, for figures and dates), `text-sm` 15px, `text-base` 17px,
then `lg` 20, `xl` 24, `2xl` 30, `3xl` 40, `4xl` 52. Body text is `text-base`; page titles are
`text-3xl` on a phone. Weights: 400, 600 for controls, 700–800 for headings. Corners:
`rounded-sm`, `rounded-md` (4px at most). Spacing between two sections of a page: `mt-12` to
`mt-14`; the page itself never needs a card to hold together.

Faces: **Archivo** for French, pinyin and rōmaji (headings are set at 88 % width by the base
style); **Klee One** (Japanese) and **Iansui** (Taiwan) for every word of the language, through
the class `chinese` plus the `lang` attribute from `useContentLang()`. The handwritten faces have
one weight: never put `font-bold` on them, and use size for emphasis. No italics anywhere:
pinyin and rōmaji are set upright in `soft`.

Pages are light only, and flat.

## Page anatomy

`<main>` is full width. A page returns a fragment: a `PageHead`, then its text in `.page` (70rem
column, gutters, bottom padding).

```tsx
<>
  <PageHead lang={lang} title="Ton parcours" sign="path">One useful sentence.</PageHead>
  <div className="page">…</div>
</>
```

- **Everything is aligned left**, on the same edge as the title.
- Pages that share family tabs have heads of one height, or the tabs jump from page to page: a
  title of one line, two lines of text at most at 390px, and no button. The page's action opens
  the page.
- Desktop pages use the width: a heading column beside its list
  (`md:grid-cols-[17rem_1fr]`, as in `PathContent`), or question and answer side by side. Reading
  text stays under `62ch`.
- **One primary action per screen** (`btn-primary`). Anything else is a `btn-secondary` or a
  `.link`. On a coloured sheet both turn white by themselves.
- Phones first: 360px wide without horizontal scroll, targets of 44px (`tap-target` extends a
  small one), the main action within reach of the thumb.
- `[data-lang]`, `useContentLang()`, `LANGUAGES[lang]`: nothing tests for a language by name.

### Sittings

A review, a quiz, a mock test, a game. They open with a `SittingHead` instead of a `PageHead`,
which hides the navigation and the footer while it is there, ask each question with `Question`,
and end on a `MarkedCopy`.

- One counter: the squares of the head and "4 / 17". No second gauge, no clock unless time is
  the game.
- After an answer, the right one is on screen, whatever the height of the phone, and what is
  pinned under it (`Thumb`) never covers it. Try it at 390 × 664, what Safari leaves of an iPhone.
- Everything a page has to teach is read before its button: the action of a page to read (a sign
  to discover, an anecdote, the rules of a test) comes after the text, in the page, not in a `Thumb`.
- The copy goes in this order: the grade, what to go over again **with its answers**, the way on, the
  figures. Under 70 % (`TO_REDO`), the way on is to do it again. "À reprendre" always comes with a way
  to do so: a button that starts a sitting on those very words.
- A sitting brought to its end stamps the day: `stampDay()`, once, from the handler of the last answer.
- Leaving loses nothing: an unfinished sitting of more than a few questions is found again as it was.

## Components

| Component | What it is for |
|---|---|
| `PageHead` | Title band of every page. `sign`: a `SignKey` (the section's word) or `{ text, readings }` (a unit's character). Family tabs come by themselves; pass `tabs` for a page's own, `null` for none. `above`: where the page sits. |
| `SittingHead` | Band of a sitting: "Quitter", title, count, and a line of squares written in one answer at a time. |
| `MarkedCopy` | The end of a sitting, whole: head, grade, stamp of the day, corrections (`children`), buttons, figures. |
| `Tabs` | Views of one page: `variant="head"` at the foot of a `PageHead`, `variant="page"` (underlined) inside it. Arrow keys included; panels take `id="panel-<id>"` and `role="tabpanel"`. |
| `ContentsRow` in a `.ruled` list | Any list of things to open: units, themes, texts, tests. Character, title, native title, `note`, `aside`; `tone` "done" (filled in), "open", "locked" (only traced, no padlock); `action` on the row to resume. |
| `Squares` | A word to learn, in practice squares, with furigana or zhuyin; `blank` for empty ones. |
| `Glyph` | One character in a square, as an icon. |
| `Question`, `Thumb` | Question left, answer right; `Thumb` pins the step after an answer under the thumb on a phone. |
| `Choices`, `Choice` | Answers to pick. Keys 1–9 included; states idle, picked, right, wrong, rest. |
| `signs/Pick` | One setting among a few. Round marks for one choice, square ones for several. |
| `Tally` | Progress as squares filled in, up to 60; a gauge beyond. Print the figures beside it, and leave out `label` where they are. |
| `Stamp`, `TopMark`, `ScoreMark`, `Tick`, `Cross` | The red pen: a day done, a faultless copy (はなまる, 甲上), a grade, a verdict. |
| `StampCard` | One square per day, stamped. |
| `Piles` | A quantity per day, in squares piled five to a row: the only chart. |
| `signs/*` | What the kana and kanji courses share: a sign in its ink, a wall of them, a quiz, a drill, a marked copy, the key to its ink (`InkKey`) and its count (`InkCount`). |
| `Listen` | The large speaker of a listening question; writes what it would have said when there is no sound. |
| `AudioButton`, `Speaker` | Hear it. A speaker is the only icon beside a word. |
| `RubyText`, `PinyinDisplay` | A sentence with its readings; the readings alone. |
| `Mixed` | French text holding words of the language: sets each in the right hand and `lang`. |
| `IntentLink` | Every link of a list or a navigation. |

Classes: `.page`, `.ruled` (rules between the children, above the first and below the last),
`.btn-primary`, `.btn-secondary`, `.link`, `.field`, `.tap-target`, `.sheet` / `.sheet-in` (the
squared field), `.drawn` (a stroke that draws itself, `pathLength={1}`).

Functional icons only: speaker, close, search, tick and cross, arrow where a direction is meant.
Draw them inline (24px box, 2 to 2.6px round strokes) rather than importing an icon set.

States: hover changes a colour, never a size, and never looks like the picked state (a hovered
choice changes its border, a picked one is filled). `:focus-visible` comes from the base style. An
answer's verdict is never colour alone. Loading keeps the final height; an empty state says what
is missing and links to where it comes from.

Motion: a stamp lands (`fresh`), a mark draws itself, a colour fades. Nothing moves on scroll, and
`prefers-reduced-motion` removes all of it.

## Words

- French, "tu", sentence case, typographic apostrophe (’) in new interface text.
- Say what happens: "Réviser 17 cartes", "Ajouter ces 12 mots", "Voir la réponse". A button never
  says "OK" or "Valider" when it can name its effect, and never "Commencer" twice on a screen.
- No filler. A sentence under a title earns its place by telling something the title does not: a
  count, a rule, a reason. If there is nothing to tell, there is no sentence.
- No exclamation marks, no "Bravo !", no English ("Streak" is "12 jours d'affilée", "flashcards"
  are "cartes", "Fun facts" are "Anecdotes"), no dashes as punctuation in the interface.
- One word, one meaning. "Niveau" is the JLPT's or the HSK's, nothing else: a text is "facile",
  "moyen" or "difficile". A word is "à voir", "en cours" or "acquis"; an exercise is "réussi".
- A search matches the start of words, whole words first: "eau" is not in "bureau".
- Plain names: Accueil, Parcours, Thèmes, Kana, Kanji, Accent, Tons, Réviser, Lecture, Jeux,
  Tests, Anecdotes, Dictionnaire, Progression.
- Figures: "5 / 20", "92 %", "4 min", with a non-breaking space where French wants one.
