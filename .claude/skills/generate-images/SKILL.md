---
name: generate-images
description: Generate Atlas Gourmand's images with Gemini — dish sketches (ink and wash), postcards of a place, botanical plates, utensil and gesture sketches, luggage labels — and wire the one the user picks into the site. Use when the user asks for an image, a dish sketch, a postcard, a plate, a sketch or a label picture, after /add-recipe, /add-sheet or /add-label offers one, or to fill every missing image at once (« les images manquantes »).
user-invocable: true
---

# Generate images

Every picture of the journal comes out of one bench: write the prompt from the series' style block,
generate 3–4 variants with Gemini, show them to the user on a contact sheet, finalize the pick into
the assets, wire it, write its words in both languages. Talk with the user in French; prompts are
written in English (Gemini follows them best), the words _inside_ an image in French.

Read [references/series.md](references/series.md) before writing a prompt (one style block per
series, what each image must and must never show) and [references/wiring.md](references/wiring.md)
before wiring (where each file goes, which structure imports it, which words it needs).

## The script

`node .claude/skills/generate-images/scripts/gemini-image.mjs <command>` — Node ≥ 20, no dependency
beyond the Playwright Chromium the stories' tests install.

- `models` — the image models the key can call (default `gemini-3-pro-image`, the most capable;
  override with `--model` or `GEMINI_IMAGE_MODEL`).
- `generate --kind K --id ID --prompt FILE [--ref FILE]… [--n 4] [--from LETTER] [--shape S]` —
  variants A, B, C… into `.image-work/<kind>/<id>/` (git-ignored), then `sheet.png`. `--from B`
  retouches variant B: it goes first as the image to edit, the prompt says what to change, the new
  variants take the next letters. `--dry-run` writes the prompt and `manual.md` without calling.
- `sheet --kind K --id ID` — redraws the contact sheet (after a manual generation).
- `finalize --kind K --id ID --pick LETTER [--shape S] [--to PATH]` — resizes, encodes and (for a
  label) keys out the ground, trims and centers it on its shape's ratio; writes into the assets and
  prints `{ path, width, height }`.

Kinds: `dish`, `postcard`, `plate`, `utensil`, `gesture`, `label` (needs `--shape round|oval|rect|tall`),
and `anchor-<kind>` for a series' anchor. Ids are the repo's English ids: the recipe id, the pantry
ref, the utensil/technique id, the label id.

**No key.** `GEMINI_API_KEY` (or `GOOGLE_API_KEY`) is read from the environment, never from a file
in the repo. Without it, `generate` writes `.image-work/<kind>/<id>/manual.md` — the prompt, the
references to attach, the ratio — and exits with code 3: hand that file to the user (they generate
in the Gemini app, save `A.png`, `B.png`… in that folder), then run `sheet` and carry on.

## Postcards: a historical image first

A recipe's postcard is a real historical image whenever one exists (ADR 0014); generating one is
the fallback. Before writing a prompt for `postcard`:

1. **Search** a real historical postcard of the place tied to the dish (`page.place`, the
   record's « Faits du récit »), otherwise a historical photograph of it — the place itself first,
   then a place the dish is tied to (its town, its market, its region). Where to look: Wikimedia
   Commons (its API: `action=query&list=search&srnamespace=6`, then `prop=imageinfo&iiprop=url|size|extmetadata`
   for each file; its categories « Old postcards of <place> », « <place> in the 1930s »), the
   Library of Congress, Europeana.
2. **License: public domain or CC0 only**, read on the file's own page — the template and its
   reasoning (author dead for 70 years or more, an anonymous work published 70 years ago or more
   under the country's law, a US work whose copyright expired…). **Excluded**: Gallica (its
   commercial reuse is paid), ANOM, any CC BY or CC BY-SA file, anything whose status is unclear.
3. **Show the candidates** to the user (`SendUserFile`, a contact sheet made with `sheet` once the
   files sit in `.image-work/postcard/<id>/` as `A.jpg`, `B.jpg`…), each with its author, date,
   source and license; ask which one (`AskUserQuestion`; « Générer à la place » through Other).
4. **Finalize** the pick as any other (`finalize --kind postcard --id <id> --pick A`): it keeps the
   picture's own ratio, resizes it to 1600 px on its long side and writes the smaller widths. Wire
   it (references/wiring.md) with `kind: "card"` for a printed postcard — shown as it is, its own
   paper and legend, no aging added — or `kind: "photo"` for a photograph, which the site ages into
   a postcard; `responsiveImage(path, width, height)` with the size `finalize` printed.
5. **Credit it** in both languages (`postcard.credit`: « Auteur inconnu, vers 1930 · Wikimedia
   Commons · domaine public » / “Unknown author, c. 1930 · Wikimedia Commons · public domain”), and
   add its line to the readme's « Credits » (file, title, author, date, link, license).
6. Nothing fits → say so, record what was searched (the research record), and generate the
   postcard as below (`kind: "photo"`, no credit).

## The anchors come first

A series is held together by its anchor: one validated image per kind, kept in
`.claude/skills/generate-images/anchors/<kind>.(jpg|png)` and passed as `--ref` to every generation
of that kind. Before the first image of a kind, if its anchor is missing:

1. Pick the most typical subject of the series (the phở bò for `dish`, Hoàn Kiếm for `postcard`,
   star anise for `plate`, the krok for `utensil`, the scallion being sliced (`slice-thin`) for `gesture`,
   « Premier départ » for `label`).
2. Generate it as `--kind anchor-<kind> --id <subject>` from the series' style block alone, no
   reference. Show the sheet; iterate with the user (`--from`) until they say this is the look.
3. `finalize --kind anchor-<kind> --id <subject> --pick X` writes `anchors/<kind>.jpg` (`.png` for
   labels). The picked variant also becomes the subject's own image: copy it into
   `.image-work/<kind>/<id>/A.<ext>` and `finalize --kind <kind> --id <id> --pick A` (the phở bò
   sketch is the dish anchor) — no second generation of the same subject. The anchor file itself is
   a style reference, never wired into the site.
4. Models drift toward a photo of the object (a notebook with its spine, a sheet on a desk, a white
   margin): when a variant shows more than the picture, retouch it with `--from` and the variant
   whose ground is right as `--ref` (« keep the drawing, the ground of the second image »).

Changing an anchor changes the series: say so, and offer to regenerate what was made from the old one.

## One image, step by step

1. **Gather the facts** the image must be true to, from the repo — never from memory: the recipe's
   page (`recipePages.ts` + `content/fr/recipePages.ts`: ingredients, how it is served, the story,
   the place), the sheet (`encyclopedia/*.ts` + its content: species, parts, names, the notes), the
   label's `brief` (`labels.ts`). An image that contradicts the recipe (a garnish it doesn't use, the
   wrong bowl) is wrong, however good it looks.
