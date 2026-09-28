---
"@atlas-gourmand/ui": minor
---

`StoryCard` becomes what it tells: a handwritten note on a sheet torn from the journal, in place of the rounded dotted panel. Three layers — the drop shadow follows the cut, the paper carries the torn edge, the crumple is multiplied on top.

The **torn edge** is a computed `clip-path`: the teeth's position is a percentage along the edge, their bite is in pixels — so they stretch with the note's width, never their depth. The left edge bites harder: that's where the page left the journal. The **crumple** (`crumple`) is an SVG filter: an `feTurbulence` relief — `turbulence` rather than `fractalNoise`, because its zero crossings are precisely what form the ridges of the creases — lit at a grazing angle, then multiplied over the sheet. `true`/`"light"` by default, `"heavy"` for a sheet handled many times over, `false` for smooth paper; it fades out under `prefers-contrast: more`. It's the library's second documented material exception, after the `Polaroid`'s fasteners: the material of an object laid in the journal, never a UI surface.

The story is now written **by hand** (Patrick Hand) and sits on a **ruling** that runs from one torn edge to the other — the text's line height is the pitch of the rules, so every line falls exactly on a rule, signature included. `hand={false}` switches back to Lora italic for long stories, without breaking the alignment.

Like the `Polaroid`, it's a pasted object: `tilt` tilts it (by default a deterministic tilt ≤ 1.2°, `0` lays the sheet straight) and `attach` fastens it — `tape`, `staple` or `pin`, with `attachAt`, `attachInk`, `attachFinish` and `attachAngle`. Tear, creases, tilt and the fastener's angle all derive from a seed drawn from the title and the place: the same note always crumples the same way, never any randomness from one render to the next.

Internally, the fasteners move out of `Polaroid` into `core/attach.tsx` + `attach.module.css`, shared by both components: their whole geometry derives from `--att-unit`, the drawing unit the host sets (the film millimeter, a fluid value for the note). The deterministic seeding helpers (`hashStr`, `jitter`, `seededRandom`) are gathered in `src/seed.ts`, where `Stamp` draws its own from as well. The `Polaroid`'s and the stamps' rendering is unchanged.
