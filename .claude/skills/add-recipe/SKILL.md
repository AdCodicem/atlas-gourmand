---
name: add-recipe
description: Add a recipe to Atlas Gourmand's journal — a full journal recipe (card, page, story, stamp, map pin, cooking mode, French and English), a declination of an existing one, a preparation, or a page for an existing card — from a dish name, the user's raw recipe or a guided brief, with a readable draft validated before any code. Use when the user wants a new recipe, a variation (« une déclinaison »), a base preparation, or to give an existing card its page — and whenever they ask a change of a recipe that has a mother or declinations, since what they ask of one member is checked for the whole family.
user-invocable: true
---

# Add a recipe

The journal's recipes are researched, cooked and reported: every line and every fact of the story sourced, never a first person (ADR 0014). Talk with the user in French.
Code, ids and keys in English; words in `content/fr` (the reference) and `content/en` (complete,
same keys). Before anything, read CLAUDE.md (« Ingredient model », « Choices and diets »,
« Declinations », « Internationalization », « Content & brand rules »), then:

- [references/data-model.md](references/data-model.md) — every file and field a recipe touches, the
  invariants, the tests, the traps;
- [references/voice.md](references/voice.md) — the journal's voice in both languages;
- [references/research.md](references/research.md) — how a dish's traditional version is
  researched, from local sources first, and what the sources' disagreements become;
- [references/record.md](references/record.md) — the research record's template
  (`docs/recipes/<id>.md`);
- [references/draft.md](references/draft.md) — the draft's template;
- the templates in code: `phoBo` and `phoGa` in `packages/site/src/content/recipePages.ts`, their
  words in `fr/recipePages.ts` and `en/recipePages.ts` beside it, the `pho-bo` card in `data.ts`
  and `<lang>/recipes.ts`.

## 1. What are we making?

Ask with `AskUserQuestion` whatever the request doesn't say:

- **The kind**: a journal recipe (a mother, with its page), a **declination** of a recipe that has a
  page (it changes the dish's name — Phở gà —, otherwise it's an alternative), a **preparation**
  (a base another recipe calls for as an ingredient: its card, its batch, optionally its page), or
  **a page for an existing card** (`mrouzia-tagine`, `bun-cha`, `mole-poblano`… have a card and no
  page: same work, the card already written — re-check its facets).
