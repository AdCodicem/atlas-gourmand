---
name: add-label
description: Add a luggage label (« étiquette », an achievement) to Atlas Gourmand's journal — its rule computed from the journal, its words in French and English, its picture's brief, and the picture itself through /generate-images. Use when the user describes a label, asks for label ideas, or when /add-recipe suggests one a new recipe opens.
user-invocable: true
---

# Add a luggage label

« Tes étiquettes » are the labels pasted on the explorer's trunk at every port — the journal's
achievements. Talk with the user in French; the code, ids and briefs are in English, the words in
the content's `labels.ts` text modules in both languages. Read CLAUDE.md's « Journal and accounts »
first; the code is in `packages/site/src/`: `labels.ts` (the ids, `LABEL_IDS`, and the rules,
`labelStates`, over the content's facts), `content/labels.ts` (the catalog, `labelStructures`, and
`labelFacts()`), `content/{fr,en}/labels.ts` (each label's words), `slices/journal.ts` (`leadsTo`,
the public page's recipes), `journal.ts` (`History`), `screens/Journal.tsx` (the pages,
`luggageProps`), and the mockup's `apps/storybook/src/site/App.tsx` (where history is recorded).

## What a label is (load-bearing)

- **Computed, never stored.** `labelStates(journal, facts, storeKinds)` reads the stamps (`cooked`) and the
  history (`History`) and says, for each label, when it was earned and through what (`via`), or how
  far along it is (`progress`). A rule added today counts the past too. Nothing about a label is
  saved, except that it was seen.
- **Earned once, dated by the first time**: the stamp that reached the count (`firstReaching` →
  `via: { kind: "recipe", id }`), the nth sheet opened, the first list checked to the end.
- **Families** (`LABEL_FAMILIES`): `cook` (stamps: counts, countries, zones, families), `gesture`
  (the gesture families of the recipes stamped), `explore` (the encyclopedia, the map, the
  converter), `shop` (the basket, the stores). A new family needs the user's yes: it adds a key to
  `LABEL_FAMILIES`, `families.<key>` to both catalogs, and the page's filter follows.
- **Secret** labels show a « ? », their name and a `hint` until earned — for a surprise worth
  keeping (at most one secret in five).
- **The picture** is an old printed label in its **family's style** — `cook` an Art Deco travel
  poster, `gesture` an Art Nouveau lithograph, `explore` an engraved postage stamp, `shop` a grocery
  chromolithograph (`/generate-images`, `references/series.md`) —, in full color, with no word, no
  sun and no rays on it: `shape` (its cut), `ink` (a visa ink: `red`, `blue`, `green`, `purple`,
  `sepia`, `teal`, `rust`, `black`, `bordeaux`), and a one-sentence `brief` of the scene for whoever
  draws it — a motif, never a word. Vary the ink with the labels of its family; reuse no brief's
  motif.
- **The cuts vary.** The first twenty-one are all `round`, `oval`, `rect` or `tall`, and the user
  finds that too uniform: propose another cut for a new label first — a triangle, a square, a
  diamond, a shield, a hexagon, a pennant… — whichever suits its motif, and one of the four only
  when it plainly fits better. The first label of a cut adds it (« A new cut » below).
- **Sharing shares nothing of the reader**: the public page (`slugs`) shows the label, its condition
  and, for the labels a recipe earns, the recipes that lead there (`leadsTo`).

## The words (`items.<id>` in each catalog)

| Key     | French                                                                                               | English                                                          |
| ------- | ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `title` | a name with a traveler's ring, 1–3 words, sentence case (« Premier départ », « Pilon d'or »)         | the same idea, not a calque (“First departure”, “Golden pestle”) |
| `cond`  | what to do, imperative, tutoiement (« Cuisine dans cinq pays. »)                                     | imperative (“Cook in five countries.”)                           |
| `done`  | what was done, « Tu as … » (« Tu as cuisiné dans cinq pays. »)                                       | “You …”                                                          |
| `lede`  | the public page's line: « Elle se colle sur la malle de qui … »                                      | “It goes on the trunk of whoever …”                              |
| `hint`  | secret labels only: a teaser that gives nothing away (« Il faudra faire le tour de quelque chose… ») | the same                                                         |

A label speaks to the reader about what they did: it is the interface's voice, « tu » and the
informal “you”, like « Ton carnet » — not the content's infinitive (ADR 0015), which is for the
recipes and the sheets. Never a first person (ADR 0014).

Typography as everywhere: French apostrophes and « guillemets », no emoji, English curly quotes and
US spelling. Counts are written in words where a person would (« cinq pays »).

## Steps

