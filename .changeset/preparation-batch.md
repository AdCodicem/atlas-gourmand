---
"@atlas-gourmand/ui": minor
---

`addToBasket` learns that a **preparation is made, not bought**.

A preparation is a base recipe another recipe calls for as an ingredient — a condiment, a paste, a broth made ahead. `BasketOptions` gains `preparations`, a `Record<ref, Batch>`; a `Batch` is one making: `items` (what it takes, as its own recipe writes it) and an optional `yield` (what it gives, « 250 ml »).

A line whose `ref` is in `preparations` leaves no line of its own in the basket. What its batches take is poured in its place and adds up with the rest, by `ref` like everything else.

- **Whole batches.** Nobody makes two spoonfuls of garlic vinegar: 2 c. à s. of a 250 ml jar pours the whole jar. A second batch comes only when the line, scaled to the servings, asks for more than the first gives.
- **Measured against the yield.** The line is compared to `yield` through `convert()`. Here a spoon is a volume, because it is compared to the jar and never summed — the basket's own lines still keep spoons and milliliters apart. Without a `yield`, or when the two don't compare (a line counted by the piece, a mass against a volume), the line calls for one batch.
- **Every add pours its own.** Going back over the recipe pours the batch again, like any other quantity; removing a line stays the escape hatch.
- A preparation made of another is poured down to what is bought. One that calls for itself is taken for an ordinary foodstuff rather than poured forever.

Without `preparations`, nothing changes: the line is bought like any foodstuff.

New export: the type `Batch`. The `DEMO_PANTRY` fixture gains `garlic` and `rice-vinegar`.

In the mockup, the phở's optional « dấm tỏi » now sends a jar's worth to the shopping list — ten cloves of garlic, 250 ml of rice vinegar, two chilies — and a line under the recipe's button says so. Its preview card reads « Dedans » from the same batch.
