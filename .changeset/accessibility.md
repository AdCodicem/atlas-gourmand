---
"@atlas-gourmand/tokens": minor
"@atlas-gourmand/ui": minor
---

An accessibility pass to WCAG 2.2 AA, and « Affichage accessible », an accessible display the reader can turn on.

**The default, fixed for everyone.** The focus ring is opaque passport blue (`--focus-ring`, at `--focus-ring-width`): the translucent one fell to 1.5:1, and it was a transparency the brand forbids anyway. `Input` and `Select` keep it on focus, with the darker border on top. Muted text is a shade darker (`--ink-500` `#746853`, 4.7:1 on the page). Words in a visa ink use its new **text ink** (`--visa-*-text`, three points darker, ≥ 4.5:1 on the paper and on the ink's own soft tint), while stamps keep the stamp inks. Placeholders and checked lines are muted, no longer faded: `--ink-300` is for rules only. Links use the blue text ink.

**Names that say what they show.** An `IngredientList` alternative is named by its own words (« Sans poisson : 3 c. à s. sauce soja claire – … », no longer « Prendre : … »), and a removed line adds « (retiré) » for screen readers. `TimerDial`'s steps are « −15 min », « +1 min ». A pin of `AtlasMap` no longer repeats its country (« Maroc, Maroc »), and its hit area reaches 24 px. `BasketButton` says « Liste de courses, 3 lignes » / « , vide »; its dot, a counter, carries `data-a11y-counter`. `Input` and `Select` warn in development when they have neither a `label` nor an `aria-label`; they now tie the label with `htmlFor` and the `hint` with `aria-describedby` (the root is a `div`, no longer a `label`). `FacetTree` says « partly ticked » through the native `indeterminate`.

**Keyboard.** `SearchSuggestions` moves with the arrows (Home/End, ArrowUp from the first line or Escape calls the new `onBack`), and `summarizeSuggestions(groups)` gives the sentence a host announces. Scripted motion (`Carousel`, `AisleArranger`) asks `prefersReducedMotion()`. The stamp's landing and the cards' lift stop under `prefers-reduced-motion`.

**« Affichage accessible ».** Four settings, each an attribute on `<html>`, each also following the system's own preference with no script:

- `data-contrast="more"` (also under `prefers-contrast: more`): lighter kraft, muted text in dark ink, visa inks at L 38 %, so text reads at 7:1. Rules reach 3:1, and the focus ring is 3 px of ink on a paper halo.
- `data-textures="off"` (also under `prefers-contrast: more`): crumples, folds, yellowing and sepia drop out, and `--tilt-scale: 0` lays every pasted object straight.
- `data-motion="reduce"`: no animation, no transition.
- `data-hand="off"`: `--font-hand` becomes the body face.

The tokens live in the new `@atlas-gourmand/tokens/accessible.css`, imported by `index.css`. New exports: `applyDisplayPrefs`, `readDisplayPrefs`, `isFullyAccessible`, `prefersReducedMotion`, `DEFAULT_DISPLAY`, `DISPLAY_ATTRIBUTES` and the type `DisplayPrefs`. Every tilt now goes through `--tilt-scale`.

**Also:** `Checkbox` gains `disabled` and `hint`. `UnitConverter` gains `titleAs` (its title's heading level). Under Windows' forced colors, ticked boxes, pressed pills, selected tags and a ringing timer redraw their state in system colors.

The mockup gains a skip link and heading focus plus `document.title` on every navigation. Its in-memory navigation is now buttons with `aria-current`. The cooking mode gets a `main` and an `h1`. A header switch and a « Ton affichage » section in « Ton carnet » control the four settings. In Storybook, every story is wrapped in `lang="fr"`, the toolbar gets a « Display » switch, axe runs on every story in both displays (AAA contrast under the accessible one), `eslint-plugin-jsx-a11y` runs in strict mode, and play functions walk the keyboard routes.
