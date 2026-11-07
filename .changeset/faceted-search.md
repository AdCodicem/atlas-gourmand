---
"@atlas-gourmand/ui": minor
---

A faceted search: a pure engine and the components that show it.

`facets.ts` filters by facets — OR inside a facet, AND across facets, and AND inside a facet in `all` mode (a diet, required ingredients) — and counts what ticking each value would show (`countValues`), against the other facets for an OR facet, against everything already ticked for an AND one. It lists what to untick when nothing passes (`relaxations`), tallies the values the results share (`tally`), folds case and diacritics (`foldText`), and ticks values of a nested facet while keeping the selection short (`toggleTreeValue`: every child ticked ticks the parent, unticking a child of a ticked parent keeps its siblings). It knows nothing of recipes: the site says what a facet is.

The components: `FacetPanel` (a foldable facet of the search column, its own « Effacer », a badge when folded), `FacetOptions` (checkboxes or pills with their counts — a value leading nowhere folds away instead of greying out, the box just clicked held still on screen), `FacetTree` (continent › country › region, « partly » ticked through a descendant), `TermFacet` (terms to require or rule out, « avec » / « sans », with autocomplete and the results' most frequent terms), `ActiveFilters` (tags grouped by facet, joined by « ET » or « OU »), `SortMenu` (a sort button opening a menu of orders with their signs), `SearchSuggestions` (filters suggested as you type, closed by a « Recherche avancée » line to the full search — `filters`), `InfoTip` (a « (i) » explaining a choice), and `FacetMap` (the map sheet as a vignette: the countries kept tinted, the regions pinned, the camera easing onto them).

`RecipeCard` takes `lang` for its title, `native` and `nativeLang` for the dish's own script under it (« 비빔밥 »), and `meta` for a line its page writes.
