# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

A **TypeScript design-system monorepo** for "Atlas Gourmand," a fictional world-cuisine recipe site (French-language content) styled as an explorer's travel journal (cream paper, sepia ink, visa stamps, handwritten annotations). It is consumed two ways:

1. **As npm packages** — `@atlas-gourmand/tokens` (CSS custom properties) and `@atlas-gourmand/ui` (React components), buildable and prepared for future publication (changesets).
2. **As a Claude Code skill** (see `SKILL.md`) — invoked to generate on-brand HTML mocks or production React code for Atlas Gourmand.

Read `readme.md` first — it's the authoritative brand/design spec (colors, type, motion, content voice) and is written in French.

## Commands

pnpm workspaces (Node ≥ 20, `packageManager: pnpm`):

- `pnpm install` — install all workspace deps
- `pnpm build` — build all packages (`packages/ui` → Vite library mode: ESM + CJS + `index.d.ts` + `dist/styles.css`)
- `pnpm test` — Vitest (jsdom + Testing Library) in `packages/ui`
- `pnpm typecheck` — strict TS check of `packages/ui` and `apps/storybook`
- `pnpm lint` / `pnpm format` — ESLint flat config / Prettier
- `pnpm storybook` — Storybook dev server on :6006 (aliases `@atlas-gourmand/ui` to source for hot reload — no pre-build needed)
- `pnpm build-storybook` — static Storybook to `apps/storybook/storybook-static`
- `pnpm changeset` — record a version bump for release

## Architecture

### Monorepo layout

- `packages/tokens` — pure CSS token files (`src/fonts|colors|typography|spacing|effects|base.css`), imported in that order by `src/index.css`. No build step; each file is exported via package `exports`.
- `packages/ui` — React components (TSX + CSS Modules), built with Vite library mode (`vite.config.ts`, also carries the Vitest config). Peer deps: react/react-dom ≥ 18. Consumers import `@atlas-gourmand/ui` + `@atlas-gourmand/ui/styles.css` + `@atlas-gourmand/tokens/index.css`.
- `apps/storybook` — Storybook (react-vite). Stories per component under `src/stories/`, token docs as MDX under `src/tokens/`, and the full 6-screen site mockup (Home, Recipe, Carte, Explore, Search, Profile) as TSX under `src/site/` (story "Site/Maquette", in-memory navigation via `Header`; `src/site/data.ts` holds the demo dataset, including `places` — the recipes with real lat/lon — and `pantry`, the foodstuff catalogue the recipes reference; `App` holds the shopping basket next to `cooked`, the Recipe screen pours the selection into it and Profile shows it). All screen layout lives in the shared `src/site/site.module.css`; inline `style` in the screens is reserved for one-off decoration and for the flex sizing of components that only accept a `style` prop (`Input`, `Select`).

### Token pipeline

All components consume CSS custom properties (e.g. `var(--visa-red)`, `var(--font-body)`, `var(--radius-md)`) — never hardcode colors, fonts, or spacing in component code; add/adjust a token in `packages/tokens` instead.

Key token groups (see `packages/tokens/src/colors.css` for the canonical set):

- **Papers/inks**: `--paper-0..3` (warm backgrounds) / `--ink-900..300` (text). Never pure white or pure black.
- **Visa inks**: `--visa-red|blue|green|purple|sepia|teal|rust|black|bordeaux` (+ `-soft` variants) — nine stamp/accent colors matched in lightness/chroma via OKLCH (exceptions: `black` is a warm charcoal at 32% — never pure black — and `bordeaux` a darker wine red at 45%). `--visa-red` is the sole primary accent (`--accent`).
- Semantic aliases (`--surface-*`, `--text-*`, `--accent*`, `--border-*`) are what components actually use — prefer these over raw `--paper-*`/`--ink-*`/`--visa-*` values when styling.
- **Fluid tokens**: `--text-hero|h1|h2|h3` and `--container-pad` are `clamp()` expressions — their upper bound is the historical desktop value, so never "fix" them back to a fixed px. Body sizes (`--text-body-*`) stay fixed on purpose.
- `--bp-xs|sm|md|lg` (480 / 768 / 1024 / 1280) are the breakpoint reference. A media query cannot read a custom property, so those numbers are repeated literally in every `@media` — if you change a token, grep for the literal.

