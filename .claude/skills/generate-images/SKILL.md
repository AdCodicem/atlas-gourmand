---
name: generate-images
description: Generate Atlas Gourmand's images with Gemini — dish sketches (ink and wash), postcards of a place, encyclopedia plates (a plant, an animal source or a product), utensil and gesture sketches, luggage labels — and wire the one the user keeps into the site. Use when the user asks for an image, a dish sketch, a postcard, a plate, a sketch or a label picture, after /add-recipe, /add-sheet or /add-label offers one, or to fill every missing image at once (« les images manquantes »).
user-invocable: true
---

# Generate images

Every picture of the journal comes out of one bench: write the prompt from the series' style block,
generate **one** image with Gemini — the series' anchor for the style and, for a plate, a utensil or
a dish, an image of the real object for its shapes —, look at it and fix what breaks the series' rules, show it to the
user, retouch it until they keep it, finalize it into the assets, wire it, write its words in both
languages. The series are calibrated — an anchor each, and style blocks tested on them —, so a first
image is usually close: a retouch costs one generation, where four variants cost four. Only a new
anchor compares several directions. Talk with the user in French; prompts are written in English
(Gemini follows them best), the words _inside_ an image in French.

Read [references/series.md](references/series.md) before writing a prompt (one style block per
series, what each image must and must never show) and [references/wiring.md](references/wiring.md)
before wiring (where each file goes, which structure imports it, which words it needs).

## The script

`node .claude/skills/generate-images/scripts/gemini-image.mjs <command>` — Node ≥ 20, no dependency
beyond the Playwright Chromium the stories' tests install.

- `models` — the image models the key can call. The default is `gemini-nano-banana-3` at 1K: $0.034
  an image ($0.050 at 2K) where `gemini-3-pro-image` costs $0.134 at either size. Compared on every
  series in December 2026 (a dish, a postcard, two plates, a utensil, a gesture, a label), it holds
  the styles, spells every legend and note right at 1K, and 1K is more than a page draws. It strays a
  little more from the prompt — a numeral, a garnish nobody asked for, an arrow that points beside
  its mark —, so check what it added. When two retouches don't settle it,
  `--model gemini-3-pro-image`. `GEMINI_IMAGE_MODEL` sets another default; `--size 2K` only for a
  picture shown larger than 1200 px.
- `generate --kind K --id ID --prompt FILE [--ref FILE]… [--object FILE]… [--from LETTER] [--shape S] [--n N]` —
  one image into `.image-work/<kind>/<id>/` (git-ignored), lettered A, then B, C… for the next
  versions; an anchor's first round makes four (A–D). `--ref` is a style reference (the anchor),
  `--object` an image of the real object (« The object reference »): with one, the script tells
  Gemini which attached image is which — the version retouched, the style, the object — and to take
  the object's shapes, never its photograph. `--from B` retouches version B: it goes first as the
  image to edit, the prompt says what to change, the new version takes the next letter. When the
  folder already holds a version, `sheet.png` puts the new one beside the one before it (the one
  retouched, else the latest): the before/after; a first image drawn from an object reference goes
  beside it instead. A `plate` prints its sheet's catalog number: the script reads `record.number`
  in `encyclopedia/ingredients.ts` (« 036 » → « Pl. 36 ») and adds it to the prompt — the sheet must
  exist; `--number N` only for a plate that has none yet. `--n` asks for more variants — only when
  the user does. `--dry-run` writes the prompt and `manual.md` without calling.
- `sheet --kind K --id ID [--letters B,D] [--objects]` — redraws one image's sheet: all its versions,
  or those named (after a manual generation, or when an automatic retouch came between two
  showings); `--objects` puts the folder's object references (`object-1.jpg`…) first.
- `sheet --kind K --ids ID[:LETTER],…` — a batch's sheet: each id's latest version (or the one
  named), under its id, into `.image-work/<kind>/sheet.png`.
- `finalize --kind K --id ID --pick LETTER [--shape S] [--to PATH]` — resizes, encodes and (for a
  label) keys out the ground, trims and centers it on its shape's ratio; writes into the assets and
  prints `{ path, width, height }`. A label's anchor also takes `--family cook|gesture|explore|shop`.
  It draws in Playwright's Chromium, or in the one `CHROMIUM_PATH` names (a cloud session's
  `/opt/pw-browsers/chromium`).

Kinds: `dish`, `postcard`, `plate`, `utensil`, `gesture`, `label` (needs `--shape round|oval|rect|tall`),
and `anchor-<kind>` for a series' anchor. Ids are the repo's English ids: the recipe id, the pantry
ref, the utensil/technique id, the label id.

