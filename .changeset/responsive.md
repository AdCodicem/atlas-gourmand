---
"@atlas-gourmand/tokens": minor
"@atlas-gourmand/ui": minor
---

The design system becomes responsive, with two distinct mechanisms: **screens** react to the viewport, **components** to the width of their container.

**Tokens.** Four reference breakpoints — `--bp-xs` 480, `--bp-sm` 768, `--bp-md` 1024, `--bp-lg` 1280 (since a media query can't read a custom property, these values are still repeated literally in the `@media` rules: the tokens are their single source, and serve as-is for `matchMedia`). `--container-pad` goes from a fixed 24px to `clamp(16px, 4vw, 32px)`. The four heading sizes `--text-hero|h1|h2|h3` become fluid with `clamp()` — the upper bound reproduces the previous desktop value exactly, so nothing changes above ~1100px. Body sizes (`--text-body-*`) stay fixed: 15 and 17px read just as well on a phone.

**Components.** `RecipeCard`, `ExplorerBadge`, `IngredientList` and `Polaroid` now adapt to their container (`container-type: inline-size`) rather than to the screen: a recipe card placed in a 300px sidebar compacts even on a 1440 monitor. `Stamp` becomes fluid — `size` is a _desired_ width, capped by `max-width: 100%`, the height following through `aspect-ratio`; stamps no longer overflow a tight grid. `ExplorerBadge` drops its fixed 132px width for `width: 100%; max-width: 132px`. `Button` gains a `full` class: it's the only button allowed to wrap onto two lines, so that « Mettre ces 17 ingrédients dans la liste » fits in a narrow card. `PortionCalculator` breaks its row in two rather than squeezing the stepper. The root paddings of `Card`, `ShoppingList` and `StoryCard` follow the width (`clamp(min, %, max)`).

**Touch targets.** Under `@media (pointer: coarse)`, `Checkbox` reaches `--hit-target`, `PortionCalculator`'s ± buttons grow to 44px, and a clickable `Tag` widens its hit area to 44px through an `::after` — the pill keeps its drawn 30px.

**Fix.** `Card` composed the `className` prop incorrectly: `{...rest}` overwrote its own classes, and a card given a `className` lost all its styling. The two are now combined.

The site mockup (Home, Recipe, Explore, Search, Profile) is rebuilt on this basis: layout moved out of inline styles into a mobile-first `site.module.css`, a burger menu below 1024px, and the recipe page reordered on phones — photo, travel journal, servings and ingredients, then the steps.