### Responsive model

Two different mechanisms, deliberately not interchangeable:

- **Screens** (`apps/storybook/src/site/site.module.css`) react to the viewport, mobile-first, with `@media (min-width: …)` at the four breakpoints above.
- **Components** (`packages/ui`) react to their _container_ (`container-type: inline-size` + `@container`), never to the viewport — a `RecipeCard` in a 300px sidebar must compact on a 1440px screen. `Polaroid` (cqw-driven film geometry) is the reference implementation. Two consequences to remember: a container element cannot be styled by its own `@container` query (style its descendants), and root padding that must follow the container is written as `clamp(min, %, max)` rather than a query, because percentage padding already resolves against the containing block.
- Touch targets: components enlarge their hit area under `@media (pointer: coarse)` — `Tag` does it with an `::after` overlay so the drawn pill keeps its 30px height. Prefer that over growing the visual size.
- `Stamp`'s `size` prop is a _desired_ width capped by `max-width: 100%`; the SVG follows via `aspect-ratio`. Don't reintroduce a fixed `height`.

### Component pattern

Each component in `packages/ui/src/components/<category>/` is a pair — keep them in sync:

- `Name.tsx` — implementation. The exported `NameProps` interface carries the JSDoc prop docs and (for catalog components) an `@startingPoint section="..." subtitle="..." viewport="WxH"` annotation used by cataloging tooling — preserve this format.
- `Name.module.css` — scoped styles (CSS Modules). `field.module.css` is shared by Input and Select.
- Shared internals (not exported from the package): `core/attach.tsx` + `attach.module.css` hold the tape/staple/pin fasteners used by both `Polaroid` and `StoryCard` — their whole geometry derives from `--att-unit`, the drawing unit the host sets (the film millimetre, a fluid px value…). `src/seed.ts` holds the deterministic seeding helpers (`hashStr`, `jitter`, `seededRandom`) behind stamp wear, polaroid/note tilt and torn edges — seed from content so a given object always renders identically.
- Usage/voice guidance lives in the component's story file (`apps/storybook/src/stories/Name.stories.tsx`, `parameters.docs.description.component`) — update it when behavior or content rules change.

Categories: `map/` (AtlasMap — the folded world map; see "Map pipeline" below), `core/` (Button, IconButton, Input, Select, Checkbox, Tag, Card, Polaroid — instant photo with a marker-pen caption and an optional tape/staple/pin fastener, `instax`/`wide` film geometry driven by container queries), `stamps/` (`Stamp` — the brand's signature visual, 10 shapes × 9 inks, worn-ink SVG filter with a per-country deterministic seed (`worn`: true/"light" default, "heavy" adds a ghost double-strike, false = clean), always carries a country motif: `motifs.tsx` line-art library first, then the country's map silhouette if the opt-in `@atlas-gourmand/ui/country-maps` entry is imported (mapsicon-derived, attribution in readme, regenerate via `scripts/generate-country-maps.mjs`), else compass rose. Texts are size-fitted and `textLength`-clamped inside the borders; the site name never appears on a stamp), `recipe/` (RecipeCard, PortionCalculator, IngredientList, Waypoint — a recipe's place: a map vignette framed on it, the pushpin at its real coordinates, the reading in degrees and minutes —, StoryCard — a handwritten note torn from the journal: torn `clip-path` edges, an SVG crumple filter and a ruled background the story's line-height locks onto, all seeded deterministically from title + place, with an optional fastener —, StampAction — the stamp a recipe _earns_: an unframed block whose empty dotted slot is sized by the (hidden) stamp itself so the strike shifts nothing, then a heavy-worn stamp lands and a handwritten date is written beside it; controlled via `stamped`/`onStamp`, never reversible — + pure-logic `scaling.ts`), `explore/` (FilterChips, ExplorerBadge, ShoppingList — the merged basket, one line per foodstuff — + pure-logic `basket.ts`).

