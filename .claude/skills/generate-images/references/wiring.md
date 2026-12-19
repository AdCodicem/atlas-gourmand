# Wiring an image

`finalize` writes the file at the kind's path; then the image is imported where its structure lives
(Vite import — `packages/ui` ships no image) and its words go into **both** `content/fr` and
`content/en` (the pseudo-locale mirrors the French by itself). Paths below are under
`packages/site/src/` — the content's, which both the site and the mockup draw — except a luggage
label's, under `apps/storybook/src/` (the labels stay the mockup's).

| Kind       | File                                          | Structure (import + field)                                                                             | Words (fr + en)                                                                   |
| ---------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| `dish`     | `assets/sketches/dishes/<recipe-id>.jpg`      | `content/dishSketches.ts` — `SKETCH_FILES["<id>"] = responsiveImage("sketches/dishes/<id>.jpg", w, h)` | `content/<lang>/recipes.ts` — `dishSketches["<id>"].alt`                          |
| `postcard` | `assets/photos/places/<recipe-id>.jpg`        | `content/recipePages.ts` — the page's `postcard: { image, kind }`                                      | `content/<lang>/recipePages.ts` — `postcard: { alt, caption, printed?, credit? }` |
| `plate`    | `assets/drawings/<ref>.jpg`                   | `content/encyclopedia/ingredients.ts` — `drawing: { src }`                                             | `content/<lang>/ingredientSheets.ts` — `drawing: { alt }` (no `credit`)           |
| `utensil`  | `assets/sketches/<utensil-id>.jpg`            | `content/encyclopedia/utensils.ts` — `sketch: { src }`                                                 | `content/<lang>/utensilSheets.ts` — `sketch: { alt }`                             |
| `gesture`  | `assets/sketches/gestures/<technique-id>.jpg` | `content/encyclopedia/techniques.ts` — `sketch: { src }`                                               | `content/<lang>/techniqueSheets.ts` — `sketch: { alt }`                           |
| `label`    | `assets/labels/<label-id>.png` (mockup)       | `site/labels.ts` (mockup) — the label's `picture`                                                      | none: `labelPicture()` gives it `alt=""`, its name is always written beside it    |

`width` and `height` come from `finalize`'s output, which also writes the smaller widths (`<name>-480|800|1200.<ext>`) beside the file — never delete them: a thumbnail drawn from the full file breaks its thin lines into dashes. Wire a picture through `responsiveImage(path, width, height)` (`content/responsiveImage.ts`; the mockup's `site/responsiveImage.ts` for a label), which finds those widths and builds the `srcSet`, rather than a bare import — the dish row does. Import names are camelCase of the id plus the
kind (`phoBoSketch`, `starAnisePlate`, `krokSketch`, `firstDeparturePicture`), with the other
imports at the top of the file, in the order of the entries.

## The words

- **alt** — what the picture shows, in a sentence, written by looking at the final file: for a dish's
  sketch, the kind of drawing then what it shows, never the dish's name again (« Croquis à l'encre
  rehaussé de lavis : un bol fumant, l'assiette d'herbes et les quartiers de citron vert à côté »); for a postcard, the view; for a plate or a sketch, the kind of drawing, what it
  shows, then its notes transcribed — a plate's legend, then its number (« pl. 36 », its sheet's) —,
  in French as written, in English translated, curly quotes around a quoted caption (“Panicaut
  fétide,” pl. 585). The pseudo-locale needs nothing.
- **postcard** — `caption`: handwritten, lowercase, impersonal: the place and the date of the
  picture (« le Mercado Central, vers 1930 », « le lac Hoàn Kiếm, au petit matin »); `printed`,
  for a photograph only (`kind: "photo"`): the line the site prints in its margin, the place in its
  local spelling in capitals, then the view in the reader's language (« HÀ NỘI — Le lac Hoàn
  Kiếm » / “HÀ NỘI — Hoàn Kiếm Lake”). A real card (`kind: "card"`) has none: its legend is in the
  picture, and its alt transcribes it.
- **credit** — a historical postcard or photograph: the small printed line under the card, in both
  languages — author or « auteur inconnu », date (« vers 1930 »), source, « domaine public » /
  “public domain” —, and its line in the readme's « Credits ». None for a generated picture; when
  it replaces a credited one, delete the `credit` in both languages and the file's line in the
  readme's « Credits ».

## Where each one shows

- `dish` — the recipe page, drawn on the page itself (`.recipeSketch`, its paper already the page's color, its caption from the page's `sketch.caption`); flat on its cards (`RecipeCard`: home, search, journal), its mentions (`RecipeMention`: encyclopedia, diet suggestions, a label's public page) and a preparation's `Peek`; the structured data's `image` — all through `content/dishSketches.ts` (`sketchProps()`, `dishSketch()`; the mockup's `useDishSketch()`), the recipe page and the home through their slice.
- `postcard` — the recipe page, across its foot after the stamp, 880 px at most, 480 px for an upright card (`Photo`, taped at its top corners; aged by `postcard` only for a photograph), its `credit` printed under it.
- `plate`, `utensil`, `gesture` — the sheet's head, the encyclopedia index's tiles, the search's
  sheet results and the `Peek` card.
- `label` — « Tes étiquettes » (trunk and detail), the journal's labels, the toast when one is
  earned, the label's public page — only once earned; locked and secret slots never show it.

## Checks

`pnpm typecheck`; `pnpm test` (the content tests refuse an English text missing); `pnpm lint`; then
Storybook: the recipe page or the sheet, and « Tes étiquettes » with a journal that earned the label
(the story `Site/Mockup` signed in with the demo account has some).
