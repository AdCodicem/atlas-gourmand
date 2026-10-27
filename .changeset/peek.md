---
"@atlas-gourmand/ui": minor
---

New `Peek` component — a quick look at something that has its own page, without leaving the one being read — and two extensions to `IngredientList` and `ShoppingList` that use it.

`Peek` wraps a word. The word is underlined in dotted, faded ink and followed by a small **sign**: a little card for what has a sheet in the encyclopedia (a foodstuff, a utensil), a **mortar and pestle** for `kind="preparation"` — a base recipe another recipe calls for as an ingredient, made rather than bought. Stopping on the word pulls a ruled index card out of the file, the paper of the bristol `CatalogCard`: where it comes from and its number (`heading`, `reference`), a **flat** thumbnail (`image`, or the striped « [croquis : …] » placeholder), the name in its own language, the page's lede, two or three printed field names answered by hand (`rows`), and one foot link — « Voir la fiche », « Voir la recette » for a preparation. The card takes a tilt drawn from the name, so a given card always leans the same way.

The answers are meant to be **written for the card** — a few words, a line or two, « la coriandre, en doublant la dose » — not lifted from the page.

Behavior: with a mouse the card comes out after a third of a second of hover and stays while the pointer travels onto it, and a click on the word still goes to the page (`href`, `onOpen`); with a keyboard it opens on focus, Tab goes on into its link and Escape puts it back; under a finger the first tap takes the card out and its link goes to the page. One card is out at a time; pressing elsewhere or scrolling puts it back. It sits above the word when there is room, below otherwise, never off the screen. The card is laid in the top layer (Popover API), so no clipping or container ancestor traps it and it stays in the document right after its word; where the browser has no top layer it is carried to the end of `body`. It is built from spans only: it can open from a word inside a paragraph.

`variant="icon"` keeps the sign alone, for the end of a line whose name is already a control. `PeekCard` is the card without its word, to lay it on a page at rest.

The mortar and pestle is the **one icon of the design system that isn't Lucide's** — Lucide has none. It is drawn on the same 24 grid with the same 1.75 stroke.

`IngredientList`: a `FoodstuffLink` can carry a `peek` (a `PeekSheet`). The name then becomes a `Peek`, `href`/`onClick` staying the destination for the name and for the card's link.

`ShoppingList` gains `peek(ref)`: the lines it answers for end on the little card instead of the arrow — the arrow says « you are leaving this page », the card says « there is a sheet on this ». The card's link calls `onOpen(ref)` unless the sheet names its own destination. Never on the name, which checks the line.

New exports: `Peek`, `PeekCard`, and the types `PeekProps`, `PeekCardProps`, `PeekSheet`, `PeekRow`, `PeekKind`.

The mockup uses it in four places: the names of the recipe's ingredient list and of its utensils, the words of its steps, the cross-references between the encyclopedia's sheets, and the shopping list. Each sheet of the encyclopedia gains the short answers its card shows (`peek`); the data's texts cite a sheet as « [[ref|texte]] », which `site/peeks.tsx` turns into previews. The phở gains an optional line, « dấm tỏi » — the garlic vinegar of Hanoi's tables, the journal's first **preparation** (`preparations`) and a twelfth recipe.