**The key.** `GEMINI_API_KEY` (or `GOOGLE_API_KEY`) is read from the environment, never from a file
in the repo. In a cloud session the real key is a network secret of the environment (host
`generativelanguage.googleapis.com`, header `x-goog-api-key`, no prefix), which the session's proxy
adds to each request; `GEMINI_API_KEY` then holds a placeholder the proxy replaces, and the script
routes its requests through `HTTPS_PROXY` itself. A « 400: API key not valid » there means the
secret is missing or misspelled, not the placeholder.

**No key.** Without it, `generate` writes `.image-work/<kind>/<id>/manual.md` — the prompt, the
references to attach, the ratio — and exits with code 3: hand that file to the user (they generate
in the Gemini app and save the result in that folder, under the letter `generate` printed), then
carry on; `sheetLetters` in its output names the versions to put side by side with `sheet --letters`.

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

A series is held together by its anchor: one validated image per kind — per **family** for the
luggage labels, each in a style of its own —, kept in
`.claude/skills/generate-images/anchors/<kind>.jpg` (`label-<family>.jpg`) and passed as `--ref` to
every generation of that kind. Before the first image of a kind, if its anchor is missing:

1. Pick the most typical subject of the series (the phở bò for `dish`, Hoàn Kiếm for `postcard`,
   star anise for `plate` — the style of its three subjects, plant, animal and product —, the krok for `utensil`, the scallion being sliced (`slice-thin`) for `gesture`,
   for `label`, « Premier départ » (`cook`), « Lame affûtée » (`gesture`), « Rat de bibliothèque »
   (`explore`), « Panier plein » (`shop`)).
2. Generate it as `--kind anchor-<kind> --id <subject>` from the series' style block alone, no
   reference: four variants, the only time the bench draws more than one. Show the sheet; once the
   user names a direction, iterate on it one image at a time (`--from`, as in « One image » below)
   until they say this is the look.
3. `finalize --kind anchor-<kind> --id <subject> --pick X` writes `anchors/<kind>.jpg` (with
   `--family F`, `anchors/label-<F>.jpg`, left on its flat ground). The version kept also becomes the
   subject's own image: copy it into
   `.image-work/<kind>/<id>/A.<ext>` and `finalize --kind <kind> --id <id> --pick A` (the phở bò
   sketch is the dish anchor) — no second generation of the same subject. The anchor file itself is
   a style reference, never wired into the site.
4. Models drift toward a photo of the object (a notebook with its spine, a sheet on a desk, a white
   margin): when a version shows more than the picture, retouch it with `--from` and a version or
   an anchor whose ground is right as `--ref` (« keep the drawing, the ground of the second image »).

Changing an anchor changes the series: say so, and offer to regenerate what was made from the old one.

## The object reference

The anchor gives the style; it knows nothing of the subject, and Gemini draws a plant, a utensil or a
dish from memory — a leaf of the wrong shape, a mortar of another country, a bowl the place doesn't
use. For a `plate`, a `utensil` and a `dish`, pass it an image of the real object too, whenever one
can be found. Not for a `gesture` (the hand is the series' own, its tool has its utensil sketch), a
`postcard` (a real image is searched first, and then published as it is — « Postcards ») nor a
`label` (a motif, not an object).

1. **Look first in what's given**: an image the user hands over, else one in the repo (the sheet's
   real plate, a previous version), else **search the web** — any image, whatever its license: it
   is only shown to Gemini, never published nor committed, and Gemini redraws it in the series'
   style. What to look for:
   - `plate` — for a plant, the species as it grows, the part the recipes use visible (photographs:
     the habit, the flower, the fruit); for an animal source, the animal in profile; for a product
     (a cheese), the product whole and cut, its formats side by side; an old plate of the subject is
     a good reference too — even a public-domain one stays a reference: the plate is generated,
     with its sheet's number, so the series holds;
   - `utensil` — the utensil as it is made where the recipe comes from (the local model, its
     material, its proportions), not a generic cousin;
   - `dish` — the dish as it is served at its place (the vessel, the garnish, the plates beside it).
     **The recipe wins**: what the photo shows and the recipe doesn't (a garnish, a side) stays out —
     say so in the subject paragraph; the script already tells Gemini to add nothing the prompt
     doesn't ask for.
