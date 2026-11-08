---
"@atlas-gourmand/ui": minor
---

`Tag` takes an `icon`, drawn before its words and sized to its text: the design system's rule is now that every tag carries one, the sign of the notion it names. `RecipeCard`'s `tags` and `FilterChips`' options pass theirs through (`{ label, ink, icon }`).

The place signs move into the package, one table for every place: `ZONE_OUTLINES` (the world zones' outlines `ShelfSign` already drew) and `COUNTRY_OUTLINES` (each recipe country's), both exported, so the aisles and the search's place tree draw a place the same way.

The « Inde » world zone becomes « Asie du Sud » (`south-asia`), its outline retraced from India, Pakistan, Nepal, Bangladesh and Bhutan merged.

The world zones follow a French store's world shelves more closely: `maghreb` leaves « Moyen-Orient », `caribbean` (outline: Cuba) leaves « Mexique et Amérique centrale », and `central-asia` (« Asie centrale et Caucase ») and `oceania` (« Océanie », Polynesia included) are new — each with its outline. `scripts/trace-outline.mjs` traces a place's outline from the world map at a chosen level of detail, with a preview sheet.
