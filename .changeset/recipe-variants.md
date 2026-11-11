---
"@atlas-gourmand/ui": minor
---

Alternatives that say why, choices kept as data, diets, and declinations.

`IngredientList` is rewritten in the margin layout: each line one continuous sentence from the left edge — the quantity, then the name — the buying criterion and the gesture written after it as a comment (« – à griller à sec »), and every alternative under its line, full width — « [sign] Type : quantité ingrédient – préparation – commentaire », the ingredient dotted-underlined, a click taking it while the recipe's own goes under the line as « La recette : … ». An optional is written « facultatif » and removed or put back with one round ×/+ button; no checkbox gutter, no radio rows. Breaking: the « sans … » radio option and the FACULTATIF micro-label are gone, and an alternative's `note` is now a buying criterion like an ingredient's.

An alternative says why it is offered — `sense` (`choice`, `fallback`, `diet`, `taste`), `label`, `comment` — and how the steps cite it (`rewrites`); an ingredient's `comment` says what the original brings. `optionIcon` draws the sign before each option. What the reader chose is plain data: `IngredientChoice`, keyed by `lineKey`, held by the parent (`choice` + `onChoiceChange`) or by the list; `defaultChoice`, `selectIngredients` and `choiceSwaps` read it.

`diets.ts`: a `Foodstuff` lists the diets it `breaks`; `dietChoice` adapts a choice to diets (the first alternative that breaks none, an optional removed when nothing saves it) and reports what can't be saved; `dietsMet` tells which diets a selection meets.

`variants.ts`: a recipe declined as what it changes to its mother — `patchList` (replace, remove, add, patch a keyed list), `declineGroups` (groups by id, lines by ref) and `declineRecipe` (fields replaced, ingredients and steps patched or replaced whole).

`RecipeCard` takes a `kicker`, a small-capitals line above its title (« Décline le phở bò »).
