---
name: add-sheet
description: Add a sheet to Atlas Gourmand's encyclopedia — an ingredient (a pantry foodstuff seen up close), a utensil or a gesture — with its structure, its words in French and English, its preview card and its picture's brief. Use when the user asks for a sheet (« une fiche »), or when /add-recipe hands over the notable foodstuffs, utensils and gestures a new recipe calls for.
user-invocable: true
---

# Add an encyclopedia sheet

« L'encyclopédie » gathers what the recipes call for: three catalogs, one sheet per item. Talk with
the user in French; code and ids in English; words in both `content/fr` and `content/en`. Read
CLAUDE.md's « Encyclopedia » first, then [../add-recipe/references/voice.md](../add-recipe/references/voice.md)
(the journal's voice in both languages) and the closest existing sheet of the same kind, whole —
structure and both text modules — before writing a line: it is the template.

| Kind       | Structure (paths under `packages/site/src/content/`)       | Words                        | Keyed by                              |
| ---------- | ---------------------------------------------------------- | ---------------------------- | ------------------------------------- |
| Ingredient | `encyclopedia/ingredients.ts` (`IngredientSheetStructure`) | `<lang>/ingredientSheets.ts` | the pantry `ref`                      |
| Utensil    | `encyclopedia/utensils.ts` (`UtensilSheetStructure`)       | `<lang>/utensilSheets.ts`    | an English id (`sticky-rice-steamer`) |
| Gesture    | `encyclopedia/techniques.ts` (`TechniqueSheetStructure`)   | `<lang>/techniqueSheets.ts`  | an English id (`julienne`, `skim`)    |

Types: `encyclopediaData.ts` (`IngredientSheet`, `EncyclopediaName`, `EncyclopediaMention`,
`EncyclopediaOffer`, `EncyclopediaDrawing`), `encyclopedia/utensils.ts`, `encyclopedia/techniques.ts`.

## Load-bearing rules

- **Published by the next release.** Unlike a recipe, a sheet has no published list: once complete
  in both languages, it has its page on the site (`/fr/encyclopedie/…`, `/en/encyclopedia/…`) from
  the next release on — so it is checked against these rules before it is merged, never after.
  Its « Dans le carnet » names only the published recipes (`apps/site/app/published.ts`).
- **An ingredient sheet IS a pantry entry.** Its `ref` exists in `pantryStructures` (`data.ts`) —
  add the foodstuff there first if it doesn't (see /add-recipe's pantry rules). A combined entry
  can't have a sheet: split it. `category` is one of `IngredientCategory` (`herb`, `spice`,
  `condiment`, `starch`, `cheese`); anything else (a vegetable, a fruit) needs a new
  `IngredientCategory` with its label in both `<lang>/encyclopedia.ts` — ask the user first.
- **The first section follows the nature**: `plant` → `botany` (species, authority, Latin family
  as structure; `habit`, `part` as words, `familyLabel` as eyebrow); `fermented`/`animal` → `making`.
