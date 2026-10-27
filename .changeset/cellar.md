---
"@atlas-gourmand/ui": minor
---

New components for « L'encyclopédie », the site's sheets on the ingredients and utensils its recipes call for: `RangeMap`, `CatalogCard`, `AddressBook`, `RecipeMention` and `Carousel`, plus two extensions to `IngredientList` and `ShoppingList`.

`RangeMap` shows where something comes from and where it lives — a herb's wild range, the lands that grow it, the country a utensil is used in every day. It is the map sheet of `AtlasMap` and `Waypoint`, washed with **areas** drawn loosely in degrees (`MapArea`: an id, a French label, an ink, 8 to 16 `[lon, lat]` points). A range is not a list of countries: the wash spills over borders and onto the sea, its edge is a blur — an `feGaussianBlur` divided by the camera scale, the same soft edge at any zoom — and it is laid over the countries **and** the graticule, so inside an area the borders and the grid only show through faintly. It is the one layer drawn over the graticule. Default inks by position: green (origin), then teal, rust, purple. The legend under the sheet names every area; `frame="fit"` (default) opens a window around them, `frame="world"` keeps the whole-world crop. `MapCanvas` takes the same `areas`, and `areaPath()` draws the closed, cornerless outline.

`CatalogCard` is the explorer's record of something collected: printed field names, handwritten values (`latin` sets a scientific name in italic serif, `lang` marks a value that isn't French). `variant="label"` is the flat technical sheet with a double ink rule, set under a botanical drawing; `variant="bristol"` is a cabinet-of-curiosities inventory card — blue ruling under a red header rule, the handwriting locked onto it — pasted into the journal with a tilt drawn from the seed.

`AddressBook` lists partner offers as the journal's address book, bound with a wire spiral (token colors painted through mask tiles). Each `PartnerOffer` gives the shop, the product, the delivery, a small capital label for its kind, the price — handwritten, formatted in French — and a link out, always a secondary button opening a new tab. A paid link (the default) carries the « partenaire » label and `rel="sponsored"`, and a disclosure sentence sits at the foot as soon as one does.

`RecipeMention` cites a recipe from another page: no stamp, the country in small capitals, the dish in its own language, and one line on the role the ingredient or the utensil plays in it.

`Carousel` scrolls cards sideways: the first card rests on the left edge, the last on the right, the ones between are centered; arrows level with the cards disappear at either end, dots sit beneath (the position is announced in words), the scrollbar is hidden and the strip fades out on the side that still has cards. No autoplay; smooth scrolling yields to `prefers-reduced-motion`. `stacked` turns it into a plain column — the screen decides.

`IngredientList` gains `foodstuffLink(ref)`, which turns a plain line's name into a link (or a button) to the foodstuff's sheet. `ShoppingList` gains `onOpen` and `openable`: an arrow on the lines whose foodstuff has a sheet, opening it where its addresses are. The `DEMO_PANTRY` fixture splits « coriandre & basilic thaï » into `cilantro` and `thai-basil`.

New exports: `RangeMap`, `CatalogCard`, `AddressBook`, `RecipeMention`, `Carousel`, and the types `RangeMapProps`, `RangeMapFrame`, `MapArea`, `CatalogCardProps`, `CatalogCardVariant`, `CatalogRow`, `AddressBookProps`, `PartnerOffer`, `RecipeMentionProps`, `CarouselProps`, `FoodstuffLink`.

The mockup gains « L'encyclopédie »: an index with two tabs (Ingrédients, Ustensiles) filtered by family or use, eight ingredient sheets — old botanical plates, botany or how it's made, range map, kitchen and practical notes, the explorer's note, « Dans le carnet », where to find it, add to the list, address book — and six utensil sheets with their taped semi-technical sketch and bristol inventory card. The recipe page links its foodstuffs and lists its utensils with a « si tu n'en as pas »; the Search screen now filters for real and brings up the encyclopedia's sheets; four recipes join the demo dataset (recaíto, chadon beni sauce, larb kai, som tam).
