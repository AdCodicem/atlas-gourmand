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
- `apps/storybook` — Storybook (react-vite). Stories per component under `src/stories/`, token docs as MDX under `src/tokens/`, and the full 5-screen site mockup (Home, Recipe, Explore, Search, Profile) as TSX under `src/site/` (story "Site/Maquette", in-memory navigation via `Header`). All screen layout lives in the shared `src/site/site.module.css`; inline `style` in the screens is reserved for one-off decoration and for the flex sizing of components that only accept a `style` prop (`Input`, `Select`).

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

Categories: `core/` (Button, IconButton, Input, Select, Checkbox, Tag, Card, Polaroid — instant photo with a marker-pen caption and an optional tape/staple/pin fastener, `instax`/`wide` film geometry driven by container queries), `stamps/` (`Stamp` — the brand's signature visual, 10 shapes × 9 inks, worn-ink SVG filter with a per-country deterministic seed (`worn`: true/"light" default, "heavy" adds a ghost double-strike, false = clean), always carries a country motif: `motifs.tsx` line-art library first, then the country's map silhouette if the opt-in `@atlas-gourmand/ui/country-maps` entry is imported (mapsicon-derived, attribution in readme, regenerate via `scripts/generate-country-maps.mjs`), else compass rose. Texts are size-fitted and `textLength`-clamped inside the borders; the site name never appears on a stamp), `recipe/` (RecipeCard, PortionCalculator, IngredientList, StoryCard — a handwritten note torn from the journal: torn `clip-path` edges, an SVG crumple filter and a ruled background the story's line-height locks onto, all seeded deterministically from title + place, with an optional fastener — + pure-logic `scaling.ts`), `explore/` (FilterChips, ExplorerBadge, ShoppingList).

New public components must be exported from `packages/ui/src/index.ts` and get a story.

### Portion scaling logic

`packages/ui/src/components/recipe/scaling.ts` is pure logic exporting `scaleQty(qty, unit, servings, baseServings)`, used by `PortionCalculator`/`IngredientList` to rescale ingredient quantities with French-locale-aware "intelligent rounding" (fraction glyphs ¼ ⅓ ½ ⅔ ¾, egg-count heuristics, unit pluralization, g→kg / ml→l crossover at 1000). Covered by `scaling.test.ts`. When touching ingredient math, this is the single place the rounding rules live — don't reimplement scaling elsewhere.

### Icons

`lucide-react` (dependency of `apps/storybook` only — `packages/ui` takes icons as `ReactNode` props). Always render through the `Icon` wrapper (`apps/storybook/src/icons.tsx`) which fixes stroke width at 1.75 to match the brand's "pen line" look. Don't change the stroke width.

## Content & brand rules (enforced in code, not just docs)

These aren't optional style suggestions — stories and existing TSX encode them, so violating them is a correctness bug for this repo:

- French, **tutoiement** (informal "tu"), first-person explorer voice in recipe stories.
- Dish names stay in their original language with correct diacritics (e.g. _Phở bò_), French description below.
- Sentence case everywhere except stamps/small labels, which are UPPERCASE with `--tracking-stamp`/`--tracking-label` letter-spacing.
- No emoji, ever — iconography comes only from lucide-react at stroke 1.75.
- At most one primary (`--visa-red`) button per view.
- No pure white/black, no color gradients, no colored shadows, no transparency/blur (paper is opaque). Two documented exceptions, both photoreal material on objects « pasted into the journal » — never extend either to UI surfaces: the fasteners shared by `Polaroid` and `StoryCard` (translucent tape, subtle metal/plastic sheen, soft neutral drop shadows), and `StoryCard`'s paper crumple (an `feTurbulence` relief lit at a grazing angle, multiplied over the sheet; it drops out under `prefers-contrast: more`).
- Tilt (`--tilt-1..3`, −3° to 2°) is reserved for "pasted into the journal" objects (stamps, polaroids, post-its) — never applied to functional UI chrome.
- ESLint disables `react/no-unescaped-entities` on purpose: French apostrophes belong in JSX text.