- **Everything is checked, nothing is invented** (ADR 0014). Botany, history, geography, names,
  uses, the note: from reliable sources (botanical references, encyclopedias, institutions, the
  trade's sites) — web-search and say which ones in the draft. No first person anywhere, no
  invented provenance: the card (`record`) holds the sheet's number and facts only — an
  ingredient's family, scientific and local names (drawn from the structure), a utensil's
  `materials`, a gesture's `measure` and `tool`; never a market, a date, a price paid, a state of
  wear or where a gesture was learned. The `note` (optional) is a factual remark worth a note —
  a name's meaning, a place known for it, a protected designation, a gesture's reason —,
  impersonal, with no signature; leave it out when there is nothing notable to say.
- **The sheet's number** (`record.number`) counts in its catalog: the next after the highest it
  holds — ingredients and utensils on three digits (« 038 »), gestures « G-NN » —, never reused,
  never renumbered. The card prints it, and a generated plate prints it as « Pl. N »
  (/generate-images reads it from the structure): two sheets never share one.
- **Geography is a `RangeMap`**: `areas` are loose outlines in `[lon, lat]`, 8 to 16 points, never
  across the antimeridian, by role (`origin` green, `grown`/`used` teal, then rust, purple), and a
  `frame` that holds them; each area's legend `label` is words. Never tint countries.
- **Names** (`names`): the thing in other kitchens, each in its own language and spelling (`lang`,
  BCP 47), with `where` and an optional `gloss` as words. The sheet's own name, when the reader's
  language doesn't use it, goes into `SHEET_NAMES` (`origins.ts`) — script + scholarly romanization.
- **Slugs per language** (`slugs: { fr, en }`), lowercase ASCII, the name as each language writes
  it; a recipe never links by slug, always by ref/id.
- **« Dans le carnet »** (`recipes`): the recipes that call for it, from indispensable to garnish,
  each with its `role` (one line, words); `of` (the partitive « du ngò gai », “ngò gai”) is data,
  never guessed. Three are shown, one per family.
- **Buying** (ingredients and utensils): `buy.where` says where to find it with no link (the shop,
  the aisle, what it's called there); offers come from the fictional `partners`
  (`encyclopediaData.ts`, linked to example.com) — never a real shop. Ingredients also set `units`,
  `defaultQty`, `defaultUnit` for the add-to-list form. Gestures have no buying.
- **The preview card** (`peek`) is written for it: a few words per answer, never the sheet's first
  sentence — ingredient `{ substitute?, where }`, utensil `{ fallback, where }`, gesture
  `{ tool, measure }`.
- **Running texts cite another sheet** as « [[ref|texte]] » (`uses`, `substitute`, steps) — only
  what has a sheet, never in a `lede`.
- **The picture is an image with its notes drawn in**: an old plate (ingredient: the plant, its
  animal source or the product itself — /generate-images's `plate` series says which), an annotated
  sketch (utensil; a gesture that isn't a cut), never SVG. A gesture that is a cut by measure gets a
  `gauge` (`CutGauge`: `shape`, `section`, `length`, `thickness`, `angle`, in mm) instead.
  Without an image, the striped placeholder — and the alt is still written (it says what the
  drawing will show). Offer `/generate-images` at the end.
- **Written in the infinitive** (ADR 0015, voice.md): the gesture, « Le piège », the care, the
  substitute, the previews' answers — never « tu / ton / ta », in English never “you”; one action
  a step, short.
- **Utensils** list « À défaut » (`fallback`, starting on the infinitive, never on « À défaut »
  again), `care` (before, after, store), the gesture as `steps`; **gestures** have « Le geste »
  (`steps`, in the infinitive), « Le piège » (`trap`), `tools`
  (a `ref` when the utensil has a sheet), `which` (« avec une julienne »), and a `family`
  (`cut`, `cook`, `bind`, `pound`, `keep` — a gesture of another kitchen goes with its cousins).

## Steps

1. **Scope**: which kind, which item, for which recipes. When /add-recipe hands over a list, take
   them one at a time.
2. **Research** the facts (web search), read the template sheet whole.
3. **Draft** in French, readable, and wait for a yes (`AskUserQuestion`): name and slugs, the
   lede, the first section's facts with their sources, the areas in words (« origine : Amérique
   centrale et Caraïbes ; cultivée : Asie du Sud-Est »), names, uses, taste, substitute, season,
   choose/keep, the note (a checked remark, or none) and its sources, the card's facts, where to find it and two or three offers, the
   recipes and their roles, the peek answers, and the picture's brief.
4. **Write** the structure, then the French words, then the English (a translation in the journal's
   voice, not a calque), then the pseudo-locale needs nothing. Link it: the recipes' lines already
   name the ref; a gesture or a utensil is added to the recipes' `techniques` / equipment (`ref`)
   in `recipePages.ts`; texts that should cite it get their « [[ref|…]] ».
5. **Verify**: `pnpm typecheck`, `pnpm test` (content completeness, the French snapshot —
   `pnpm --filter @atlas-gourmand/site exec vitest run -u` after reading the
   diff, only the new sheet should appear), `pnpm lint`; then `pnpm test:stories` (the
   pseudo-locale fails on any word left untranslated). In Storybook, the sheet's page, its tile in
   the index, its `Peek` from a recipe line. On the site, which publishes it: `pnpm build`, then
   `pnpm test:build` (the built pages as a crawler reads them) — and open the sheet's page in both
   languages in the build (`apps/site/build/client`).
6. **Picture**: offer `/generate-images` (kind `plate`, `utensil` or `gesture`, id = the ref or id) —
   once the structure is written: a plate prints the sheet's number.

Work on the branch the caller opened, or `feat/sheet-<id>` from `main`; never commit.
