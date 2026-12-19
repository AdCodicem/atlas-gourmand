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
legend is its Latin name and its French name, nothing else.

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

## `plate` — a botanical plate (2:3, JPEG 1600)

Feeds an ingredient sheet's `drawing`: shown flat with its printed legend, the `CatalogCard` label
under it. For a plant; for a fermented or animal product, the plate of its source (the anchovy for
the nuoc-mâm) in the same manner.

> A 19th-century botanical plate, hand-colored copper engraving in the manner of Köhler's Medizinal-Pflanzen and Descourtilz's Flore des Antilles: the whole plant drawn true to nature at the center — habit, leaves, flowers, the part that is eaten — with small numbered dissection details arranged around it (flower, fruit, seed, in section where it helps). Fine engraved hatching, delicate watercolor in soft natural hues, generous margins of cream laid paper with light foxing. The full sheet seen flat and evenly lit, like a museum scan. Printed in small serif type: the plate number Pl. N in the top right corner (no quotation marks around it), and centered at the bottom the Latin name with its authority in italics, then the French common name.

Subject paragraph: the species and authority (`botany`), what the plant looks like and which part
the recipes use (the sheet's « Botanique »), the numbers and details to show, and the exact legend
text — copy it character for character, and say the quotation marks are not printed (Gemini prints
them otherwise), nor a final period. Check every numeral appears once. **The plate number** is the
sheet's catalog number (`record.number`, « 036 » → « Pl. 36 »): the script adds it, so no two plates
share one and the plate agrees with its card — never the anchor's « Pl. 31 », which Gemini copies
when nothing says otherwise. The object reference: photographs of the species, or an old plate of
it.

> Never: a photograph, a modern illustration style, a table, hands, shadows or the edge of a book around the sheet, any text other than the legend and the plate number, misspelled Latin.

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
