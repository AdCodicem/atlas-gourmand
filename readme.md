# Atlas Gourmand — Design System

A world-cuisine recipe site, designed as an **explorer's travel journal**: cream paper, sepia ink, visa stamps, handwritten annotations — all in a modern execution (clean grids, restrained UI, precise interactions).

**Sources**: none — created from scratch (conversational brief, no logo, no mockup provided). There is no existing logo: the name "Atlas Gourmand" is set in Lora 600 wherever a brand mark would be expected. **Do not invent a logo.**

## Product

A single product: the responsive site (desktop + mobile). Key screens: Home, Recipe page (story + postcard of the place + visa stamp + portion calculator + waypoint), World map (geographic search), Explore by country, Search/listing, Conversions (unit converter + memo tables), Profile « carnet personnel » (personal journal: countries explored, gamification).

Signature features:

- **Visa stamp**: every recipe carries a stamp (country + region) in varied shapes (round, rectangle, oval, hexagon, triangle, diamond, octagon, trapezoid, perforated postage stamp, ribbon cartouche), in red/blue/green/purple/sepia/teal/rust/charcoal/bordeaux ink, slightly rotated. Always a fine-line illustrated motif of the country (signature dish, monument, map silhouette or flora/fauna — compass rose as a fallback); the motif fills the heart of the stamp, the texts arrange themselves around it and are limited to the country's local name, the region and a fictional visa-style code (no date, no customs notation); never the site's name on a stamp.
- **Portion calculator**: ± stepper (1 to 16 people), recalculated quantities, intelligent rounding (1.33 eggs → « 1 gros œuf »).
- **Travel journal**: a separate panel telling the dish's story, next to the recipe — a handwritten note torn from the journal, with the old postcard of the place slipped beside it, held by a paperclip.
- **Folded world map**: the road map you unfold to find where the recipes come from — whole world › continent › country › region, one rung per click, the recipes planted at their real coordinates under real pushpins, leaning the way the hand pushed them in. Natural Earth borders, Natural Earth I projection, paper folded in eight and lightly crumpled, graduated meridians and a compass rose. Each visited country carries its own ink. A memo clip holds the vignette of the featured recipes. The recipe page carries a print of it (the **waypoint**): the place, its coordinates read in degrees and minutes, and the link to the map.
- **Explorer badges**: "stamped" countries in the profile.

## CONTENT FUNDAMENTALS