New public components must be exported from `packages/ui/src/index.ts` and get a story.

### Map pipeline

`AtlasMap` (`components/map/`) and `Waypoint` (`components/recipe/`) share one sheet of paper — `map/sheet.tsx` + `sheet.module.css` hold the geography, the fold and the drawn pin, the same way `field.module.css` is shared by Input and Select. Things to know before touching any of it:

- **The projection is mirrored in two places on purpose.** `map/projection.ts` projects pins at render time; `scripts/generate-world-map.mjs` projects the country outlines at generation time, and embeds the same Natural Earth I polynomial. They must stay identical — `projection.test.ts` guards the drift by asserting that eight known cities land inside their generated country frame. Change one, change both, run that test.
- **Geometry comes from TopoJSON, not GeoJSON**, and that is not incidental: shared borders are a single arc, simplified once, so two neighbours can never disagree about where their border runs. Simplifying per country (what GeoJSON would force) opens sea-coloured slivers between neighbours as soon as you zoom in.
- **Rings that straddle the antimeridian are cut, never dropped.** Natural Earth clips most countries at ±180°, but not all: Russia arrives as a single ring that restarts from −180 for Chukotka, and so does Fiji. Projected as-is it sweeps the whole map. The generator unwraps the longitudes (±360 at every jump over 180°), then Sutherland–Hodgman-clips the result into 360° windows brought back into [−180, 180] — Chukotka reappears at the left edge, as in an atlas. Dropping those rings instead, as an earlier version did, erased Russia's whole landmass. `projection.test.ts` guards it: the largest ring of eight solid countries must still fill its own camera frame, and Fiji must reach both edges of the sheet.
- Each country's path is quantised into **its own integer grid**, whose step is a third of that country's simplification tolerance — the rounding never eats the detail simplification kept, and never pays for detail it already threw away. Precision therefore stays proportional to the country — a micro-state keeps as much detail at full zoom as a continent — and the deltas stay two or three digits long. A far-flung territory then falls outside its country's grid: its coordinates are longer, but there is a handful of them.
- The world frame is 1000 × 520 (ratio 1.92), cropped for display to 84° N–58° S (`WORLD_VIEW`). Country frames (`b`) exclude far-flung territories, so zooming to France does not pull the camera out to French Guiana.
- Simplification tolerance is 0.26 % of each country's largest landmass. Past roughly half a country's width, the coastline has spent the detail that was kept of it — which is why the "region" level frames a window that wide rather than tightening onto the pins.
- The traced outlines are opt-in: `@atlas-gourmand/ui/world-map` (~185 Ko), on the `country-maps` model. Without that import both components still work and pins still land correctly — only the outlines are missing. Regenerate with `node scripts/generate-world-map.mjs <countries-50m.json> <ne_50m_admin_0_countries.geojson>` (Natural Earth 1:50m, public domain; attribution in readme).
- **Content spelling wins over the dataset.** `countryLabel()` only falls back to the Natural Earth name when the caller passed an ISO2 code: the carnet writes « Việt Nam », Natural Earth writes « Viêt Nam », and the carnet is right (dish and place names keep their diacritics).
- Pins group by rung of the hierarchy, not by screen distance: world and continent pin countries, a country pins its regions, a region pins its recipes. The label therefore always names what a click will open. A group sits on its most central _actual_ recipe (the medoid), never on an average that could fall in the sea. Same rule for the photo clip: a `photo` vignette only shows where the pin stands for that one recipe (country and region levels), never at world or continent level where a pin stands for a whole country.
- The pin, the memo clip, the graticule and the compass rose all live in `sheet.tsx`. The pin rotates **inside** its SVG, around its own point, so the CSS drop-shadow on the wrapper keeps its light direction while the pin leans; the photo vignette rotates by the same angle around that same point (`transform-origin: 50% calc(100% + 13px)`), so clip and print read as one object. The graticule is drawn _over_ the countries — under them it would stop at every coastline — in `--ink-300`, not `--line-soft`: over cream land a line paler than the land itself is invisible. Its step follows the zoom (30° down to 1°). Degree graduations run along two edges only — meridians on top, parallels on the right — because the bottom-left corner belongs to the rose; the rose sizes off the sheet (`clamp(…, 8.5cqw, …)`) but never off the zoom, and its `viewBox` is trimmed to the drawing so the corner inset lands where it looks like it does. Pin labels are written in `--font-hand` with a `-webkit-text-stroke` for the felt-tip weight — same marker as `Polaroid`'s caption: they are annotations on the map, not UI labels. Country tint comes from `countryInk(cc)`, hashed from the ISO code, and is unrelated to its recipes' inks.

