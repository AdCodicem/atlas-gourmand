---
"@atlas-gourmand/ui": patch
---

Stamp ink wear now also applies to the custom symbol passed as `children`: until now it was rendered outside the SVG, so it stayed crisp and perfectly centered in the middle of a worn stamp. It now gets the same filter (same seed, same settings, grain and bleed brought back to the stamp's pixel scale) and, with `worn="heavy"`, the ghost double strike.
