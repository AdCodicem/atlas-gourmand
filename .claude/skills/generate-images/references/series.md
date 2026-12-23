# The series

One style block per kind. A prompt is: **style block** + **subject paragraph** (the facts gathered
from the repo) + **never line**. Keep the blocks word for word: the series' unity depends on it, the
anchor doing the rest. The script appends what it knows better than a prompt: a plate's number (its
sheet's) and, with an object reference, which attached image is which — don't write them. Brand
background, from the readme: an explorer's travel journal — cream paper, sepia ink, warm light;
never cold-toned, never pure white or black, no emoji, no logo.

**Words drawn in an image** (a sketch's notes, a gesture's cue) are content: French, the infinitive
or a few words with no verb, never « tu » nor a first person (ADR 0014, ADR 0015) — copied from the
sheet, which already speaks that way (« meurtrir, pas broyer », « le dur d'abord »). A plate's
legend is its Latin name and its French name (a product's: its name and its place of origin),
nothing else.

The site does the framing itself: the recipe page draws the dish's sketch on its own paper, `Photo postcard` ages a
print (sepia, deckled margin, foxing, printed caption), the encyclopedia tapes a sketch at its
corners and lays the label under a plate. **An image is never a picture of the object pasted in** —
no frame, no border, no tape, no table under the sheet — or the site would frame a frame.

---

## `dish` — the dish's sketch (3:2, JPEG 1600)

A dish is drawn, never photographed — finer and more finished than the utensils' quick sketches (the
user kept the phở bò anchor over a quicker version). Feeds the recipe page — drawn on the page itself, its paper
brought to the page's color by `finalize` so only the ink and the wash show —, the cards' and mentions' thumbnails, a
preparation's preview, and the structured data's `image`.

> An explorer's sketch of a dish, drawn on the spot in a travel journal: confident dark-brown ink lines from a fine pen, a little loose and alive, then a light watercolor wash laid over them in the dish's true but softened colors — the wash pooling at its edges, leaving white paper in the highlights, never filling every line. Plain pale warm cream drawing paper, no grid, no rule. The image is a flat scan of a single loose sheet, cropped inside its edges: the frame shows nothing but the paper's surface, edge to edge — no notebook, no spine, no binding, no page edge, no corner, no shadow, no desk around it — and nothing is drawn near the frame's edges. Three-quarter view from a seated diner's eye level; the dish and what is served beside it in the middle of the landscape frame, the table suggested in a few strokes, the rest of the sheet left empty. The sketch seen flat, evenly lit.

Subject paragraph: the dish exactly as the recipe serves it — the vessel (a phở bowl, a tagine with
its cone lifted, a molcajete), what is in it and on top, what is served beside it (the herbs plate,
the lime wedges, the bread), a hint of the place's table (the stainless-steel street-stall table of
Hanoi, a zellige corner in Fez). Only the recipe's own ingredients and garnishes; for a recipe with
alternatives or declinations, the journal's own version. With a photo of the dish as its object
reference, name what of it the recipe doesn't serve, so that it stays out.

> Never: a photograph or photorealism, a 3D render, digital gradients, a frame, a border, tape, the notebook's edge or a table under the sheet, any word, letter or signature (the page writes the caption), a person's face, tableware foreign to the place, cold or gray tones, a background color other than the cream paper.

## `postcard` — the place, for an old postcard (16:9, JPEG 1600)

**The fallback**: a real historical postcard or photograph comes first (SKILL.md « Postcards: a
historical image first »); generate only when none fits. Feeds `page.postcard` with `kind:
"photo"`: `Photo` turns it into an old postcard. Deliver the bare photograph.

> A classic picture-postcard view photographed on film: a wide, well-composed, slightly elevated panorama of a landmark or street scene, natural daylight, true and gentle colors, good tonal range (the site tones it sepia and fades it — deliver it untoned), clean horizon, depth from foreground to background. Timeless: nothing that dates it after the 1970s in focus.

Subject paragraph: the place tied to the dish (`page.place`, `page.story.place`) and the moment the
caption gives (« le lac Hoàn Kiếm, au petit matin » → early morning mist over the lake), a
recognizable view of it as a postcard would print it.

> Never: a postcard's border, margin, stamp or printed caption (the site adds them), any legible modern sign or brand, cars and people in close-up, sepia or vintage filters, tilt, text.

## `plate` — an encyclopedia plate (2:3, JPEG 1600)

Feeds an ingredient sheet's `drawing`: shown flat with its printed legend, the `CatalogCard` label
under it. One manner for the whole series — a 19th-century hand-colored copper engraving on cream
laid paper, its legend and « Pl. N » printed — and one style block per **subject**, picked from what
the sheet is about (its `nature` and its first section, CLAUDE.md « Encyclopedia »):

