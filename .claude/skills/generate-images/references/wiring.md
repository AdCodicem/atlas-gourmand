# Wiring an image

`finalize` writes the file at the kind's path; then the image is imported where its structure lives
(Vite import, Storybook only — `packages/ui` ships no image) and its words go into **both**
`content/fr` and `content/en` (the pseudo-locale mirrors the French by itself). Paths below are
under `apps/storybook/src/`.

| Kind       | File                                          | Structure (import + field)                                                                          | Words (fr + en)                                                                |
| ---------- | --------------------------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `dish`     | `assets/sketches/dishes/<recipe-id>.jpg`      | `site/dishSketches.ts` — `SKETCH_FILES["<id>"] = responsiveImage("sketches/dishes/<id>.jpg", w, h)` | `site/content/<lang>/recipes.ts` — `dishSketches["<id>"].alt`                  |
| `postcard` | `assets/photos/places/<recipe-id>.jpg`        | `site/recipePages.ts` — the page's `postcard: { image }`                                            | `site/content/<lang>/recipePages.ts` — `postcard: { alt, caption, printed }`   |
| `plate`    | `assets/drawings/<ref>.jpg`                   | `site/encyclopedia/ingredients.ts` — `drawing: { src }`                                             | `site/content/<lang>/ingredientSheets.ts` — `drawing: { alt }` (no `credit`)   |
| `utensil`  | `assets/sketches/<utensil-id>.jpg`            | `site/encyclopedia/utensils.ts` — `sketch: { src }`                                                 | `site/content/<lang>/utensilSheets.ts` — `sketch: { alt }`                     |
| `gesture`  | `assets/sketches/gestures/<technique-id>.jpg` | `site/encyclopedia/techniques.ts` — `sketch: { src }`                                               | `site/content/<lang>/techniqueSheets.ts` — `sketch: { alt }`                   |
| `label`    | `assets/labels/<label-id>.png`                | `site/labels.ts` — the label's `picture`                                                            | none: `labelPicture()` gives it `alt=""`, its name is always written beside it |

`width` and `height` come from `finalize`'s output, which also writes the smaller widths (`<name>-480|800|1200.<ext>`) beside the file — never delete them: a thumbnail drawn from the full file breaks its thin lines into dashes. Wire a picture through `responsiveImage(path, width, height)` (`site/responsiveImage.ts`), which finds those widths and builds the `srcSet`, rather than a bare import — the dish row does. Import names are camelCase of the id plus the
kind (`phoBoSketch`, `starAnisePlate`, `krokSketch`, `firstDeparturePicture`), with the other
imports at the top of the file, in the order of the entries.

## The words

- **alt** — what the picture shows, in a sentence, written by looking at the final file: for a dish's
  sketch, the kind of drawing then what it shows, never the dish's name again (« Croquis à l'encre
  rehaussé de lavis : un bol fumant, l'assiette d'herbes et les quartiers de citron vert à côté »); for a postcard, the view; for a plate or a sketch, the kind of drawing, what it
  shows, then its notes transcribed — in French as written, in English translated, curly quotes
  around a quoted caption (“Panicaut fétide,” pl. 585). The pseudo-locale needs nothing.
- **postcard** — `caption`: the explorer's handwriting, lowercase, first person, a few words tied to
  the story (« la brume de mon premier matin »); `printed`: the card's printed line, the place in
  its local spelling in capitals, then the view in the reader's language (« HÀ NỘI — Le lac Hoàn
  Kiếm » / “HÀ NỘI — Hoàn Kiếm Lake”).
- **credit** — none for a generated picture. When it replaces a credited one, delete the `credit`
  in both languages and the file's line in the readme's « Credits ».

## Where each one shows

- `dish` — the recipe page, drawn on the page itself (`.recipeSketch`, its paper already the page's color, its caption from the page's `sketch.caption`); flat on its cards (`RecipeCard`: home, search, journal), its mentions (`RecipeMention`: encyclopedia, diet suggestions, a label's public page) and a preparation's `Peek`; the structured data's `image` — all through `dishSketches.ts` (`useDishSketch()`, `sketchProps()`, `dishSketch()`).
- `postcard` — the recipe page, beside the story (`Photo postcard`).
- `plate`, `utensil`, `gesture` — the sheet's head, the encyclopedia index's tiles, the search's
  sheet results and the `Peek` card.
- `label` — « Tes étiquettes » (trunk and detail), the journal's labels, the toast when one is
  earned, the label's public page — only once earned; locked and secret slots never show it.

## Checks

`pnpm typecheck`; `pnpm test` (the content tests refuse an English text missing); `pnpm lint`; then
Storybook: the recipe page or the sheet, and « Tes étiquettes » with a journal that earned the label
(the story `Site/Mockup` signed in with the demo account has some).