### Ingredient model

An ingredient is a _reference_ to a foodstuff, not a name: `{ ref, qty, unit?, prep?, note? }`. The catalogue (`Pantry` = `Record<ref, Foodstuff>`, a `Foodstuff` being `{ name, aisle, plural?, whole?, calibre? }`) lives on the **data** side (`apps/storybook/src/site/data.ts`), never in the package — `packages/ui` carries only the types, the `DEMO_PANTRY` fixture and `hydrateIngredient()`, which drops the foodstuff's name and agreements into the recipe line, the recipe keeping the last word on each (an explicit `name` on the line wins — the carnet's spelling gains, same rule as `countryLabel()`). `ref` is what makes two recipes meet in the basket, so writing a comment into the name (« gîte de bœuf à trancher fin ») makes the foodstuff unfindable and is a correctness bug, not a style slip.

Comments split in two, both rendered as italics beside the name (the buying criterion first, then the gesture), with the space **inside** the `<em>` so a screen reader doesn't run the words together: `prep` is the gesture or the use in _this_ recipe (« à trancher fin », « pour le bò tái ») and never leaves the recipe page; `note` is the buying criterion (« bien mûre », « le plus doux ») and follows the foodstuff into the basket. An alternative inherits neither (`plural` and `prep` both go with the changed foodstuff), but still inherits `whole`/`calibre`.

### Portion scaling logic

`packages/ui/src/components/recipe/scaling.ts` is pure logic exporting `scaleQty(qty, unit, servings, baseServings, opts?)`, used by `PortionCalculator`/`IngredientList` to rescale ingredient quantities with French-locale-aware "intelligent rounding" (fraction glyphs ¼ ⅓ ½ ⅔ ¾, unit pluralization, g→kg / ml→l crossover at 1000). Covered by `scaling.test.ts`. When touching ingredient math, this is the single place the rounding rules live — don't reimplement scaling elsewhere.

`unit` is for units of _measure_ only (g, ml, c. à s., botte…). A foodstuff counted by the piece carries none — writing `{ name: "citron vert", unit: "citron" }` prints « 2 citrons citron vert ». Without a unit the number stands alone and **the agreement moves to the name**: `scaleQty`'s 5th argument (`ScaleOptions`, structurally satisfied by the `Ingredient` itself) carries `name`, and the returned `{ qty, unit, name }` holds the name agreed to the count — « 2 citrons verts ». `pluralName()` applies the French rules word by word up to the first preposition, elision or parenthesis (« bâtons de cannelle », « œufs (pour le bò tái) »), with the usual irregulars (-al→-aux, -eau/-eu→-x, the seven -oux); `plural` on the ingredient overrides it for appositions the rule would over-agree (« piments oiseau »). `whole: true` marks what can't be halved — rounded to a whole number, never below one, and nothing more: star anise has no size, so `{ name: "anis étoilé", qty: 3, whole: true }` reads « 4 anis étoilés ». `calibre` adds the size that absorbs the rounding gap, for what is sold by calibre — « 1 gros œuf » when rounding down, « 3 petits œufs » when rounding up, nothing under a sixth of a piece where the size wouldn't show; it implies `whole`, and `calibre: "f"` agrees in the feminine (« 1 grosse tomate »). Both are properties of the foodstuff, not of a unit, so eggs are `{ name: "œuf", qty: 1.33, calibre: true }`. An alternative inherits `whole` and `calibre` but never `plural` — its name has changed.