- **a plant** — the sheet opens on « Botanique » (`nature: "plant"`), or on « Origine et
  fabrication » for a product made of a plant that still shows in it (the sour cassava starch: the
  manioc). The plant itself.
- **an animal** — a product of an animal that the animal still tells (« Origine et fabrication »:
  the nuoc-mâm and its anchovy, the padaek and its Mekong mud carp; a crustacean for a shrimp paste).
  A zoological plate of the source.
- **a product** — a product made by hand whose source says nothing of it: a cheese (the maroilles),
  and by extension a charcuterie or a fermented paste when the plant or the animal would show
  something else (« Origine et fabrication »: a cow tells nothing of a maroilles). An old
  encyclopedia's plate of the product itself — whole, cut, its formats, maybe the tools that make it.

When the sheet doesn't settle it (a fermented paste of several plants, a product whose source would
read either way), ask the user before drawing.

The anchor (`anchors/plate.jpg`, star anise) sets the style of all three: it shows a plant. **For an
animal or a product, the prompt says the subject differs**, in the subject paragraph — whether or
not an object reference is attached (the script's roles sentence only comes with one): « Image 1
sets the series' style: match its manner, line, paper and palette, never its subject — it shows a
plant, this plate shows a fish. » (Image 2 when a version is retouched with `--from`: the version
comes first.)

Common to the three: the exact legend text — copy it character for character, and say the
quotation marks are not printed (Gemini prints them otherwise), nor a final period; check every
numeral appears once. **The plate number** is the sheet's catalog number (`record.number`, « 036 »
→ « Pl. 36 »): the script adds it, so no two plates share one and the plate agrees with its card —
never the anchor's « Pl. 31 », which Gemini copies when nothing says otherwise.

### A plant

> A 19th-century botanical plate, hand-colored copper engraving in the manner of Köhler's Medizinal-Pflanzen and Descourtilz's Flore des Antilles: the whole plant drawn true to nature at the center — habit, leaves, flowers, the part that is eaten — with small numbered dissection details arranged around it (flower, fruit, seed, in section where it helps). Fine engraved hatching, delicate watercolor in soft natural hues, generous margins of cream laid paper with light foxing. The full sheet seen flat and evenly lit, like a museum scan. Printed in small serif type: the plate number Pl. N in the top right corner (no quotation marks around it), and centered at the bottom the Latin name with its authority in italics, then the French common name.

Subject paragraph: the species and authority (`botany`), what the plant looks like and which part
the recipes use (the sheet's « Botanique », or its « Origine et fabrication » for a product made of
it), the numbers and details to show, and the legend: the Latin name with its authority, then the
French name (« Manihot esculenta Crantz – Manioc »). The object reference: photographs of the
species, or an old plate of it.

> Never: a photograph, a modern illustration style, a table, hands, shadows or the edge of a book around the sheet, any text other than the legend and the plate number, misspelled Latin.

### An animal

> A 19th-century natural history plate of an animal, hand-colored copper engraving in the manner of Bloch's Ichthyologie and the illustrated edition of Cuvier's Le Règne animal: the animal drawn true to nature at the center, in profile, with small numbered details arranged around it. Fine engraved hatching, delicate watercolor in soft natural hues, generous margins of cream laid paper with light foxing. The full sheet seen flat and evenly lit, like a museum scan. Printed in small serif type: the plate number Pl. N in the top right corner (no quotation marks around it), and centered at the bottom the Latin name in italics, then the French common name. No plant anywhere on the sheet: no seaweed, no leaf, no flower.

