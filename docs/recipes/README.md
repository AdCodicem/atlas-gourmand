# Recipe research records

One record per recipe of the journal, `<id>.md` (the recipe's canonical id): how its traditional
version was found — the sources, local first, compared line by line — and what came of their
disagreements (the alternatives, the proposed variations). The record keeps that reference version
whole, then says how the page's default adapts it for a French palate, without straying from it,
and how each adaptation stays one click away. Its « Terroir » says whether the recipe's place is an area or a town and, for an area,
where its outline (8 to 16 points) comes from (ADR 0016). It also holds the facts the page's story reports (« Faits du récit », ADR 0014), each with its
sources: the page never cites one. When the maintainer's own recipe is the base, the
record lists its gaps from the traditional version and what was decided. Its « Consignes » list what
the maintainer asked of the recipe; a mother's also hold the family's — whichever member they were
given on — and what became of each in every declination, so that a variation written later starts
from them.

**The records are written in French**, an exception to the repository's American English (CLAUDE.md,
« Language »): the maintainer validates them beside the recipe's French draft. Quotes keep their
language with a French translation; ids and refs stay English.

The records are written by the `/add-recipe` skill with the recipe's code, on its branch
(`feat/recipe-<id>`); the method is `.claude/skills/add-recipe/references/research.md`, the template
`references/record.md`. Nothing on the site or in the mockup reads them.

A record states what the recipe is: when a decision changes, update it with the recipe.

Recipes written before the records existed (the phở family) have none; they aren't re-audited. One
of them whose place is an area has a record holding its « Terroir » alone (`som-tam.md`): every
terroir washed on the map is justified in a record (ADR 0016).
