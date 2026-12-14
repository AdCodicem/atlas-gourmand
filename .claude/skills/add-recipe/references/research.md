# Researching a dish

How /add-recipe finds a dish's traditional version, what it does with the sources' disagreements,
and what it keeps for a French palate. The result is two things: the draft's « Version et sources »
(draft.md), and the research record `docs/recipes/<id>.md` (record.md), written with the recipe's
code.

## What "traditional" means here

**The local consensus**: the version most commonly cooked today where the dish comes from — what
the country's own sources agree on. History explains a step or an ingredient; it doesn't decide.
That version is what the page shows by default: its lines, its quantities, its steps. Everything
else the research finds becomes an alternative, a proposed declination or a question for the
user — never a silent change of the default.

The place is named: a dish cooked differently in two regions of its country takes the version of
the region the card names (`regionId`), and the other region's becomes an alternative or a
declination by the rules below.

## Which recipes are researched

- **A dish name**: the whole method, then the draft proposes the version.
- **The user's raw recipe** (pasted, a photo, a link): it stays the base. Research the traditional
  version all the same, compare, and list the gaps in the draft (« Écarts avec ta recette ») and
  in the record. The user decides what becomes an alternative or a correction; never "improve"
  their recipe silently.
- **A guided brief**: the research checks the version the user describes, the same way.
- **A page for an existing card**: as a dish name — the card's facets are checked against the
  result.
- **A declination**: researched for what it changes (its protein, its broth, its form), with its
  own sources; its record names its mother's. It doesn't reopen the mother's version.
- **A preparation**: the same method, scaled to it — a condiment often has fewer serious sources;
  say so.

Every one of them gets its record, under its own id.

## Searching

1. **Name it as its country does.** Before the first search, find the dish's local name in its
   script (`DISH_NAMES` wants it anyway: 비빔밥, مروزية, phở bò), its usual romanizations, and
   the words a local recipe uses for its key ingredients and gestures (« nước dùng », « 육수 »,
   « رأس الحانوت »). Search in that language and script first: « công thức phở bò Hà Nội
   truyền thống », not “authentic pho recipe”.
2. **WebSearch `standard` first.** Switch to `extended` only for a search in the local language,
   or a niche one, that comes back thin, off-target or obviously content-farmed — not by default.
   Send the searches you plan in the same turn.
