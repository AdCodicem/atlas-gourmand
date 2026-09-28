---
"@atlas-gourmand/ui": minor
---

`IngredientList` accepts ingredient groups — `ingredients` now takes either a flat `Ingredient[]` list or `IngredientGroup[]` sub-preparations (`{ id, title, items, note?, defaultOpen? }` — `id` is the group's English key, the handwritten `title` is only displayed) to set apart a broth, a side sauce or a garnish for serving. Handwritten title, ingredient count (`showCounts`, default `true`) and optional collapsible groups (`collapsible`). All groups share the same `baseServings`: the `PortionCalculator` stepper rescales the whole recipe.

Ingredients can also be optional or offer alternatives. `optional` — on an ingredient or on a whole group — adds the FACULTATIF micro-label and a checkbox; unchecked, the content switches to faded ink and leaves the selection. `alternatives: [{ name, qty?, unit?, note? }]` unfolds one line per option, each with its own rescaled quantity and nuance, the choice being made with a radio dot in the same gutter as the checkboxes. An ingredient that is both optional and has alternatives gets no checkbox: « sans … » becomes the group's last option. The effective list — alternatives substituted, refusals removed — is reported through `onSelectionChange`, and `resolveIngredient(ing, pick)` is exported so the consumer can rebuild it. `Checkbox` now accepts `aria-label` for boxes with no visible text.