1. **Understand the idea.** Three ways in:
   - the user describes it → restate it as a rule on what the journal keeps;
   - « propose » → read the 21+ labels, the recipes, the history kept, then offer 3–5 ideas with
     `AskUserQuestion` (multi-select), balanced across families and between easy and long, each
     with its family, its rule, and whether it needs new history;
   - from a recipe (`/add-recipe` hands it over) → a label the new recipe earns or brings closer
     (a new zone, a gesture family, a family of declinations), or none if nothing fits.
2. **Check the rule can be read.** Either from the stamps (with what `Struck` and the structures
   give: country, zone, gestures, family, facets of the recipe) or from `History`. If neither holds
   it, the label needs a **new history event**: say exactly what will be recorded, where, and when
   (« la première fois que tu ouvres le mode cuisine »), and go on — the user agreed to that in
   advance; stop and ask only if recording it means touching more than one screen's handler or
   storing anything that isn't a ref, an id, an ISO date or a number.
3. **Show the draft** and wait for a yes (`AskUserQuestion`): id (English kebab-case), family,
   secret or not, shape, ink, brief, slugs `{ fr, en }`, the rule in one sentence and its progress
   (`n` of `of`), what earns it (`via`), the five keys in both languages, whether `leadsTo` gets a
   case, any new history event.
4. **Branch**: `feat/label-<id>` from `main` (or the recipe's branch when chained). Nothing is
   committed: the user reviews the diff.
5. **Write it**:
   - **A new cut** (`triangle`, `square`, `diamond`…), when the label brings one: its name in
     `LuggageLabelShape` (`packages/ui/src/components/stamps/LuggageLabel.tsx`) and `LabelShape`
     (`packages/site/src/labels.ts`); its ratio and its outline in `LuggageLabel.module.css` — a
     `border-radius` draws a square's dashed slot, but a triangle's or a diamond's needs a drawn one
     (an SVG `polygon`, `stroke-dasharray`), and its condition must fit inside the cut, not its box
     —; its width on the trunk (`TRUNK_WIDTH`, `screens/Journal.tsx`); its size and its placeholder
     in the share image (`screens/shareImage.ts`); the ratio asked of Gemini and the one delivered
     (`SHAPES`, `/generate-images`' script); a story of it earned and locked
     (`LuggageLabel.stories.tsx`), checked in both displays and under forced colors.
   - `content/labels.ts` — the entry in `labelStructures`, in its family's block; `labels.ts` — its
     id in `LABEL_IDS` at the same place, and the rule in `labelStates`' list, through the existing
     helpers (`counted`, `flag`, `nth`, `firstReaching`, `withGesture`…) — a new helper only when
     none fits, written beside the others; what the rule needs to know of the content goes into
     `LabelFacts` and `labelFacts()`, never read by the rule itself; a case in `slices/journal.ts`'
     `leadsTo` when recipes earn it.
   - **A new history event**: the field in `History` (`journal.ts`, documented in one line), its
     empty value in `EMPTY_HISTORY` (which `reviveJournal` spreads under a stored journal, so an
     old one reads it empty — nested objects need their own spread there, like `conversions`), its merge in `mergeHistory` (the earlier date wins, lists are joined and sorted),
     `hasContent` if it is something worth keeping, the `record((h) => …)` call in `App.tsx` at the
     moment it happens (first time only: `h.x ? h : { ...h, x: isoDate() }`), and the demo
     account's journal (`demoAccount.ts`) if Lou would plausibly have done it.
   - `content/fr/labels.ts` and `content/en/labels.ts` — `<id>` with its keys, in the same order as
     `labelStructures`; the French content snapshot then changes (`snapshot.test.ts`, update it).
6. **Test** in `content/labels.test.ts`: the count of labels and of secret ones (`toHaveLength(21)` →
   the new numbers), a test that earns the label at the right event and date, and one for its
   progress; for a new history event, that `mergeHistory` keeps the earlier one.
7. **Docs**: CLAUDE.md's « Journal and accounts » counts the labels (« Twenty-one in four families,
   four secret ») and lists what `History` records — update both; same for any count in the readme
   (grep « twenty-one », « 21 »).
8. **Verify**: `pnpm typecheck`, `pnpm test`, `pnpm lint`; then `pnpm test:stories` if a screen
   changed. In Storybook (`preview_start` `storybook`), « Site/Mockup » → « Ton carnet » → « Tes
   étiquettes »: the new slot, locked with its condition and progress (or « ? » and its hint); then
   earn it (do the thing in the mockup) and see the toast. Share a screenshot.
9. **Its picture**: offer `/generate-images` for it right away (kind `label`, its shape, its brief,
   its family's anchor; `--chroma magenta` for a green or teal ink). Once finalized, the picture goes
   in the entry's `picture` (`responsiveImage("labels/<id>.webp", w, h)`; `labels.test.ts` asks
   every label for one); the screens do the rest.