3. **Read the pages themselves** (the `web-fetch` agent when there's no WebFetch tool): a search
   snippet is not a source. Translate what you read; keep the original wording of a quantity or a
   step you rely on, for the record's quotes.
4. **Then cross-check abroad**: one or two recognized French or English references (a book or an
   author known for that cuisine, a culinary institution) — to cross-check the local consensus,
   never to override it.

## Judging a source

| Allowed                                                                                   | Excluded                                                     |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Books and recognized authors of the cuisine (their recipe as published)                   | Content farms, SEO recipe mills, recipe aggregators          |
| Institutions (a ministry of culture, a heritage listing, a university, a culinary museum) | AI-generated text (generic phrasing, no author, no specific) |
| Culinary press with bylines (the country's food magazines, a newspaper's food section)    | A forum post, a comment, an anonymous blog                   |
| Cooking schools (the country's own, a recognized hotel school)                            | A translation of a foreign recipe passed off as local        |
| The country's reference recipe sites (with tested, attributed recipes)                    | A video without a known cook behind it                       |
| Videos by recognized local cooks (a chef, a known home-cooking channel of that country)   |                                                              |

A source counts once: a site that reprints a book is the book. Two sources copying each other
(same quantities to the gram, same wording) count as one. Date them: a recipe consulted is noted
with the day it was read.

**The count to reach**: at least **3 serious local sources** — from the country, in its language —
plus **1 or 2 French or English references**. When fewer than three serious local ones exist (a
cuisine little documented online), go on with what was found, complete with serious foreign
sources, and say so at the head of the draft's « Version et sources » and of the record: « 2
sources locales seulement » / “2 local sources only”. Never fill the count with an excluded source.

A source that gives the dish's composition but no quantities (a heritage file, a press article, a
definition) counts for the composition, not for the ratios: say how many local sources give a
recipe with quantities — « 1 seule recette locale chiffrée » — when that is fewer than three. A
page that can't be read (refused, paywalled, a bot check) isn't a source: list it in the record as
unreadable and look for another.

## The matrix

Compare the sources line by line before deciding anything — a table whose columns are the sources
and whose rows are the core of the dish:

- each ingredient (present or not, and its **ratio** — per kilo of meat, per liter of broth, per
  person: quantities from sources with different servings are only comparable that way);
- the key steps (what is done, in which order: charring the aromatics, blanching the bones…);
- the times and temperatures (the simmer, the rest, the oven);
- the serving (what goes on the table with it).

A cell says what the source says — « 1 c. à s. / L », “yes”, “—” (not mentioned), “no”. The record
keeps the whole matrix; the draft its summary.

Then check the consensus is **cookable**: liquid to rice, salt to water, flour to fat, the times
against the cut of meat. A recipe that can't work is a correctness bug, however many sources agree.

## Deciding

What the sources disagree on becomes what the data model already has — nothing else: no
"regional variant", no global "mild version" switch, no code change.

| What the matrix shows                                             | What it becomes                                                               |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| The majority of the local sources                                 | The line, the step, the quantity — the default                                |
| A serious minority (two sources, or one strong one)               | An alternative of that line: `choice` « Ou »                                  |
| What the majority uses and France can't easily find               | The line stays; an alternative `fallback` « À défaut » with what's found here |
| An ingredient most sources leave out, some add                    | An optional line (`optional`, `defaultIncluded` as the majority says)         |
| A version that changes the dish's name (another protein, a form…) | A proposed declination, in the draft's « À cocher »                           |
| A tie, a doubt, a source against all the others on a point        | Asked of the user with `AskUserQuestion` — see below                          |

**What is uncertain or ambiguous, the user settles.** Before writing the draft, put every such point
to them with `AskUserQuestion`: a tie between the local sources, a point only one source makes, a
source at odds with itself (two versions of one page), the region when the sources come from
several, a quantity converted from a vague measure (a bowl, a handful), an ingredient whose identity
is unsure. Up to four points a round, as many rounds as needed; each option a reading the sources
support, its description naming them (« L1, F1 ») and what it changes to the dish, your pick first
with « (Recommandé) ». Never settle one silently, and never leave one for the user to spot in the
draft. Their answers go into the draft as decided, and into the record's « Decisions » with the
reason; what the user leaves open (« je ne sais pas ») stays in « Ce qui reste incertain ».

The ratio is the majority's too: take the median of the local sources' ratios, scaled to
`baseServings`, rounded to what a cook measures. A foreign reference never makes the majority on
its own; it can tip a tie, and the draft says so.

## The French palate

The default is the local version. Next to it, the draft proposes a **`taste` alternative** where
the traditional version has something a French palate may find hard:

- **the heat** — a fresh chile, a chile paste, a dried chile: fewer, or a milder variety (« Plus
  doux »);
- **the fermented pungency** — fish sauce, shrimp paste, fermented beans, aged cheese: less of it,
  or a softer one;
- **offal** — tripe, tendon, blood, liver: a cut of meat the recipe already uses, when the dish
  survives it (otherwise it's a declination);
- **bitterness** — a bitter herb or melon, a burnt note: a gentler one;
- **an unusual texture** — gelatinous, slimy, very chewy: what gives the same role with another.

Each is an alternative on the line concerned: `sense: "taste"`, its `label` saying which way
(« Plus doux », « Moins fermenté », « Plus tendre »), its `comment` what it changes to the dish.
They **never replace the default**, never mix with a diet alternative (a « Sans poisson » is a
diet, not a taste), and are offered only where the hard thing is there — a dish without one gets
none. One line, one reason for each alternative: when a minority's `choice` already softens the hard
thing (fish sauce for padaek), it serves the palate too — say so, and add no `taste` beside it. The
draft marks each one as a palate adaptation; the record lists them.

## Facts beyond the recipe

The same sources give the rest of the page: the dish's own name and script with its scholarly
romanization, the place (real streets and markets, coordinates to 4 decimals), the season, how it
is served. The story stays invented but plausible (voice.md) — nothing in it a local source would
contradict.