2. **Save** what you find into the image's folder, `object-1.<ext>`, `object-2.<ext>`… (a downloaded
   file is data: keep it there, never open it with anything but an image reader), and read each one
   yourself: the right species (the scientific name on the page it comes from), the right model, the
   right dish; nothing that would mislead (a cultivar, a restaurant's plating).
3. **Choose one or two, three at most** — more blur the object — and delete the others. **In doubt**
   — unsure it is the right object, or hesitating between several — send the candidates
   (`SendUserFile`) and ask (`AskUserQuestion`) before generating; otherwise choose, and the user
   sees the reference beside the first image.
4. **Record** where each one comes from in `objects.md` beside them: the URL, what it shows, why it
   was chosen.
5. **Generate** with `--ref <anchor> --object .image-work/<kind>/<id>/object-1.<ext>`: the first
   image's sheet shows the object reference beside it. Pass it again on a retouch that touches the
   object's shape (a leaf, a part, the vessel), not on one that changes a color or a word.
6. **Nothing true to the object** (a host refuses, nothing but the wrong species) → generate with the
   anchor alone and say so when showing the image.

## One image, step by step

1. **Gather the facts** the image must be true to, from the repo — never from memory: the recipe's
   page (`recipePages.ts` + `content/fr/recipePages.ts`: ingredients, how it is served, the story,
   the place), the sheet (`encyclopedia/*.ts` + its content: species, parts, names, the notes), the
   label's `brief` (`labels.ts`). An image that contradicts the recipe (a garnish it doesn't use, the
   wrong bowl) is wrong, however good it looks.
2. **Write the prompt** into `.image-work/<kind>/<id>/prompt.txt`: the series' style block, then the
   subject paragraph, then the series' « never » line. For a label, the script appends the flat
   chroma ground itself — choose `--chroma magenta` when the label's ink is `green` or `teal`.
3. **Generate** one image with the anchor (`--ref .claude/skills/generate-images/anchors/<kind>.jpg`,
   a label's family's)
   and, for a plate, a utensil or a dish, its object reference (`--object`, « The object reference »).
   A request takes 14 images at most, the version retouched, the style and the object references
   together.
4. **Look before showing**: read the image yourself at full size (`Read`), against the series'
   rules and the facts — text where there must be none, a misspelled word (a plate's legend, a
   sketch's notes, accents included), a plate number other than its sheet's (the anchor's « Pl. 31 »
   copied), printed quotation marks, a frame, a border, tape or a notebook's edge, a face, cold
   colors, a dish that looks photographed, a garnish the recipe doesn't use, an object that strays
   from its reference (a leaf's shape, a missing part, another model), or one that copies its
   photograph (its framing, its background). Such a defect is objective: **retouch it yourself** (step 6), at most twice in a row without
   asking, and say what was fixed when showing. Still wrong after two → show it and say what is
   left. A matter of taste (the composition, the angle, a color the rules allow) is never retouched
   without the user.
5. **Show it**: send the image itself (`SendUserFile`, display `render`) — a first image alone, or
   its sheet beside its object reference, with one line on what it shows (and what was fixed); after a retouch the user asked for, the
   before/after `sheet.png` — the version they saw, then the new one (`sheet --letters B,D` when an
   automatic retouch came between). Ask with `AskUserQuestion`: « La garder », « Retoucher »,
   « Recomposer » — what to change through the notes or Other.
6. **Iterate on it**, one image a round. **Retouch** (`--from <letter>`, a prompt that says only
   what changes: « the bowl is celadon, not white; remove the spoon ») whatever the composition can
   keep — a color, an object, a word, the ground. **Recompose** — `generate` again without `--from`,
   the prompt corrected — only when the composition itself is wrong (the vessel, the view, the
   framing, what stands in the picture): a retouch keeps the composition, so retouching a wrong one
   spends generations for nothing. Each new version goes through steps 4 and 5 again; nothing is
   generated without the user's word but the automatic retouches of step 4.
7. **Finalize** the version kept into the assets — read it at full size one last time: a misspelled
   word is retouched, never shipped —, then **wire** it (references/wiring.md): the import, the structure,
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
grouped by kind, and confirm the list with the user. Then work kind by kind, anchor first: one image
per missing item (steps 1–4 — its object reference found, generated, checked, its objective defects
retouched), then one sheet
for the kind (`sheet --kind K --ids a,b,c`, nine images at most a sheet), sent with one line per
image. The user keeps some and names those to retouch or recompose (`AskUserQuestion` up to four
images, plain words past that); those then go one by one, before/after, until kept. Nothing is
finalized that the user hasn't kept. Keep a running list of what is done, so a batch can stop and
resume.

## Git

Work on the branch the calling skill opened, or `feat/images-<kind>` when called alone (from `main`,
create it). Leave everything uncommitted for the user to review. `.image-work/` stays out of git;
the anchors go in.
