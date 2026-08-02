# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

A **design-system skill package** for "Atlas Gourmand," a fictional world-cuisine recipe site (French-language content) styled as an explorer's travel journal (cream paper, sepia ink, visa stamps, handwritten annotations). There is no build system, no package.json, and no test suite — this is a buildless, static component library consumed two ways:

1. **As a Claude Code skill** (see `SKILL.md`) — invoked to generate on-brand HTML mocks or production React code for Atlas Gourmand.
2. **As browsable design-system source** — `.card.html` files render live component demos directly in a browser via CDN React + in-browser Babel (no bundler, no npm install).

Read `readme.md` first — it's the authoritative brand/design spec (colors, type, motion, content voice) and is written in French. `SKILL.md` is the entry point when this repo is loaded as an agent skill.

## Running / previewing

There is no dev server or build step. Open any `.card.html` or `ui_kits/site/index.html` file directly in a browser (or via a static file server) — each one is self-contained and loads its dependencies at runtime:

- `components/*/*.card.html` — per-category component demos (e.g. `components/core/core.card.html` demos Button/IconButton/Input/Select/Checkbox/Tag/Card together).
- `guidelines/*.html` — single-purpose specimen cards for tokens (colors, type, spacing, radii/shadows, brand motifs).
- `ui_kits/site/index.html` — the full interactive site mockup (5 screens: Home, Recipe, Explore, Search, Profile), navigable via the shared `Header`.

Each HTML entry point loads React 18, ReactDOM, and `@babel/standalone` from unpkg, then `assets/ds-loader.js` (`AGLoader`) fetches and Babel-transforms the needed `.jsx` files at runtime — no compilation step exists or is needed. `AGLoader.boot()` first tries to load a `_ds_bundle.js` (a possible pre-bundled artifact, not present in source) and falls back to fetching raw `.jsx` sources.

There are no lint/test/build commands to run in this repo.

## Architecture

### Token pipeline
`styles.css` is purely an `@import` manifest pulling in `tokens/*.css` in order: `fonts` → `colors` → `typography` → `spacing` → `effects` → `base`. All components and guideline pages consume these as CSS custom properties (e.g. `var(--visa-red)`, `var(--font-body)`, `var(--radius-md)`) — never hardcode colors, fonts, or spacing in component code; add/adjust a token instead.

Key token groups (see `tokens/colors.css` for the canonical set):
- **Papers/inks**: `--paper-0..3` (warm backgrounds) / `--ink-900..300` (text). Never pure white or pure black.
- **Visa inks**: `--visa-red|blue|green|purple` (+ `-soft` variants) — four stamp/accent colors matched in lightness/chroma via OKLCH. `--visa-red` is the sole primary accent (`--accent`).
- Semantic aliases (`--surface-*`, `--text-*`, `--accent*`, `--border-*`) are what components actually use — prefer these over raw `--paper-*`/`--ink-*`/`--visa-*` values when styling.

### Component package format
Every component in `components/<category>/` follows a fixed 3-file (sometimes 4-file) pattern — when adding or editing a component, keep all files in sync:

- `Name.jsx` — the implementation. Self-contained: injects its own scoped `<style>` tag once via an `injectAgStyle(id, css)` / `inject()` guard (checks `document.getElementById(id)` first), using a `ag-<component>` class prefix. No CSS Modules, no styled-components, no external stylesheet per component.
- `Name.d.ts` — TypeScript prop types as the docstring source of truth. The leading JSDoc block on the exported interface carries an `@startingPoint section="..." subtitle="..." viewport="WxH"` annotation used by tooling that catalogs components — preserve this format when adding new components.
- `Name.prompt.md` — short usage guidance for AI-assisted generation: a minimal JSX usage snippet plus prose notes on content/voice rules specific to that component (e.g. label tone, when a variant applies).
- `category.card.html` (one per category directory, not per component) — the live demo page wiring several components from that category together; annotated with a `<!-- @dsCard group=... viewport=... subtitle=... name=... -->` comment consumed by the same cataloging tooling.

Categories: `components/core/` (Button, IconButton, Input, Select, Checkbox, Tag, Card — generic UI), `components/stamps/` (the `Stamp` visa-stamp component — the brand's signature visual, 4 shapes × 4 inks), `components/recipe/` (RecipeCard, PortionCalculator, IngredientList, StoryCard, plus pure-logic `scaling.js`), `components/explore/` (FilterChips, ExplorerBadge, ShoppingList).

### Portion scaling logic
`components/recipe/scaling.js` is pure logic (no JSX) exporting `scaleQty(qty, unit, servings, baseServings)`, used by `PortionCalculator`/`IngredientList` to rescale ingredient quantities with French-locale-aware "intelligent rounding" (e.g. fraction glyphs ¼ ⅓ ½ ⅔ ¾, egg-count heuristics, unit pluralization, g→kg / ml→l crossover at 1000). When touching ingredient math, this is the single place the rounding rules live — don't reimplement scaling elsewhere.

### UI kit (full site mockup)
`ui_kits/site/` composes the component library into a 5-screen interactive mockup, all client-routed in-memory (no router, no URLs) via a `screen` state string in the `App` component in `index.html`. `data.jsx` holds demo content; `Header.jsx` is shared chrome; each screen (`Home.jsx`, `Recipe.jsx`, `Explore.jsx`, `Search.jsx`, `Profile.jsx`) is a top-level component exposed on `window.AGScreens`. Components are loaded flat via `AGLoader.boot` with an explicit file list built in `index.html` — when adding a new component that the site mockup should use, add its path to the `FILES` array there.

### Icons
No icon library dependency. `assets/lucide.jsx` hand-copies a small subset of Lucide icon paths into a `PATHS` map and exposes `window.AGIcons.Icon` (stroke width fixed at 1.75 to match the brand's "pen line" look). To add an icon, copy its SVG path data from Lucide into `PATHS` — don't add a Lucide npm dependency or change the stroke width.

## Content & brand rules (enforced in code, not just docs)

These aren't optional style suggestions — component `.prompt.md` files and existing JSX encode them, so violating them is a correctness bug for this repo:

- French, **tutoiement** (informal "tu"), first-person explorer voice in recipe stories.
- Dish names stay in their original language with correct diacritics (e.g. *Phở bò*), French description below.
- Sentence case everywhere except stamps/small labels, which are UPPERCASE with `--tracking-stamp`/`--tracking-label` letter-spacing.
- No emoji, ever — iconography comes only from `assets/lucide.jsx` (`window.AGIcons.Icon`) or inline SVG copied from Lucide.
- At most one primary (`--visa-red`) button per view.
- No pure white/black, no color gradients, no colored shadows, no transparency/blur (paper is opaque).
- Tilt (`--tilt-1..3`, −3°to 2°) is reserved for "pasted into the journal" objects (stamps, polaroids, post-its) — never applied to functional UI chrome.
