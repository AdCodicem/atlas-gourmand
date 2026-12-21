# What a recipe touches

Every file and field, in the order to write them. Paths under `packages/site/src/content/` unless
noted — the content is `@atlas-gourmand/site`'s, which the site and the mockup both draw. **S** =
structure (language-neutral, English keys), **T** = text (one module per language, `fr/…` then
`en/…`, same keys, same array lengths). The phở family (`pho-bo` and its three declinations,
`recipePages.ts` + `<lang>/recipePages.ts`) is the only family with pages today: read `phoBo` and `phoGa` whole before writing — they are the templates. Every other
card (`mrouzia-tagine`, `bun-cha`, `dam-toi`…) has no page and opens the phở bò's as an example.

## 0. The research record — `docs/recipes/<id>.md`

Not content: a doc in French (CLAUDE.md « Language »'s exception), versioned with the recipe and
never read by the site or the mockup (no test reads it). One per id, declinations and preparations
included, from record.md — the reference version, the sources, the comparison matrix, the
decisions, the alternatives and declinations they gave, the palate adaptations, the user's recipe's
gaps, and the story's facts with their sources (« Faits du récit »). Written first, from the validated draft; updated when
a decision changes.

## 1. The card — `data.ts` › `recipeStructures` (S) + `<lang>/recipes.ts` › `recipes` (T)

- S: `id` (canonical English, the dish's English name, kebab-case), `gender` (`"m" | "f"`, the
  dish's French gender — « le phở », « la flamiche » —, required on every card with a page: the
  family's sentences agree with it, « du », « de la », `Grammar.article`; never guessed from the
  name), `slugs: { fr, en }` (lowercase
  ASCII, **unique per language** — nothing checks it, `routeOf` takes the first), `lang?` (BCP 47
  of the title when it isn't French: `vi`, `es`, `ko-Latn`), `countryCode`, `regionId?` (exactly
  when the text has `region`), `subdivision?` (a detailed country's — France's — department, ISO
  3166-2, `FR-59`: required there, its region follows from `DETAILED_COUNTRIES`, a test checks the
  pin lies inside; it keys the search's tree, the map's rungs and the explore pages), `ink` (visa ink), `stampShape` (`round rect oval hex triangle diamond
octagon trapezoid postage banner` — a declination keeps the family's shape, takes its own ink),
  `mother?` (declinations only, one level), `tags: [{ ink?, sign: key }]` (plain data: the key of
  its sign, from `FACET_SIGNS`, `z:<zone>`, `k:<CC>` or `SIGNS`, drawn by the screen with
  `tagSign(key)` — an unknown key throws when the card is drawn), `facets`.
- `facets` (entered by hand, never computed): `courses` (`starter main side soup salad dessert snack
breakfast drink preparation` — `courses[0]` is the SEO category), `spirit` (`traditional revisited
fusion family local express chef street festive`), `minutes: { total, active }`, `ease` 1–4,
  `cost` 1–3, `protein?` (`poultry pork beef lamb fish seafood egg cheese legumes vegetables`),
  `ingredients` (the key pantry refs — the search's « Ingrédients »), `diet?` (`vegetarian`/`vegan`),
  `pork`, `allergens` (`gluten milk egg fish shellfish nuts peanut soy sesame celery` — must agree
  with the lines by hand), `spice` 0–3, `cooking` (`raw simmered baked grilled sauteed fried steamed
boiled`), `seasons` (empty = all year), `occasions` (`weeknight comfort aperitif sharing picnic`),
  `ahead` (`better-next-day keeps freezes batch`). A value outside these lists is a new facet value:
  union in `data.ts`, `searchStructures.values` (`searchModel.ts`), words in `<lang>/search.ts`,
  a sign in `FACET_SIGNS` — ask the user first (a new icon needs their pick).
- Placement: the journal's recipes come before « Fictional recipes for the search »; **a mother
  before her declinations** (`familyOf` keeps the order); Home shows the first three non-declination
  cards — insert after them unless the user wants it on the home page.
- T: `title`, `lang?` (`null` removes the structure's for this language), `subtitle`, `country`,
  `region?`, `time` (written: « 3 h 30 », “3 hr 30 min”), `sketch` (the placeholder's few words),
  `tags` (one label per structure tag, same order). `dressRecipes` throws on a missing card or a tag
  count mismatch.

## 2. Origins and the map

- `origins.ts`: `DISH_NAMES[id] = { name, lang, romanized? }` (the dish's own name; `romanized` for
  a script that isn't Latin — scholarly romanization: pinyin with tones, Revised Romanization,
  ALA-LC for Arabic…); for a new country `STAMP_COUNTRIES[CC] = { name, lang, alt?, altLang? }`
  (its own language and script; `alt` the English name under a non-Latin script, or the co-official
  language), for a new region `STAMP_REGIONS[regionId] = { name, lang }`. Missing → silent fallback,
  so check by eye.
- `data.ts`: `countryZone[CC]` (required in practice: the search tree, the labels' zones and
  continents, Explore), `regionCoords["CC|regionId"] = { lat, lon }` (the search map's pin),
  `placeStructures` (the map pin: `{ id, lat, lon, countryCode, regionId, ink?, photo? }`, real
  coordinates of the page's place — a real place tied to the dish, or its region —, 4 decimals).
- `subdivisions.ts`: `TERROIRS["CC|regionId"]` — only when the place is an area, not a town (ADR
  0016): 8 to 16 points `[lon, lat]` around it, researched and justified in the record's « Terroir »,
  with a comment naming what it follows; a test checks the pin lies inside. Washed in the recipe's
  ink on the map and the waypoint (the site's loader frames the vignette on it: nothing to wire).
- T `<lang>/places.ts`: `countries[CC]`, `regions["CC|regionId"]` (the reader's spelling:
  « Viêt Nam », “Vietnam”, « Fès », “Fez”), `labels[placeId]` (the pin's label: the dish's title).
  Missing names throw.
- A new country without an outline in `COUNTRY_OUTLINES` (`packages/ui/src/components/explore/outlines.ts`)
  gets no sign on its `k:CC` tag: offer to trace it (`packages/ui/scripts/trace-outline.mjs`, see
  CLAUDE.md « Icons ») — only with the user's yes.
- Home's « 132 recettes · 24 pays » (`packages/site/src/locales/<lang>/home.json`, `hero.stats`) is static text:
  leave it unless the user says otherwise.

## 3. The page — `recipePages.ts` › `recipePageStructures` (S) + `<lang>/recipePages.ts` (T)

A mother (`RecipePageStructure`, written as a named constant then filed under its id — the key must
equal `id`):

- `place: { lat, lon }`, `postcard: { image, kind } | null` (`kind`: `"card"` for a real historical
  postcard, shown as it is; `"photo"` for a photograph, historical or generated, aged by the site —
  null until /generate-images finds or makes one),
  `baseServings`, `family?: { lang? }` (the family name's language, for a mother with declinations).
- `ingredients`: groups `{ id, optional?, defaultOpen?, defaultIncluded?, items }`; lines
  `{ ref, qty, unit?, optional?, defaultIncluded?, whole?, caliber?, plural?, alternatives? }` —
  `unit` only measures: `g kg ml cl dl l tbsp tsp bunch clove leaf branch stem sprig stick piece
slice packet`; a foodstuff counted by the piece has none. Alternatives `{ ref, qty?, unit?, sense?:
choice | fallback | diet | taste, diet? }` (a `diet` alternative names the `breaks` key it meets:
  `no-fish`, `vegetarian`…).
- `steps`: `{ id, needs?, cook: { timer?: { seconds }, uses, cuts? } }` — `uses` = the pantry refs
  of the lines the step uses (`group:ref` where a ref sits in two groups), `needs` = refs it can't go
  without (the step disappears when they are removed).
- `equipment`: `{ id, ref?, needs? }` (`ref` = a utensil sheet id); `techniques`: `{ id, needs? }`
  (technique sheet ids — an id without a sheet is silently dropped); `cuts?:
{ [key]: { technique, gauge: { shape, section, length?, thickness?, angle? } } }` (mm, a range as
  `[min, max]`); `prepCuts: { [lineRef]: cutKey }` (`{}` when none).

Its words (`RecipePageText`): `short` (the few words after the family line), `family?: { name }`,
`lead`, `difficulty`, `place: { label, note }`, `story: { text, place }`, `sketch: { caption,
imageNote }` (the dish's sketch: its handwritten caption, and what the placeholder says until it exists), `postcard?: { alt, caption, printed?, credit? }` (`printed` for a photograph only; `credit` for a
historical image only — author or « auteur inconnu », date, source, « domaine public » —, never for
a generated one), `cuts?: { [key]: { what } }`, `ingredients:
{ [groupId]: { title, note?, items?: { [ref]: { name?, prep?, note?, comment?, alternatives?: {
[altRef]: { name?, prep?, note?, label?, comment?, rewrites?: [{ from, to }] } } } } } }`, `steps:
{ [stepId]: { title, body, cook?: { timer?: { label }, tip? } } }` — `body` a sentence for one
action, an array of lines for several (one action a line, five at most; joined by a line break
once dressed) —, `tip`, `equipment: { [id]: {
name, fallback? } }`. A mother must have `short, lead, difficulty, story, sketch, tip`; every group a
title, every step a title and body, every utensil a name; a timer's `seconds` and `label` come in
pairs; cut keys resolve. Stray or duplicate keys throw.

Marks in a step's `body` (and a sheet's `uses`/`substitute`): « [[ref|mots]] » cites what has a page
(a `Peek`) or what may change (an alternative's `rewrites.from` must equal those words exactly, in
that language — `recipePages.test.ts`); « [[group:ref|mots]] » where a ref is in two groups;
« {{ref|mots}} » a clause — or a whole line — that only holds while the optional line is kept;
« [[oven:180]] » an oven temperature in °C; « ((jusqu'à …)) » the cue that ends an action, drawn
in italics behind an eye (ADR 0015).

A declination (`DeclinationStructure`): `{ id, mother }` plus any field replaced whole, and
`ingredients`/`steps` either whole or as `ListPatch`es — `{ replace, with } | { remove } | { add,
after?, before? } | { patch, set }` by group id, by line ref (`set: { lines: [...] }`), by step id.
Its words cover only what it brings, plus `changes: string[]` (« Ce qui change par rapport au phở
bò », by hand). Traps: a step `patch` merges shallowly (restate every `uses`); `patchList` silently
ignores an unknown target and sends an `add` without its anchor to the end; **restate `techniques`**
(the labels read the raw structure, not the inherited one); every member of a family needs a page
(`recipePage` throws for a sister without one).

## 4. Encyclopedia mentions

A recipe that calls for something with a sheet is cited back in its « Dans le carnet »: add
`{ id }` to the sheet's `recipes` (S, ordered indispensable → garnish) and its `role` in both
languages (T: `ingredientSheets.ts` `recipes: { [id]: "role" }`; `utensilSheets.ts` and
`techniqueSheets.ts` `recipes: { [id]: { role } }`). A missing role throws. Adding a recipe to a
gesture sheet changes its gestures for the labels.

## 5. Pantry — a new foodstuff

- S `data.ts` › `pantryStructures[ref]`: `aisle` (`produce bakery meat seafood deli dairy starches
canned world sauces oils spices baking breakfast drinks wine frozen` — `world` only for what is
  found nowhere but a world grocery), `zone?` (the culinary zone a world grocery files it under),
  `bought?: false` (tap water), `whole?: true`, `caliber?: true | "f"`, `density?` (g/ml, measured
  as a kitchen does), `measures?: [{ id, grams, approx?, namesFood? }]`. One foodstuff per ref — never
  a gesture in the ref or the name.
- **`BREAKERS`** (`data.ts`): add the ref to every diet list it breaks (`MEAT` + its sub-list,
  `FISH`, `SHELLFISH`, `MOLLUSCS`, and the keys `no-alliums`, `no-gluten`, `no-milk`, `no-egg`,
  `no-soy`, `no-sesame`, `no-nuts`, `no-peanut`, `no-celery`, `no-mustard`, `no-sulphites`,
  `no-alcohol`, `no-mushroom`, `no-coriander`, `no-offal`…). Forgetting it makes a diet profile
  accept the recipe.
- T `<lang>/pantry.ts`: `{ name, plural?, densityNote?, measures?: { [id]: { label: [one,
other], name?, note? } } }` — the catalog's name, singular, lowercase; `plural` only where the
  grammar's rule over-agrees (« piments oiseau »). English has `plural`/`densityNote` exactly where
  French has them.

## 6. A preparation

A pantry entry for its ref (aisle where the finished thing would be shelved) and its words; its ref
in `BREAKERS` for whatever its batch breaks; `preparationStructures` (S): `{ ref, recipe, batch: {
items: [{ ref, qty, unit? }], yield?: { qty, unit } } }` (every item a pantry ref); its words in
`<lang>/preparations.ts`: `{ the, vessel, rest?, keeps }` (« le dấm tỏi », « un bocal »,
« trois jours de repos », « un mois au frais, bocal fermé »); and **its recipe card**
(`id` = `recipe`, `courses: ["preparation"]`, `tags: [{ sign: "course:preparation" }]`).
A page for it is optional (`dam-toi` has none). A recipe then cites it as a line
(`{ ref, qty, unit, optional? }`), a « [[ref|…]] » mark in a step and the ref in `cook.uses`.

## 7. The site — `apps/site/app/published.ts`

`PUBLISHED`, newest first, lists the ids the real site prerenders: their pages at
`/fr/recettes/<slug>` and `/en/recipes/<slug>` and their cooking modes under them (`…/en-cuisine`,
`…/cook`, nothing to add for them), their slugs in every page's table, their links
from a sister's page; any other recipe has no address there, and a link to it isn't drawn. Add the
id at the head when the user says the recipe is published — only a recipe with a page in every
language, a declination only once its mother is listed; `published.test.ts` (`apps/site/app/`)
refuses anything else. The file imports nothing: the router's configuration reads it in Node.

## 8. Tests to expect

- `content.test.ts`: every English path exists; `snapshot.test.ts`: update on purpose —
  `pnpm --filter @atlas-gourmand/site exec vitest run -u` — after reading the diff (only the new
  recipe's entries should appear).
- `slices.test.ts` (`packages/site/src/slices/`): every recipe with a page builds a slice that
  survives a JSON round trip — no function, no React node in the content; it asserts the phở
  family's order exactly — a new phở declination updates that test.
- `recipePages.test.ts`: fr/en/pseudo structures alike, rewrites keyed by marks; `familyOf("pho-cuon")`
  is asserted exactly — a new phở declination updates that test.
- `journal.test.ts` (`apps/storybook/src/site/`): the demo journal's « whole-family » progress (`{ n: 3, of: 4 }`) changes with a
  new phở declination or a better-stamped family.
- `pnpm test:stories` (`static-pseudo`): a word shown that isn't in the content or the catalogs fails.
- Published: `published.test.ts` (`pnpm --filter atlas-gourmand-site test`), then `pnpm build` and
  `pnpm test:build` — the page in both languages, its title, description, alternates and JSON-LD,
  its pictures under `/assets/`, its words in its HTML and `.data` and never in the bundle; its
  cooking mode in both languages, `noindex`, without the frame.

## 9. Known traps of the first page outside the phở family

- The cooking mode's end note is phở's (`packages/site/src/locales/<lang>/cook.json` › `end.note`: « Le phở est
  servi… »): make it the dish's (interpolate the page's title, both languages) the first time.
- The whole-family label's brief and `leadsTo` hard-code the phở (the mockup's `apps/storybook/src/site/labels.ts`, `LabelsPage.tsx`):
  a new family of declinations should be considered there.
- The mockup's `searchSuggest.ts` hard-codes `lang: "vi"` for `k:VN` only: a place suggestion in another script
  needs its language.