- **Tutoiement** (informal _tu_), a knowing, adventurous tone: « Embarque pour Hanoï », « Ton carnet de route », « Tu y es presque ».
- The voice of an explorer who shares: first-person anecdotes in the travel journals (« J'ai goûté ce phở un matin de brume sur le trottoir de la rue Bát Đàn… »).
- **Dish names in their original language, diacritics respected**: Phở bò, Bún chả, Mole poblano, Χωριάτικη. French translation/description below.
- Case: sentence case (no Title Case). CAPITALS are reserved for stamps and small labels (`letter-spacing: var(--tracking-stamp)`).
- No emoji. "Travel" glyphs come from Lucide icons, never from emoji.
- Concrete, sensory microcopy, never gimmicky: « 45 min · plutôt facile · pour 4 à 6 » rather than decorative stats.
- An ingredient list is written the way you'd dictate it: « 2 citrons verts », « 1 bâton de cannelle ». The unit only measures (g, ml, c. à s., botte…) and never repeats the name — what is counted by the piece carries none, and it is the name that agrees with the number. What can't be cut is served in whole pieces, never less than one; when the foodstuff comes in size grades, the size absorbs the rounding gap — « 1 gros œuf », « 3 petits œufs ».
- An ingredient's name says only the foodstuff. The gesture and the use (« à trancher fin », « pour le bò tái ») are written in italics beside it, never in the name: it's the foodstuff you look for at the market, and two recipes that call for the same beef must add up in the shopping list. The buying criterion (« bien mûre », « le plus doux »), on the other hand, follows the foodstuff all the way to the basket.

## VISUAL FOUNDATIONS

- **Colors**: warm paper backgrounds (`--paper-0…3`), ink text (`--ink-900…300`). 9 "stamp inks" of the same lightness/chroma (exceptions noted): `--visa-red` (primary accent, CTA), `--visa-blue` (links, secondary ink), `--visa-green`, `--visa-purple`, `--visa-sepia` (archive brown), `--visa-teal` (petrol blue), `--visa-rust` (rust ocher), `--visa-black` (warm charcoal, darker — never pure black) and `--visa-bordeaux` (wine red, darker than the vermilion). `-soft` versions for chip/badge backgrounds. Never pure white or pure black, not even in the material of pasted objects (highlights, paper fringe: cream, never white).
- **Type**: Lora (titles, stories — the italic carries the journal voice), Be Vietnam Pro (UI/body — native Vietnamese support), Patrick Hand (handwritten annotations, always ≥17px). All three families cover the Vietnamese subset.
- **Backgrounds**: flat paper + a very subtle `--texture-paper` on page backgrounds only. No decorative gradients — the only gradients are those of the material of pasted objects (see "Transparency/blur") —, no full-screen images; dish imagery = sketches/illustrations or real photos (see "Imagery"; striped placeholders in the meantime).
- **Borders**: `--border-soft` hairlines; `--border-frame` ink frames (inputs, rectangular stamps); `--border-dashed` dotted lines = the "itinerary" motif (separators, map links).
- **Shadows**: `--shadow-card` (paper laid down), `--shadow-lift` (hover/modals), `--shadow-inset` (fields). Never a colored shadow — the drop shadow of pasted objects (fasteners, pushpins) stays neutral too.
- **Radii**: 6 / 10 / 14 px, pill for chips. Round stamps are perfect circles; rectangular ones have 4px.
- **"By hand" rotation**: stamps, polaroids, photos and post-its tilted by `--tilt-1..3` (−3° to 2°). Reserved for objects "pasted into the journal", never for functional UI.
- **Animation**: restrained, `--ease-out`, 120–200 ms, fades and translations ≤4px. The stamp "lands" (scale 1.15→1 + opacity) when it appears. No bounce.
- **Hover**: links → `--accent`; buttons → darker `-hover` shade; cards → `--shadow-lift` + translateY(−2px). **Press**: scale(0.98).
- **Transparency/blur**: none. Paper is opaque. A single exception, and it is a rule of principle: **the photoreal material of objects pasted into the journal** — never a UI surface (background, button, panel, field). It alone is allowed transparency and gradients (highlights, relief, yellowing), and its drop shadows stay neutral and soft. A new case joins the list only if it is the material of a pasted object. Under `prefers-contrast: more`, the textures fade out — crumples, folds, yellowing, foxing, sepia toning: the photo gets its true colors back — and the cuts stay (tears, fringe, deckle, rounded corners), as do the fasteners. Cases covered:
  1. **The fasteners** — yellowed translucent tape or matte crepe kraft tape, staple, pushpin, paperclip (bare steel or plastic-coated): subtle metal/plastic highlights in gradients, a soft neutral drop shadow. Shared by `Polaroid`, `StoryCard` and `Photo`; the pushpins and the memo clip planted in the map belong here too.
  2. **`StoryCard`'s paper crumple**: an `feTurbulence` relief lit at a grazing angle, multiplied over the sheet.
  3. **The map paper**, shared by `AtlasMap` and `Waypoint`: a road map folds in eight (three vertical folds, one horizontal, offset by the seed, each catching the light on one side and the shadow on the other), crumples lightly between its folds (the same `feTurbulence` relief as StoryCard) and yellows at the edges; `wear="heavy"` deepens the folds and adds the rubbed corners of a map that has really traveled, without drawing a grid over the geography; on a narrow sheet, light wear drops the folds (drawn in pixels, they don't shrink with the map) and keeps only the crumple, the yellowing and the grain.
  4. **`Photo`'s print**: crumpled edges (the same relief, concentrated in a band along the edges, the center of the picture left sharp), the cream paper fringe of a torn-out magazine page, old-postcard aging (sepia toning and faded colors, a cream margin with deckled edges, yellowed edges, foxing, rounded worn corners, paper grain).
- **Layout**: max container 1160px, fluid padding 16→32px (`--container-pad`); card grids 3 columns on desktop / 2 on tablet / 1 on mobile; touch targets ≥44px (components enlarge them under `@media (pointer: coarse)` without changing their drawing).
- **Responsive**: mobile first. Four breakpoints — `--bp-xs` 480 (2 columns), `--bp-sm` 768 (tablet), `--bp-md` 1024 (side columns come back), `--bp-lg` 1280. **Screens** react to these breakpoints (media queries); **components** react to the width of their container (`container-type: inline-size`) — a recipe card compacts in a 300px sidebar even on a large screen. Headings are fluid (`clamp`), body text stays fixed. Stamps follow the width they are given: `size` is a desired size, capped by the container.
- **Imagery**: journal-sketch illustrations (to be supplied) or real photos — dish photos included; in the meantime, striped placeholders with a monospace caption. On a page, a photo is laid down as a pasted object — `Polaroid`, or `Photo` (print, torn-out magazine page, old postcard); only `RecipeCard`'s thumbnail shows one flat. Never as a background or full-screen, never cold-toned photos, never SVGs hand-drawn by the AI.

## ICONOGRAPHY

- **Lucide** (CDN, 1.75px stroke): a fine, regular line, close to a pen drawing. Travel/cooking icons: `map-pin`, `compass`, `stamp`, `clock`, `users`, `flame`, `notebook-pen`, `luggage`, `search`, `heart`, `shopping-basket`, `check`.
- ⚠️ **Deliberate substitution** (no icon set provided) — replaceable if the client supplies its own pictograms.
- No icon font, no emoji, no decorative Unicode. Loading: `<script src="https://unpkg.com/lucide@latest"></script>` + `lucide.createIcons()`, or inline SVG copies from the library.
- No logo (see above): typographic wordmark only.

## Index

pnpm + TypeScript monorepo. Getting started: `pnpm install`, then `pnpm storybook` (living docs) or `pnpm build`.

- `packages/tokens/src/` — CSS tokens: fonts, colors, typography, spacing, effects, base (entry point `index.css`)
- `packages/ui/src/components/core/` — Button, IconButton, Input, Select, Checkbox, Tag, Card, Polaroid (instant photo "pasted into the journal": Instax portrait and Wide landscape formats at their real dimensions, handwritten marker-pen caption, optional tape/staple/pushpin/paperclip fastener), Photo (a picture pasted without the Polaroid frame: clean-cut edge, crumpled — creases in a band along the edges, sharp center — or torn along one side only with its cream paper fringe; optional old postcard — sepia toning, deckled cream margin, yellowed edges, foxing, worn corners, caption printed in small caps; handwritten caption written on the page, below the object; one or two fasteners, deterministic from a seed) + `attach.tsx` (the fasteners themselves — tape, staple, pushpin, and the paperclip, threaded through the paper: it pinches the edge, its back tongue disappears behind the sheet — shared by Polaroid, StoryCard and Photo: their whole geometry derives from `--att-unit`, the drawing unit the host component sets) + `crumple.tsx` (the `feTurbulence` crumple relief, shared by StoryCard, the map and Photo)
- `packages/ui/src/components/stamps/` — Stamp (visa stamp, 10 shapes × 9 inks, two levels of ink wear — deterministic seed per country, `worn="heavy"` adds a ghost double strike, the wear also covers a custom symbol passed as `children` —, corner radius adjustable via `radius`) + `motifs.tsx` (library of country motifs) + `@atlas-gourmand/ui/country-maps` (opt-in: silhouettes of the world's 241 countries as a fallback for the drawn motifs, regenerable via `scripts/generate-country-maps.mjs`)
- `packages/ui/src/components/recipe/` — RecipeCard, PortionCalculator, IngredientList, RecipeSteps (the route to follow: numbered milestones circled in ink, linked by the "itinerary" dotted line; announced duration, handwritten aside and optional pasted object on the step — Polaroid of the gesture, journal sheet), StoryCard (handwritten note "torn from the journal": torn edges, crumpled paper and ruling, deterministic from a seed; optional tape/staple/pushpin/paperclip), Waypoint (the stopover point: a map vignette framed on the place, a pushpin planted at its coordinates, a reading in degrees and minutes, a handwritten aside), UnitConverter (masses, volumes and oven temperatures — US cups, imperial pints, mustard glasses, gas marks —, mass ↔ volume through the foodstuff's density), `scaling.ts`, `conversion.ts`
- `packages/ui/src/components/map/` — AtlasMap (folded world map, four levels: world › continent › country › region; photoreal pushpins planted askew, named in marker pen at the end of a dotted thread, grouped by rung of the hierarchy; a memo clip holding the vignette of the featured recipes; countries each tinted with their own ink; graduated meridians and parallels and a compass rose; controlled or not) + `projection.ts` (Natural Earth I) + `geo.ts` + `sheet.tsx` (sheet, fold, crumple, pushpin and rose, shared with Waypoint) + `@atlas-gourmand/ui/world-map` (opt-in: 229 countries, ~185 KB, regenerable via `scripts/generate-world-map.mjs`)
- `packages/ui/src/components/explore/` — FilterChips, ExplorerBadge, ShoppingList (the shopping list: one line per foodstuff, whichever recipes brought it, per-line removal and a clear-all) + `basket.ts` (merging by foodstuff, metric conversions, rounding reserved for display)
- `apps/storybook/src/tokens/` — MDX specimen pages (Colors, Typography, Spacing, Effects)
- `apps/storybook/src/site/` — interactive mockup (Home, Recipe, Map, Explore, Search, Conversions, Profile), laid out in `site.module.css`; viewport presets in the "Site/Mockup" story
- `apps/storybook/src/assets/photos/` — demo photos (Wikimedia Commons, CC0; see Credits), for the `Photo` stories and the recipe page's postcard — Storybook only, never shipped in the packages
- `SKILL.md` — usage as an agent skill

## Caveats

- Fonts via Google Fonts (no local binaries) — supply .woff2 files if self-hosting is required.
- Lucide icons = substitution; sketch illustrations = placeholders to be replaced by real drawings.
- Demo photos = public domain (CC0), for the mockup only: the packages ship no image, the product supplies its own.

## Credits

- Stamp country silhouettes derived from [mapsicon](https://github.com/djaiss/mapsicon) (© djaiss — free to use with attribution, resale prohibited).
- World map borders derived from [Natural Earth](https://www.naturalearthdata.com/) 1:50m (public domain, no attribution required — it is given here as a courtesy), via [world-atlas](https://github.com/topojson/world-atlas) for the shared-arc topology.
- Demo photos for the Storybook mockup (`apps/storybook/src/assets/photos/`, never shipped in the packages), all from [Wikimedia Commons](https://commons.wikimedia.org/) under CC0 (public domain, no attribution required — it is given here as a courtesy):
  - `hoan-kiem.jpg` — the Turtle Tower on Hoàn Kiếm Lake, Hà Nội: ["Thap Rua (Tortoise Tower) in Hoan Kiem Lake"](https://commons.wikimedia.org/wiki/File:Thap_Rua_%28Tortoise_Tower%29_in_Hoan_Kiem_Lake_%289753259876%29.jpg), Gary Todd, 2012 (CC0).
  - `pho-bo.jpg` — two bowls of phở bò with their toppings, Hồ Chí Minh City: ["Two bowls of phở bò with various toppings"](https://commons.wikimedia.org/wiki/File:Two_bowls_of_ph%E1%BB%9F_b%C3%B2_with_various_toppings.jpg), GiveMeMollusks, 2024 (CC0), cropped.
  - `souk-marrakech.jpg` — a lantern stall in the Marrakech souk: ["Marrakesh, Morocco"](https://commons.wikimedia.org/wiki/File:Marrakesh,_Morocco_%28Unsplash_bnXUaEq9xYQ%29.jpg), Florian Bernhardt via Unsplash, 2016 (CC0).
  - `merida-casa-montejo.jpg` — the portal of the Casa de Montejo, Mérida (Yucatán): ["Fachada del Museo Casa Montejo"](https://commons.wikimedia.org/wiki/File:Fachada_del_Museo_Casa_Montejo.jpg), Frynhildr, 2025 (CC0).
