# 17. Load once hydrated what several pages share

Date: 2026-12-20

## Status

Accepted

## Context

ADR 0013 delivers a page's content with the page: its loader builds its slice at build time, its
HTML and its `.data` carry it, and no content reaches the client bundle. A page that draws a few
countries carries their outlines the same way: a recipe's waypoint the dozen its vignette frames
(`waypointOutlines`), a sheet's range map those its frame shows (`rangeMapOutlines`); no page's
script imports a map.

M05 brings what is heavy and the same on several pages:

- **The world map's outlines and France's subdivisions.** The map page walks the 234 countries and
  overseas regions down to France's departments, the home draws the world, and the search's « Pays
  et région » a `FacetMap` whose camera travels across it. The outlines weigh 184 KB as JSON (76 KB
  gzipped), the subdivisions 51 KB (21 KB gzipped). Carried as a waypoint's are, they would travel
  twice on each of those pages — as SVG paths in its HTML and in its data —, as they already do on
  the one sheet framed on the world: the culantro's French page weighs 467 KB of HTML (184 KB
  gzipped) and 230 KB of `.data` (#126).
- **The header's search suggestions**, on every page: what the typed words could mean — an
  ingredient, a protein, a place, a course, a recipe — and what picking it would show, built from
  what the search page shows: the published recipes' facets and words, the pantry's names, the
  places. Carried by each page, every page's HTML and data would hold the search's slice for a field
  most readers never open.

The site is static (ADR 0002): no server answers a query, only files do. Its content security policy
lets a page fetch from its own origin (`connect-src 'self'`, ADR 0010); `/assets/*`, Vite's files
named by their hash, answer immutable; a page's `.data` is a file any page of the site can read. The
maps read their geography from module registries that importing an opt-in entry fills
(`@atlas-gourmand/ui/world-map`, `@atlas-gourmand/ui/subdivisions`), during a render: a map mounted
before its registry is filled never draws it.

## Decision

We will fetch, once a page is hydrated, what is heavy and the same on several pages and isn't what
the page shows first. What a page shows first still travels with it (ADR 0013).

- **From the site, once per visit**: from a file the build wrote — a hashed asset under `/assets/`,
  or a page's own prerendered `.data` —, never from another origin and never a script; kept in
  memory for the visit. `connect-src 'self'` is unchanged, and no inline script is added.
- **The world map's outlines and France's subdivisions become data files.** The generators write
  them as JSON; the opt-in entries import them, so the mockup, the loaders and the tests read them
  as before; the site's client asks for them by address (`?url`), so Vite copies each into
  `/assets/` under its hash, and no outline reaches a script.
- **The registries become observable.** A map reads them through a hook (on `useSyncExternalStore`)
  whose server snapshot is empty — the prerender imports the world-map entry for its loaders, and a
  map that read it there would write the world into its HTML, then mismatch on hydration —, and
  everything it derives from them follows: the outlines, a country's frame and continent, a
  subdivision's frame and boundaries.
- **The first map that needs a file fetches it.** The app hands the files' addresses down
  (`MapDataProvider`); a map that draws from a registry asks for its file when it mounts, and every
  map mounted then or later draws from it. Until it arrives, a map draws its paper, its graticule,
  its folds and its pins, which the projection places without an outline.
- **What a page draws of its own still travels with it**: a recipe's waypoint and a sheet's range
  map framed around its areas carry the few outlines and boundaries they draw. A range map framed on
  the world draws from the registry.
- **The header's suggestions read the search page's own data.** On the field's first focus, the
  header reads the search page's prerendered `.data` (`/fr/recherche.data`), through the router, as
  a client navigation to that page would; on the search page, the page's own slice. It builds its
  suggestions from that slice with the search's engine — code in the frame's script, its data the
  search page's. Until the data arrives, and while nothing is typed, the list offers « Recherche
  avancée » alone, a link to the search page. Nothing is added to any other page.

## Consequences

- The pages that draw the world, and every page's header, weigh their own content alone: the
  outlines download once per visit, the first time a map needs them; the suggestions the first time
  a reader focuses the field.
- A client fetch path, with its waiting state: a map without its outlines for a moment, a suggestion
  list that waits for its data. A fetch that fails — offline, or a page opened before a release
  whose file is gone — leaves the map as it was, its pins in place, and the list on « Recherche
  avancée »; the next map, or the next focus, asks again.
- The outlines leave the HTML of the pages that draw the world; what a crawler reads there — the
  pins' labels, the lists of recipes — doesn't change.
- A hashed file's address changes only when its bytes do: a release that doesn't regenerate the
  outlines keeps their address, and the browser keeps its copy.
- The search page's `.data` carries the root's words, as every page's does: the header downloads
  them once more with the slice. What the search page lists is what the header suggests, and the
  suggestions grow with the published recipes as the search page does.
- What the suggestions write in another script brings its face (#62): the search's slice names the
  scripts it writes, and the header links their stylesheets once it shows them.
- `AtlasMap`, `FacetMap`, a `RangeMap` or a `Waypoint` without `outlines` read the registries
  through the hook; a server render never draws from them; the mockup's stories still fill them by
  importing the entries.
- `pnpm test:build` checks that no outline reaches a script, nor the HTML and data of a page that
  draws the world, and that the files are under `/assets/`, by hash; `pnpm test:site`, that the maps
  draw their outlines once hydrated, that a page asks for neither file nor the search's data until
  it needs them, and that no request leaves the site.
- ADR 0013's rejected alternative — fetching a page's content as JSON at run time — stays rejected
  for a page's own content.

## Rejected alternatives

- **Carry the outlines with each page, as a waypoint's are**: the world's 184 KB of JSON in the data
  of the map page, the home and the search, and again as paths in their HTML.
- **A lazily imported script** (`import()` of the world-map entry): the outlines would be a script
  the browser compiles rather than data it parses, and a chunk the build's check — no outline in a
  script — would have to excuse.
- **Coarser outlines for a world frame** (Natural Earth 1:110m): a second dataset to generate and
  keep in step with the 1:50m's borders, still carried by each page.
- **A suggestions index of its own**, built as an asset: a second form of the search page's slice,
  kept in step by the build, when the page's `.data` already holds it.
- **The suggestions in every page**: every page's HTML and data would carry the search's slice.