### Basket

`packages/ui/src/components/explore/basket.ts` is pure logic, covered by `basket.test.ts`: `addToBasket(basket, items, { pantry, servings, baseServings })` merges ingredients into `BasketLine[]`, `removeFromBasket(basket, ref)` drops one line, `formatLine(line)` writes it. Load-bearing rules:

- **Grouping is by `ref`, never by name** — the basket shows the _catalogue's_ name (at the market you look for the foodstuff, not for a recipe's wording), while the recipe page keeps its own.
- **Every add sums.** Coming back to a recipe and clicking again doubles the quantity; nothing tracks which recipe gave what. Removing a line is the escape hatch (`ShoppingList` exposes it per line plus a "tout effacer").
- **Metric units fold to a base** (g/kg → g, ml/cl/dl/l → ml); anything else keeps its own entry in `amounts` on the same line (« 300 g + 2 tranches »). A spoon is not a volume — `c. à s.` never melts into millilitres.
- **Nothing is rounded before display.** Quantities are summed exact and `scaleQty` runs once on the total, so three thirds of a spoon make one spoon and not three quarters. Don't "simplify" by formatting at add time.
- `note`s accumulate without duplicates, `prep` is dropped.

### Icons

`lucide-react` (dependency of `apps/storybook` only — `packages/ui` takes icons as `ReactNode` props). Always render through the `Icon` wrapper (`apps/storybook/src/icons.tsx`) which fixes stroke width at 1.75 to match the brand's "pen line" look. Don't change the stroke width.

## Content & brand rules (enforced in code, not just docs)

These aren't optional style suggestions — stories and existing TSX encode them, so violating them is a correctness bug for this repo:

- French, **tutoiement** (informal "tu"), first-person explorer voice in recipe stories.
- Dish names stay in their original language with correct diacritics (e.g. _Phở bò_), French description below.
- Sentence case everywhere except stamps/small labels, which are UPPERCASE with `--tracking-stamp`/`--tracking-label` letter-spacing.
- No emoji, ever — iconography comes only from lucide-react at stroke 1.75.
- At most one primary (`--visa-red`) button per view.
- No pure white/black, no color gradients, no colored shadows, no transparency/blur (paper is opaque). Three documented exceptions, all photoreal material on objects « pasted into the journal » — never extend any of them to UI surfaces: the fasteners shared by `Polaroid` and `StoryCard` (translucent tape, subtle metal/plastic sheen, soft neutral drop shadows); `StoryCard`'s paper crumple (an `feTurbulence` relief lit at a grazing angle, multiplied over the sheet); and the map paper shared by `AtlasMap` and `Waypoint` (a road map folds in eight — three vertical creases and one horizontal, seed-offset, each catching light on one side and shadow on the other — crumples lightly between those folds, with the same `feTurbulence` relief as `StoryCard`, and yellows at the edges; `wear="heavy"` deepens all of it and adds worn corners — a nuance, never a grid drawn over the geography — and light wear drops the folds altogether on a narrow sheet (`@container (max-width: 400px)`), since they are drawn in px and would bar a vignette). The pushpins and the memo clip planted in that paper belong to the first exception, not a fourth. The last two drop out under `prefers-contrast: more`.
- A recipe page shows **no stamp until the cook earns one**: `StampAction` closes the recipe's reading column — unframed, so it reads as a gesture on the page and not one more card — and the header carries none — a stamp already sitting at the top would empty the gesture. The country stamp on a `RecipeCard` situates a recipe, it doesn't validate it; a card marks a cooked recipe with the handwritten `cooked` mention instead. A stamp still never carries a date or a mention — the date is an annotation written _beside_ it.
- Tilt (`--tilt-1..3`, −3° to 2°) is reserved for "pasted into the journal" objects (stamps, polaroids, post-its) — never applied to functional UI chrome.
- ESLint disables `react/no-unescaped-entities` on purpose: French apostrophes belong in JSX text.
