---
"@atlas-gourmand/ui": minor
"@atlas-gourmand/tokens": minor
---

New `CutGauge` component, a `technique` kind for `Peek`, and graph-paper tokens — for « Les gestes », the encyclopedia's new tab of cooking techniques.

`CutGauge` draws a cut as a workshop sketch, **always life size**: one millimeter of the cut is one CSS millimeter (`CUT_MM`), so a brunoise and a mirepoix compare wherever they are drawn. A host narrower than the piece cuts it with its edge, it never shrinks; `cutGaugeSize()` gives the drawing's size in px for a host that has to decide (a tile that goes two columns wide). Four shapes — `cube`, `stick`, `plate`, `bevel` — measured in millimeters, a value or a `[min, max]` range (`section`, `length`, `thickness`, a bevel's `angle`). The cut face is hatched, as a section is drawn; a stick shows its face and its side, a plate its face and its edge, tied by two dashed projection lines. The dimensions are written by hand (Patrick Hand, 17px), the width below and the height on the right: a range by its upper bound, approximate (« ≈ 5 cm », `formatCutMeasure()`), the smallest piece dashed inside the largest when there is room to see it. `dimensions={false}` keeps the piece alone for a thumbnail or a comparison plate. The gauge draws no ground of its own: the host lays the graph paper.

`Peek` gains `kind="technique"`, signed by a knife slicing (lucide's `slice`, drawn inline at the pen stroke), and a `visual` slot that takes a drawing in place of the thumbnail — a cut's gauge, life size on graph paper in the square frame, or across the card's full width with `visualWide`, the card widening to hold a julienne with its dimensions.

Tokens: `--texture-graph`, `--graph-ink` and `--graph-step` — a 5 mm grid of hard-stop rules in passport blue, the bristol's ruling, set as `background-image` with `background-size: var(--graph-step) var(--graph-step)`.

The mockup: « Le cellier » becomes « L'encyclopédie », and gains a third tab, « Gestes » — seventeen sheets (nine cuts, five ways of cooking, an emulsion, the mortar, maceration) in five sections reached by floating anchors, the Couper section opening on a plate of every cut side by side. Each sheet sets the cut's gauge or a sketch of the gesture above the explorer's bristol card, then the gesture step by step and its common mistake, the tools (linked to their sheets), its names in other kitchens, the explorer's note and the recipes that ask for it. The phở lists its gestures above its steps, and its steps cite them as previews.
