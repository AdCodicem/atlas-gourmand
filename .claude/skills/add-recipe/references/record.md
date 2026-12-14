# The research record

One per recipe, `docs/recipes/<id>.md` (the recipe's canonical id), written in American English
like every doc in the repository. Quotes keep their language and script, followed by their
translation. Versioned with the recipe's code — written on `feat/recipe-<id>`, left uncommitted
with the rest — and never shown on the site. It is what the draft's « Version et sources »
summarizes; the method is research.md's.

Fill every section; write “—” where one doesn't apply, never leave one out. When the user's
recipe was the base, say so in the first lines: the record then compares it to the traditional
version instead of setting the version.

```text
# <Title as English writes it> — research record

- **Recipe**: `<id>` · <journal recipe | variation of `<mother-id>` | preparation | page of an
  existing card>
- **Own name**: <name in its script> · <scholarly romanization> (`<lang>`)
- **Place**: <country> (`<CC>`), <region> (`<regionId>`) — or the whole country
- **Researched**: <YYYY-MM-DD> · **Base**: the local consensus | the user's recipe (<pasted |
  photo | link>)
- **Sources**: <n> local, <m> foreign<, “2 local sources only” when fewer than 3>

## The version

Two or three sentences: the version the page shows by default (where it's cooked, by whom, what
defines it), and why it is the consensus.

## Sources

| #   | Title | Author | Country | Language | Type | Link | Consulted |
| --- | ----- | ------ | ------- | -------- | ---- | ---- | --------- |
| L1  |       |        |         |          |      |      |           |
| F1  |       |        |         |          |      |      |           |

`L` for a local source, `F` for a foreign reference. Type: book, institution, press, school,
reference site, video. A source read but set aside goes below the table with the reason
(“content farm”, “copies L2”).

## Comparison

Ratios per <kg of meat | liter of broth | person>, so the sources compare.

| Core                 | L1  | L2  | L3  | F1  | Kept |
| -------------------- | --- | --- | --- | --- | ---- |
| <ingredient>         |     |     |     |     |      |
| <key step>           |     |     |     |     |      |
| <time, temperature>  |     |     |     |     |      |
| <how it's served>    |     |     |     |     |      |

Quotes a decision rests on, in their language, then translated:

> « <original> » — L2
> “<translation>”

## Decisions

One line per point the sources didn't agree on: what was kept, the rule that kept it (majority,
serious minority, can't be found in France, changes the name, doubt), and why.

## Alternatives and variations

- **Alternatives**: `<line ref>` → `<alt ref>` — `<sense>` — from <L3, the minority | France |
  the palate>
- **Optional lines**: `<ref>` — kept by default or not, by how many sources
- **Proposed variations**: <name> — what changes, which sources cook it
- **Settled by the user**: <each uncertain point put to them, the options, what they chose>
- **Still open**: <what they left open>

## Palate adaptations

`taste` alternatives proposed for a French palate, each with what it softens (heat, fermented
pungency, offal, bitterness, texture) and what it changes to the dish. “—” when the dish has none.

## The user's recipe

When the user's recipe was the base: each gap from the traditional version (a quantity, an
ingredient, a step, a time), and what the user decided — kept, made an alternative, corrected.
“—” otherwise.
```

Update the record when the draft changes after the user's review (a decision they took, a source
they added): it states what the recipe is, not what was first proposed.