- **The way in**:
  - _a dish name_ → research its traditional version (below), propose it;
  - _the user's raw recipe_ (pasted, a photo of a notebook page, a link) → it stays the base:
    structure it without inventing anything, list what's missing (servings, a quantity, a time) and
    ask; then research the traditional version and **compare** — the gaps go to the draft for the
    user to decide (an alternative, a correction, or nothing). Don't "improve" it silently;
  - _a guided brief_ → ask, a round of up to four questions at a time: the place (country, city,
    the street or market if they have one), the version (a family's, a street stall's, a region's),
    servings, the lines they insist on, the alternatives and diets to plan for, the season;
  - _a declination_ → which mother, what changes (the protein, the broth, the form), how far. It
    starts from the family's consignes: read its mother's record first (« Consignes and the
    family »).
- **Published on the site?** A recipe with a page joins the real site (`apps/site`) only when
  `apps/site/app/published.ts` lists its id: ask whether it does now, or stays in the mockup until
  later. A declination is published only with its mother (a mother already published, or both
  together); a preparation, a card without a page, never.
- The story **reports facts**, impersonally (voice.md, ADR 0014): history and origin, recognition,
  how the dish is eaten, what it is today — researched with the recipe (§ 2), never invented, never
  told as « je ». Don't ask for memories: a personal anecdote has no place on the page.

## 2. Research — the traditional version

Every recipe is researched, whatever the way in: a dish name sets its version from it, a raw
recipe or a brief is compared to it, a declination researches what it changes. Follow
[references/research.md](references/research.md):

- **Traditional = the local consensus**: the version most commonly cooked today where the dish
  comes from, as the country's sources agree on it. History explains, it doesn't decide. That
  version is the reference, kept whole in the record.
- **Local sources first**, in the dish's language and script: at least three serious ones, plus one
  or two recognized French or English references to cross-check. Fewer than three local ones →
  go on, complete with serious foreign sources, and say so (« 2 sources locales seulement »).
  WebSearch `standard` first, `extended` only for a local-language or niche search that comes back
  thin.
- **A matrix**: the sources × the core of the dish (ingredients and their ratios, key steps, times
  and temperatures, the serving); then check the consensus is cookable.
- **Disagreements, in the current model only**: the local majority is the line; a serious minority
  an alternative (`choice` « Ou », or `fallback` « À défaut » for what France can't find); a version
  that changes the dish's name a proposed declination; a tie or a doubt goes to the user. No new concept,
  no code change.
- **The user settles what is uncertain or ambiguous** — a tie between sources, a lone source on a
  point, a source at odds with itself, the region when sources come from several, a quantity
  converted from a vague measure: ask with `AskUserQuestion` before writing the draft, up to four
  points a round, each option a reading the sources support (named in its description, L1, F2…),
  your pick first with « (Recommandé) ». Never settle one silently. What they decide goes into the
  draft as decided, and into the record with the reason.
- **The page's default is that version adapted to a French palate, without straying from it**: the
  fewest adaptations needed (tripe left out, a heat brought down), never what makes the dish. Each
  stays one click away — an ingredient left out as an optional line that starts removed, a heat
  brought down with the original as a `taste` alternative (« Plus relevé », « Comme à <lieu> »).
  The user validates them one by one; in doubt, ask rather than adapt. The structured data follow
  the page's default, so they describe the adapted version: expected.
- The same sources give the place — a real place tied to the dish (a market, a street, a town known
  for it), otherwise its region; coordinates to 4 decimals — and the dish's own name and script
  with its scholarly romanization.
- **The story's facts** (research.md « The story's facts »): its history and origin, its
  recognition (UNESCO, a national inventory, a protected designation…), how it is usually eaten,
  what it is today, any other notable fact — each from at least three serious sources where
  possible, local ones first; what stays uncertain is left out or written as such (« selon un
  récit répandu »). They go to the record's « Faits du récit », never on the page.
- **The postcard**: search a real historical image of the place first — a postcard, otherwise a
  photograph — public domain or CC0 only (/generate-images « Postcards: a historical image
  first »); generate one only when nothing fits.

## 3. The draft — validated before any code

Write it from [references/draft.md](references/draft.md) into `.image-work/drafts/<id>.md` (a
working file, git-ignored; the user can open it in the file pane) and show it in full in the
conversation. It holds the
version and its sources (the research's summary: how many local and foreign sources, the matrix in
short, where each alternative comes from), the palate adaptations with what the original does, the card (facets included), the lines as the page will show them (with
their `prep`, `note`, alternatives and optionals), the steps with their marks, the timers, the
utensils and gestures, the story (its facts, each with its sources), the lead, the tip, the stamp (shape, ink), the new pantry
foodstuffs (aisle, zone, diets broken), for a member of a family what becomes of the family's
consignes (« Consignes and the family »), and two lists the user ticks:

- **the sheets worth making** (notable only: specific to the cuisine, hard to find, a gesture the
  recipe teaches, a utensil you can't guess — the onion and the water get none), handed to
  /add-sheet;
- **the declinations it could have** (to make later with this skill), and the family it may belong
  to if the dish already declines one in the journal;
- if one fits, **a label** it opens or brings closer (handed to /add-label).

Before the go-ahead, the user validates the palate adaptations one by one (`AskUserQuestion`,
research.md « The French palate »): one they refuse leaves the original as the default. Then ask
for the go-ahead with `AskUserQuestion` (« Valider », « Corriger » through Other). Iterate on the
draft until it is validated; nothing is written in the repo before that. Keep the research's notes
(sources, matrix, decisions) in `.image-work/drafts/<id>.research.md` meanwhile: the record is
written from them.

## 4. Write it

1. **Branch**: `feat/recipe-<id>` from `main` (ask if the working tree is dirty with unrelated work).
   Nothing is committed — the user reviews the diff.
2. **The research record** `docs/recipes/<id>.md`, from [references/record.md](references/record.md):
   the reference version, the sources, the matrix, what was decided and why — with the user's
   decisions on the draft —, the alternatives and declinations it gave, the palate adaptations, the
   user's recipe's gaps, the story's facts with their sources (« Faits du récit »), and the user's
   consignes (« Consignes »: in a mother's record, the family's). **In French** (CLAUDE.md « Language » makes the exception), quotes in their
   language with a translation. Never shown on the site.
3. In the order of data-model.md: pantry (+ `BREAKERS`) → origins and the map → the card → the page
   → the preparation → the encyclopedia mentions. French first, then the English (a translation in
   the journal's voice, not a calque — voice.md), each file formatted like its neighbors.
4. Alternatives and optionals (CLAUDE.md « Choices and diets »): each alternative says why
   (`sense`, its `label` for a diet or a taste, its `comment`), its `rewrites` turn the step's marks
   into its own words in each language; an optional's clause is a « {{ref|…}} »; the steps that
   can't go without a line list it in `needs`. The research's alternatives come as the validated
   draft says (`choice`, `fallback`), the default the local consensus with the validated adaptations
   (an ingredient left out: `optional` + `defaultIncluded: false`; a heat brought down: the original
   as a `taste` alternative). Plan the diets the user cares about: a `diet`
   alternative for each line that breaks a common profile when a faithful substitute exists.
5. A declination is written as what it changes (`ListPatch`), its words cover only what it brings,
   `changes` lists by hand what changes; the mother's family line and vignettes follow by themselves.
   The family's consignes are applied as the validated draft says, and their fate recorded in the
   mother's record (« Consignes and the family »).
6. The cooking data is structured (`cook`: timer, uses, cuts) — never read out of the text. The
   cuts the recipe asks for are `cuts` + `prepCuts` when a technique sheet defines them.
7. The steps in the infinitive, **one action a line** (ADR 0015, voice.md): a sentence for one
   gesture, an array of lines for several — five at most, about 100 characters each —, the cue in
   its sentence as `((jusqu'à …))`, an option a line of its own (« Ou … »). A step longer than that
   is cut in two: two ids, the timer and the uses on the right one, in both languages — and in a
   mother, every declination whose `ListPatch` names the old id is patched again (`patchList`
   ignores an unknown target without a word).
8. Fix the « first page outside the phở family » traps (data-model.md § 9) the first time they apply.
9. If the user said it's published: its id at the head of `PUBLISHED` (`apps/site/app/published.ts`,
   newest first — data-model.md § 7). Its pictures follow by themselves.

## 5. Verify

- `pnpm typecheck`, `pnpm lint`, `pnpm test` — the content snapshot fails by design: read its diff
  (only the new entries), then update it
  (`pnpm --filter @atlas-gourmand/site exec vitest run -u`).
- `pnpm test:stories` (headless; the pseudo-locale catches a word left out of the content).
- Published: `pnpm build` then `pnpm test:build` (its page and its cooking mode in both
  languages, their heads, its pictures, nothing of it in the bundle); `pnpm test:site` drives
  them in Chromium.
- In Storybook (`preview_start` with `storybook`), « Site/Mockup »: the card in the search (its
  facets, its count), the page in French and in English (the toolbar's Locale), the portions at 2
  and 8 (rounding reads well: « 1 gros œuf », no « 0,33 botte »), each alternative taken (the steps
  follow), a diet profile (« Tes préférences ») that adapts it, the basket fed from it, the
  cooking mode to the end (timers, cuts, the stamp), the map pin. Share screenshots.
- Re-read the page as a cook: could someone make this dish from it? Each step one action a line,
  five lines at most, about 100 characters each, in both languages; no « tu » nor “you” in what the
  recipe says (ADR 0015).
- A member of a family: every consigne checked for every member, its fate in the mother's record;
  each member's `changes` still true.

## 6. Hand over

Report what was written (files, the research record, the new foodstuffs and places) and what
wasn't verified — the record's sources count first when fewer than three were local —, and the
consignes applied without asking to other members of the family, each with the member and why it
was evident. Then
offer, with `AskUserQuestion` (multi-select), the follow-ups the draft ticked: the sheets
(/add-sheet, one by one), the images (/generate-images: the dish's sketch, the postcard — a historical
image first —, the plates
and sketches of the new sheets), the declinations, the label (/add-label).

## Consignes and the family

A **consigne** is anything the user asks of a recipe: a point they settle, an adaptation they
validate or refuse, a correction after reading the draft or the page, a preference (« pas de
glutamate », « les abats retirés au départ », « le hachis grossier et aéré »). A family is a mother
and her declinations: what the user asks of one member may hold for the others, whichever member it
was given on — check it every time, without being asked, and never make the user say it twice.

- **When.** A declination is created, alone or with its mother: its draft starts from the family's
  consignes (draft.md « Consignes de la famille »). A consigne is given on a mother that has
  declinations: each declination is checked. A consigne is given on a declination: the mother and
  every sister are checked. Also when the change comes outside this skill's flow — a correction asked
  in passing on a recipe of a family follows these rules.
- **Recorded once, in the mother's record** (record.md « Consignes »): each consigne, the member and
  the date it was given on, its scope — `famille` (it holds for every member that has what it
  touches) or `cette recette` — and its fate in each member: `héritée` (the member has it unchanged,
  by the code or restated), `adaptée` (applied in the member's own form — and how), `écartée` (and
  why: its own sources, what makes it), `sans objet` (the member has nothing it touches),
  `à trancher` (asked, no answer yet). A declination's record keeps only its own-scope consignes,
  and points to its mother's for the family's. That list is what a declination written in another
  session starts from: read it before the research.
- **Applied when it is evident, asked when it isn't.** Evident: the member has what the consigne
  touches, the same and for the same reason — the same line, group or step inherited unchanged, or
  its own line playing the same role (each laab's offal line, left out at first) — and nothing in its
  own sources argues against it. Apply it without asking, record it, and say so in the hand-over.
  Not evident — the member replaces or patches what the consigne touches, its own sources disagree
  (a declination doesn't reopen its mother's version, nor the mother a declination's), the consigne
  would change what makes the member (its name, its protein, its form), or it needs rewording to fit
  → ask with `AskUserQuestion`, up to four points a round, each option a reading, yours first with
  « (Recommandé) ».
- **What the code carries is checked too.** A declination inherits whatever it doesn't patch: a
  change to the mother's structure or words flows into every member that doesn't patch it — check
  it should (a consigne of scope `cette recette` on the mother may need a declination to patch the
  old line back) —, and a step cut or renamed in the mother breaks the declinations' patches that
  name it. Re-read each member's `changes` (« Ce qui change par rapport à … ») and its family line:
  they must still be true.
