---
"@atlas-gourmand/ui": minor
---

The shopping list, within reach of any page: two new components, `BasketButton` and `BasketDrawer`, and `ShoppingList` lets its parent hold the checks.

`BasketButton` is the basket in the site's header. A small vermilion dot counts the basket's **lines** — one per foodstuff, whichever recipes brought it in — so the number is what the list shows once it opens. Empty, the basket stands bare; past nine the dot reads « 9+ », while the accessible name keeps the exact count (« Liste de courses (12) », « (vide) » at zero). When the count grows the dot pulses once, the stamp's landing made small — not on the first render, not on a removal, nothing under `prefers-reduced-motion`. The icon is a prop (Lucide `ShoppingBasket` in the mockup): the package still ships none.

`BasketDrawer` holds the whole `ShoppingList` — checking off, removing, « tout effacer », the quick look at the sheets — and takes all its props. It is a strip of page paper the full height of the window against its right edge, 400 px wide, the whole width on a phone, coming in with a fade and a 4 px slide. No scrim: paper is opaque, the strip stands out by its dashed edge and the shadow of paper laid down. It is a modal `<dialog>`: focus goes in and stays there, and goes back to the button on closing; Escape, the cross (« Fermer la liste ») or a press anywhere outside close it — Escape first putting back a `Peek` card a line has out. The page stops scrolling while it is open.

`ShoppingList` gains `checked`: given with `onChange`, the parent holds the checked refs, so two lists of the same basket agree and a list that unmounts — the drawer's, on closing — doesn't forget. « Tout effacer » now forgets the check marks too, as removing a line already did.

New exports: `BasketButton`, `BasketDrawer`, and the types `BasketButtonProps`, `BasketDrawerProps`.

The mockup's header basket now opens the drawer over any screen, and changing screen puts it away; the profile's list and the drawer share the basket and its checks. The recipe's « Mettre … dans la liste » button takes the basket icon too.