Subject paragraph: the anchor sentence (« it shows a plant, this plate shows a fish »), the species
and what makes it recognizable (from the sheet's « Origine et fabrication »: the source it names),
how its matter is rendered (a fish's silver in fine engraved lines and a pale gray wash, a shrimp's
translucent shell), the numbered details (the head from below, a scale enlarged, a second view from
above — two or three, never a dissection the sheet doesn't need), and the legend: the Latin name,
with its authority when the sheet gives one, then the French name (« Henicorhynchus siamensis
(Sauvage, 1881) — Carpe de vase du Mékong »). A fish may name Cuvier and Valenciennes' Histoire
naturelle des poissons beside Bloch. The object reference: photographs of the animal in profile, or
an old plate of it.

> Never: a photograph, a modern illustration style, a plant, a table, hands, shadows or the edge of a book around the sheet, any text other than the legend and the plate number, misspelled Latin.

### A product

> An encyclopedia plate of a food product, hand-colored copper engraving in the manner of a 19th-century natural history plate, the product and its tools set out like the lower register of the plates of Diderot and d'Alembert's Encyclopédie on making the cheeses of Gruyère, Gérardmer and Auvergne, never their workshop scene: the product drawn true to nature at the center — whole, with a part cut from it laid beside to show its inside — and below it, smaller, its formats or the stages of its making, each with its numeral or its measure. Fine engraved hatching, delicate watercolor in soft natural hues, generous margins of cream laid paper with light foxing. The full sheet seen flat and evenly lit, like a museum scan. Printed in small serif type: the plate number Pl. N in the top right corner (no quotation marks around it), and centered at the bottom the product's name, then its place of origin. No plant and no animal anywhere on the sheet.

Subject paragraph: the anchor sentence (« it shows a plant, this plate shows a cheese »), the
product as the sheet's « Origine et fabrication » describes it (shape, rind, paste, color, what the
cut shows), its formats (the maroilles' four squares with their sides) or the tools of its making
when the sheet names them (a mold, a draining rack), each measure written as the sheet gives it, and
the legend: the name, then its place of origin — its terroir, its protected designation's area —
after a dash (« Maroilles — Thiérache »). No Latin name: a product is no species. The object
reference: photographs of the product whole and cut, its formats side by side.

> Never: a photograph, a modern illustration style, a plant, an animal, a person, a table, a plate or a cloth under the product, hands, shadows or the edge of a book around the sheet, any text other than the legend, the measures and the plate number, a misspelled name.

## `utensil` — a utensil's sketch (1:1, JPEG 1600)

Feeds a utensil sheet's `sketch`: the encyclopedia tapes it with kraft at its corners and overlaps
the bristol card at its foot.

> A quick field sketch an explorer dashed off on the spot in two minutes, watching the object: a few nervous, confident strokes of a dark-brown fine pen, contours left open, lines that overshoot and are not corrected, a little scribbled hatching only where the shadow is darkest; then a watercolor wash thrown on in one or two loose patches in the object's own colors, spilling past the lines and leaving most of the drawing bare. Plain warm cream sketchbook paper, no grid, no rule. Two or three short notes in French scribbled beside the object in a quick rounded hand, each with a fast hand-drawn arrow (not a ruled leader line); a rough dimension stroke with its measure. Lots of empty paper. The sheet seen flat, cropped exactly to the paper: nothing beyond it — no notebook, no spine, no tape, no table, no shadow.

Subject paragraph: the utensil (`UtensilSheet`: its parts, material, the local names), the two or
three notes to write — copy them in French exactly, from the sheet (its gesture, its care), saying
the quotation marks are not written —, and the measure. No place: the notes say what the object is
and how it is used, never where it was seen. The object reference: a photograph of the local model.

> Never: a finished or technical drawing, graph paper or a grid, ruled leader lines, dense hatching everywhere, a photo, a 3D render, digital gradients, tape or a table around the sheet, notes in another language than French (a local name is fine), misspelled notes, more than three notes, quotation marks around the notes, a place, a date or a signature in the notes.

## `gesture` — a gesture's sketch (1:1, JPEG 1600)

Feeds a technique sheet's `sketch` — only a gesture a measure doesn't define (a cut that has a
`CutGauge` keeps its gauge). The sheet tapes it with kraft at its corners, like a utensil's.
Pass the utensil anchor as `--ref`: the same hand.

> A quick field sketch an explorer dashed off on the spot, watching a cook's hands, the same hand as the utensil sketches: a few nervous, confident strokes of a dark-brown fine pen, contours left open, lines that overshoot and are not corrected, a little scribbled hatching only where the shadow is darkest; a watercolor wash thrown on in a few loose patches — the food's own colors, a pale skin tone on the hand — spilling past the lines and leaving most of the drawing bare. The hand cropped at the wrist, the tool and the food caught at the gesture's decisive moment, one or two quick arrows for the movement. One or two short notes in French scribbled beside it with a fast hand-drawn arrow. Plain warm cream sketchbook paper, no grid, no rule, lots of empty paper. The sheet seen flat, cropped exactly to the paper: nothing beyond it — no notebook, no spine, no tape, no table, no shadow.

Subject paragraph: what the gesture is (« Le geste », `steps`), and how many views it needs — **a
simple gesture is one view**, the hand at its decisive moment (the claw guiding the blade, the
pestle bruising, the skimmer lifting the foam); **a gesture in stages gets two or three small
vignettes side by side**, numbered 1, 2, 3, read left to right (« mettre au sec, retourner, ça
fume »). Then the one or two notes to write — the cue that matters, from `steps` or `trap`, copied
exactly, saying the quotation marks are not written. No place: where a gesture is done is never
written on its sketch (ADR 0014).

> Never: a face or a whole person, a finished or technical drawing, graph paper, ruled leader lines, a photo, digital gradients, tape or a table around the sheet, more than two notes, misspelled notes, quotation marks around the notes, a place, a date or a signature in the notes.

---

## `label` — a luggage label (`--shape`, WebP 800, cut out)

« Tes étiquettes », the trunk's labels: drawn small (104 to 240 px wide), larger in the image a
reader shares. Each **family** is a series of its own, consistent within itself and unlike the three
others: one style block and one anchor per family (`anchors/label-<family>.jpg`, passed as `--ref`).
A label is in full color, its visa ink the dominant one, never a monochrome print. The user wants
**no sun, no sunburst and no rays** in any of them, plenty of room for the subject, and cuts that
vary (`/add-label`, « The picture »).

### `cook` — an Art Deco travel poster

> A luggage label from the golden age of travel, printed like a 1930s Art Deco travel poster, in exactly the style of the reference image (match its manner, palette, border and paper, never its subject): monumental framing, simplified geometric volumes, large flat areas of rich color with crisp hard-edged shadows, bold silhouettes, elegant curves, a calm sky in broad flat horizontal bands. Full color, five or six flat inks. The paper is lightly aged: warm, a little rubbed at the edge, one or two faint creases, matte.

### `gesture` — an Art Nouveau lithograph

> A label in the manner of an Art Nouveau color lithograph of about 1900, in exactly the style of the reference image (match its line, colors, grain, paper and the build of its border, never its subject): sinuous dark contour lines of varying weight, flat muted but rich colors, six or seven flat inks, lithographic grain, lightly aged warm cream paper, matte. Layout: the subject is monumental, a close-up that fills the picture field almost entirely; it is what one sees first at a small size. Around it, a thin edge of cream paper, then an ornamental band about one tenth of the label's width: two interlaced winding green stems with whiplash curves and pointed leaves, and large stylized lily blossoms at regular intervals, symmetrical left and right; then a fine old-gold line around the picture field. Nothing of the border covers the subject. The whole label is complete in the image, with a clear margin of the flat ground on all four sides.

### `explore` — an engraved postage stamp

> A label that is a large engraved postage stamp of the 1950s printed in full color intaglio, in exactly the manner of the reference image (match its engraving, inks, paper, perforations and the build of its border; never its subject nor its outline): the whole image is built from fine engraved lines, cross-hatching and dots, crisp and precise, in five colors of ink on cream paper; real perforated teeth all along the edge, a cream margin inside them, then one narrow engraved band with an old-gold twisted cord on a dark hatched ground, between fine lines. Layout: the subject is monumental, a close-up that fills the picture field almost entirely and reads well at a small size. The whole stamp is complete in the image, with a clear margin of the flat ground on all four sides.

### `shop` — a grocery chromolithograph

> A label in the manner of a French grocery chromolithograph of about 1900 (biscuit tins, chocolate cards), in exactly the style of the reference image (match its stippled color stones, its glossy rich saturated colors, its plump softly modeled objects with fine dark contours, its pale cream stippled background and the build of its border; never its subject nor its outline): a narrow border made of an outer embossed old-gold edge, one stippled ring of a single strong color with small embossed gold scrolls and dots, and a thin inner gold line. Layout: the subject is monumental, a close-up that fills the picture field almost entirely and reads well at a small size. The whole label is complete in the image, with a clear margin of the flat ground on all four sides.

### Every family

Between the style block and the subject, a paragraph gives the **cut and the palette**: the cut in
plain words, twice (« the label's cut is a wide horizontal oval, an ellipse 1.45 times as wide as it
is tall »), the border's color — the label's visa ink — and the four or five colors of the picture.
Then the subject: the label's `brief`, one motif in close-up, what stands beside it named, nothing
more.

> Never: any text, letter, number, flag or logo; a sun, a sunburst, rays or radiating stripes of any kind; a monochrome or two-color print; photographic shading; a frame, shadow, table or hand around the label; pure white or pure black.

What went wrong, and what fixed it:

- **Gemini copies the anchor's cut and layout**, not only its style: say « never its subject nor its
  outline », and name the cut you want. An oval that keeps coming out rectangular is retouched from
  a template: a kept label's border stretched into an ellipse, its field left empty, as `--from`.
- **Objects leak from the anchor** (its vegetables, its leaves): a retouch that names them out.
- **Words slip in** on signs, dials, jars and drawers: « blank », said of each one.
- **The subject touches the border or leaves it**: « the whole tool inside the picture field ».
- `finalize` clears the ground, the label's painted shadow and the ground's tinge along the edge;
  look at the result on a dark ground, then on the page's paper, before wiring.
