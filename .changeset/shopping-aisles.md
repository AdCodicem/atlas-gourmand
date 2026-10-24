---
"@atlas-gourmand/ui": minor
---

Shopping by aisle: the shopping list walked through the visitor's own store, from the door to the back. Two new components, `AisleRoute` and `AisleArranger`, the pure logic behind them in `aisles.ts`, and `ShelfSign` for the aisle signs Lucide lacks.

**The aisles are new — breaking for a pantry.** `Aisle` is now a French supermarket's seventeen aisles, in their usual walking order (`AISLES`, labels in `AISLE_LABELS`): `produce`, `bakery`, `meat`, `seafood`, `deli`, `dairy`, `starches`, `canned`, `world`, `sauces`, `oils`, `spices`, `baking`, `breakfast`, `drinks`, `wine`, `frozen`. `grocery` is gone: file what it held on its real aisle. `Aisle` is now exported from `aisles.ts` (same name from the package). A `Foodstuff` gains `zone?: WorldZone` — the culinary zone a world grocery files it under (`WORLD_ZONES`: Asie du Sud-Est, Asie de l'Est, Inde, Maghreb et Moyen-Orient, Afrique, Amérique du Nord, Amérique centrale, Amérique du Sud, Europe) — and `bought?: false` for what is never bought: tap water no longer enters the basket. A `BasketLine` carries the foodstuff's `zone` beside its `aisle`.

**A store's layout** (`StoreLayout`, made with `storeLayout()`): a supermarket (`kind: "classic"`) keeps the world in one aisle, « produits du monde », headed zone by zone; a world grocery (`kind: "world"`) gives each zone its own aisle and starts with its nature aisles hidden. Each store keeps its aisles' order, the aisles it hasn't (their lines go to « Autres »), the foodstuffs filed elsewhere (by `ref`, for that store only), the order of each aisle's lines, and, in a supermarket, the order of the world's zones. `walk()` lays a basket out along it; every change (`moveShelf`, `toggleShelf`, `fileLine`, `moveLine`, `setZoneOrder`…) returns a new layout.

**`AisleRoute`** shows the list along the route: a dotted pen line from an open door to a flag, through a circle per stop carrying the aisle's sign. Each aisle folds from its title. A checked line stays in its aisle, in that aisle's own « Déjà pris », folded the first time it appears; once an aisle is all checked, it folds itself and its « Déjà pris » opens for good — and it opens again if a line is unchecked, here or in the drawer. Checks are held by the parent, like the drawer's.

**`AisleArranger`** arranges a store, three ways each: dragging a grip (the row folds and follows, a dashed slot opens where it would land and the others move aside, the numbers follow), the arrow keys on a focused grip, and buttons — up and down, the eye that takes an aisle out of the store, « Changer de rayon », the backwards arrow that puts a filed foodstuff back home. Held over a folded aisle, a dragged line opens it; moving on folds it back unless it was open when the drag began.

**`ShelfSign`** draws, on Lucide's 24 grid with its 1.75 line, what Lucide hasn't: a salt shaker, a squeeze bottle, and each world zone's outline, traced from the map's Natural Earth borders and simplified to read at 20 px.

**`BasketDrawer`** gains `onShop`: « Faire les courses » under its title leads to the shopping page. The drawer itself stays a flat list.

`ShoppingList` and `AisleRoute` now write a line the same way (a shared internal piece).

New exports: `AisleRoute`, `AisleArranger`, `ShelfSign`, `AISLES`, `AISLE_LABELS`, `WORLD_ZONES`, `ZONE_LABELS`, `OTHERS`, `storeLayout`, `walk`, `standOf`, `shelfOf`, `homeShelf`, `shelfLabel`, `isZone`, `visibleShelves`, `shelvesOf`, `orderOnShelf`, `zoneGroups`, `zonedShelf`, `moveShelf`, `setShelfOrder`, `toggleShelf`, `fileLine`, `unfileLine`, `moveLine`, `setLineOrder`, `moveZone`, `setZoneOrder`, and the types `AisleRouteProps`, `AisleArrangerProps`, `ShelfSignProps`, `DrawnSign`, `Shelf`, `ShelfStop`, `Stand`, `StoreKind`, `StoreLayout`, `WorldZone`.

The mockup gets a ninth screen, « Faire les courses », reached from the drawer: three fictional stores (« Mon supermarché », « Le marché du samedi », « L'épicerie asiatique »), the list walked through the one picked, and « Ranger mes rayons » to arrange it. The stores' layouts live in `App` with the basket, for the visit.
