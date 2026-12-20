# 16. A country's subdivisions, and a recipe's terroir as a wash

Date: 2026-12-20

## Status

Accepted.

## Context

The flamiche au maroilles brought the journal's first French recipe, and its place, the Avesnois,
is neither a town nor an administrative unit: a terroir, looser and older than the map's
divisions. Until then a recipe stood in its country, then in a `regionId` that was sometimes a town
(Hanoi, Fez) and sometimes an area (the Isan, Minas Gerais), and the map, the search's tree and
the waypoint treated both alike: a pin. France, the journal's home, needed more than a pin under
its country: readers know its regions and departments and look for a recipe there. The overseas
regions were part of France's outline on the world map, so a recipe from Guadeloupe would have been
grouped with Paris, and France's middle recipe could have fallen in the Caribbean.

## Decision

We will detail a country below its own rung by its administrative subdivisions, and draw a
recipe's terroir as a wash, never as a filter.

- **The subdivisions**: France › its 13 metropolitan regions › its 96 departments, keyed by their
  ISO 3166-2 codes (`FR-HDF`, `FR-59`; Corsica `FR-20R`), named in the reader's language by the
  content (« Bretagne », “Brittany”), whose spelling wins over the dataset's. The geometry comes
  from Natural Earth 1:10m admin-1 (public domain) through `scripts/generate-subdivisions.mjs`:
  only the inner boundaries, simplified along the borders two departments share, sorted by rung
  (between two regions, between two departments of a region); the regions merge their
  departments. The coast stays the world map's 1:50m, and the lines are clipped to it. The data is
  opt-in, by country, like the outlines (`@atlas-gourmand/ui/subdivisions`): detailing another
  country is generating its data.
- **The overseas regions are countries of their own on the map** (Guadeloupe `GP`, Martinique
  `MQ`, French Guiana `GF`, Réunion `RE`, Mayotte `YT`): the world map's generator splits them out
  of France's outline; they sit under their own culinary zone, at a country's rung everywhere, the
  map included, and France keeps its metropolitan territory under Europe. A recipe from one of them
  carries its own code; the search writes « France » beside it, and its stamp prints its name with
  « FRANCE » under it.
- **Where they show**: the world map walks a detailed country country › region › department ›
  recipes, one rung per click, its boundaries drawn at every one — a department's finer than a
  region's, a region's finer than a border between countries; a recipe's waypoint draws them, no
  department tinted, the page carrying the few lines in its frame (`waypointBorders`); the search's
  tree nests zone › country › region › department for a detailed country (`s:FR-HDF`,
  `s:FR-59`), the other countries keeping their `regionId`s; each region and department has an
  explore page at a hierarchical address (`/fr/explorer/france/hauts-de-france/nord`, a slug per
  language), in the mockup and the address table first; the site serves them with M05, indexed once
  they hold a recipe.
- **A recipe in a detailed country names its department** (`subdivision`, ISO 3166-2); its region
  follows. A test checks its pin falls inside.
- **The terroir stays the recipe's place** — its pin, its stamp (« AVESNOIS »), its story, its
  `regionId` — and is never a node of the tree nor a facet. When the place is an area rather than a
  town, its outline (8 to 16 points, `TERROIRS`) is researched for the recipe from sources that draw
  it (a regional park's perimeter, a protected designation's area, a province's limits), justified
  in its research record (« Terroir »), and washed in the recipe's ink: on the world map from its
  country's rung down, and on its waypoint, which then frames the terroir whole. A town stays a pin
  alone.

## Consequences

- France reads as readers know it, and the mechanism holds for any country: its subdivisions'
  data, their names in the text modules, and a line in `DETAILED_COUNTRIES`.
- The subdivisions weigh about 50 KB, opt-in: the mockup imports them, the site's recipe pages carry
  only the lines their vignette shows, and no page's script imports a map.
- The world map's file changed: France lost its overseas regions, and the borders of Brazil and
  Suriname moved a hair with French Guiana's tolerance.
- Department borders on a 1:50m coast: lines stop at the coast or a little short of it, and a
  department filling the sheet shows a coarse coastline — the region's rung frames no tighter than a
  sixth of its country for that reason.
- Every recipe whose place is an area needs a researched outline, and `/add-recipe` asks for it;
  the recipes before this decision were caught up (the Avesnois, the Isan, Minas Gerais, Luang
  Namtha).
- A terroir isn't searchable: a reader looking for the Avesnois finds the Nord, and the recipe's
  page names its terroir.