2. **Write the prompt** into `.image-work/<kind>/<id>/prompt.txt`: the series' style block, then the
   subject paragraph, then the series' « never » line. For a label, the script appends the flat
   chroma ground itself — choose `--chroma magenta` when the label's ink is `green` or `teal`.
3. **Generate** 4 variants with the anchor (`--ref .claude/skills/generate-images/anchors/<kind>.jpg`).
   Pro takes up to 3 style references and 6 object references: add an object reference only when the
   user gives one or the repo has one (an existing sketch of the same utensil, the previous version
   of the image).
4. **Look before showing**: read `sheet.png` yourself. Drop a variant that breaks the series' rules
   (text where there must be none, a misspelled legend, cold colors, a face, a frame drawn around the
   picture, a dish that looks photographed) and say why. Then send the sheet to the user (`SendUserFile`, display `render`) with one
   line per variant (A — …, B — …). Ask which one, with `AskUserQuestion` (the variants as options;
   « Retoucher » and « Régénérer » through Other).
5. **Retouch** with `--from <letter>` and a prompt that says only what changes (« the bowl is
   celadon, not white; remove the spoon »), until the user picks.
6. **Check the words in the picture** at full size (`Read` the variant): a plate's printed legend,
   a sketch's handwritten notes, accents included. A misspelled word is retouched, never shipped.
7. **Finalize** into the assets, then **wire** it (references/wiring.md): the import, the structure,
   and its words in `content/fr` and `content/en` — the alt says what the picture shows and, for a
   plate or a sketch, transcribes its notes (translated in English), since a screen reader can't
   read them. Write the alt after looking at the final image, never before.
8. **Replacing** an image: same path when the convention allows, else move it and update the import;
   delete the old file; remove its credit from the readme (« Credits ») and its `credit` from the
   content (`EncyclopediaDrawing.credit`, `postcard.credit`), since the new picture has no author to
   credit. Generated images carry no mention, on the site or in the readme; a historical image
   always does, both.
9. **Verify**: `pnpm typecheck`, `pnpm test`, and a look at the page in Storybook (`preview_start`
   with `storybook`) — the image in place, at its ratio, nothing stretched.

## Several at once

« Toutes les images manquantes », or a batch after a recipe: list what is missing first — recipe
pages without `postcard`, recipes without a dish sketch (`SKETCH_FILES`, `dishSketches.ts`), ingredient sheets
without `drawing.src`, utensils and gestures without `sketch.src`, labels without `picture`, plus the
provisional ones the user asked to replace (`assets/sketches/`, the Wikimedia postcard and plates — the photos used only by component stories stay unless the user asks) —
grouped by kind, and confirm the list with the user. Then work kind by kind, anchor first, one
contact sheet per image (never a pick made for the user). Keep a running list of what is done, so a
batch can stop and resume.

## Git

Work on the branch the calling skill opened, or `feat/images-<kind>` when called alone (from `main`,
create it). Leave everything uncommitted for the user to review. `.image-work/` stays out of git;
the anchors go in.
