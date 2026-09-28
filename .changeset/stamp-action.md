---
"@atlas-gourmand/ui": minor
---

New `StampAction` component — the stamp you earn, instead of the one you're handed in advance.

It's the last block of a recipe page. As long as the dish hasn't been cooked, the journal's slot stays empty — a dotted rectangle laid right on the page — and the prompt takes the space beside it: « Tu l'as faite ? » and the **Tamponner mon carnet** button. On click, the prompt withdraws while the country's stamp comes down at a slant, slams into the slot (`heavy` wear, ghost double strike) and straightens up, the sheet absorbing the blow; the date is then written by hand right beside it, « goûtée le 4 septembre 2026 ». The gesture can't be undone: a journal can't be un-stamped, the button never comes back, and reopening an already stamped recipe shows the stamp in place without replaying the strike. Under `prefers-reduced-motion`, the stamp fades in, with no slam or jolt.

The empty slot and the stamp share the same grid cell: it's the stamp itself, rendered but invisible, that hollows out the gap at its own size — so the strike moves nothing around it. Nothing frames the block: a frame would make it one more card, and the slot's dotted outline already says that something is missing. It follows its container, never the screen: under 420px wide, the slot moves above the prompt.

It can be driven both ways: left to itself it keeps its own state (`onStamp` alone), or the screen takes the helm (`stamped` + `onStamp`) — that wiring is what lets the same gesture feed the profile's journal. The stamp takes `countryCode`, `country` and `region`, like a `Stamp`; `prompt`, `label`, `note`, `icon`, `size`, `ink` and `shape` cover the rest.

**Brand rule**: a recipe carrying this block **shows no other stamp**, starting with its header — a stamp already sitting at the top of the page would drain the gesture of its meaning. The stamp of course stays on the listing cards, where it _situates_ the recipe instead of validating it; for that, `RecipeCard` gains a `cooked` prop, which adds the handwritten « fait ! » mention in the corner of the sketch the stamp leaves free. And the stamp itself still carries neither date nor mention: the date is an annotation written _beside_ it.

New exports: `StampAction`, `StampActionProps`.

In the mockup, the recipe page loses the stamp in its header and gains the block that closes its reading column, below the steps; the stamp you land travels up to the **Ton carnet** screen, which increments its counters, updates the country's badge and opens a **Derniers tampons** section — and marks the recipe « fait ! » on the Home, Search and profile cards.
