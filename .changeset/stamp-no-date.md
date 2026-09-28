---
"@atlas-gourmand/ui": minor
---

Stamps no longer carry a date or a customs notation: the `date` and `mention` props are removed from `Stamp` (and `date` from `ExplorerBadge`). A stamp is now limited to the country name, the region, the visa code and the stamp number — the freed space goes to the country motif, which becomes the dominant element of every shape (+13 % to +72 % of area depending on the shape, ~+40 % on average; only the triangle and the diamond remain constrained by their geometry).

The compositions have been rebalanced accordingly: on `hex` and `octagon` the country name moves onto the top arc (as on `round` and `oval`) and the motif fills the whole center; the text column of `rect` tightens to the right and re-centers vertically; `trapezoid`, `postage` and `banner` get their top band back; `banner`'s viewBox loses the empty strip at the bottom. On `rect`, the stamp number — until now an alternative to the date — is always shown.
