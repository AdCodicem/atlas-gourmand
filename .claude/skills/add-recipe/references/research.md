# Researching a dish

How /add-recipe finds a dish's traditional version, what it does with the sources' disagreements,
and how it adapts that version for a French palate. The result is two things: the draft's
« Version et sources » and « Adaptations au palais français » (draft.md), and the research record
`docs/recipes/<id>.md` (record.md, written in French), written with the recipe's code.

## What "traditional" means here

**The local consensus**: the version most commonly cooked today where the dish comes from — what
the country's own sources agree on. History explains a step or an ingredient; it doesn't decide.
That version is the **reference**: the record keeps it whole. The page's default is that version
**adapted to a French palate without straying from it** — the fewest adaptations needed (see « The
French palate »), each one validated by the user and kept one click away. Everything else the
research finds becomes an alternative, a proposed declination or a question for the user — never a
silent change.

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
sources locales seulement ». Never fill the count with an excluded source.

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
draft. Their answers go into the draft as decided, and into the record's « Décisions » with the
reason; what the user leaves open (« je ne sais pas ») stays in « Ce qui reste incertain ».

The ratio is the majority's too: take the median of the local sources' ratios, scaled to
`baseServings`, rounded to what a cook measures. A foreign reference never makes the majority on
its own; it can tip a tie, and the draft says so.

## The French palate

The page shows the local consensus with **the fewest adaptations a French palate needs** — and
nothing more. Look for:

- **the heat** — fresh chiles, a chile paste, a dried chile: fewer, seeded, or a milder one;
- **an off-putting ingredient** — tripe, blood, a strong offal, an insect: left out, when the dish
  stands without it;
- **the fermented pungency** — fish sauce, shrimp paste, fermented fish, aged cheese: less of it,
  only when it overwhelms;
- **bitterness, an unusual texture** — a bitter herb, a gelatinous or very chewy cut: rarely, and
  only when the dish stands without it.

**Never adapt what makes the dish what it is**: the padaek of a laab, the nuoc-mâm of a phở, the
heat of a dish whose point is its heat stays, toned down at most. When in doubt, ask the user
(`AskUserQuestion`) instead of adapting.

Every adaptation stays **one click away**, in the current model:

- **An ingredient left out** stays as an optional line that starts removed (`optional: true`,
  `defaultIncluded: false` — `defaultChoice` in `packages/ui/src/components/recipe/scaling.ts`
  honors it; the same for a whole group). Its words say it is how it's done there — in its `prep`,
  shown after the name on the page and never in the basket (« comme à Vientiane »): a line's
  `comment` only shows under an alternative.
- **A heat or a quantity brought down** keeps the original as a `taste` alternative of the line (the
  same `ref` with the original quantity, or the original ingredient), its `label` saying which way
  — « Plus relevé », or « Comme à <lieu> » — and its `comment` what it brings.

The original is the alternative, **never the other way round**: no « Plus doux » under a default
that is the original. An adaptation never mixes with a diet alternative (a « Sans poisson » is a
diet, not a taste), and one line has one reason: when a minority's `choice` already gives the softer
option (fish sauce for padaek), it isn't an adaptation — say so and keep the local majority as the
default.

The draft lists the adaptations in their own section (« Adaptations au palais français »), each with
what the original does; the user validates them **one by one** (`AskUserQuestion`, one question per
adaptation or a multi-select of those to keep), before the draft is validated. The record says what
was adapted, how, and why, beside the reference version it keeps whole.

The page's structured data follow its default — the recipe as written, its default choice (CLAUDE.md
« SEO ») — so they describe the adapted version. That is expected: no adaptation is undone for them.

## Facts beyond the recipe

The same sources give the rest of the page: the dish's own name and script with its scholarly
romanization, the place — a real place tied to the dish (a market, a street, a town known for it),
otherwise its region; coordinates to 4 decimals —, the season, how it is served.

## The place: a town or an area

Decide, from the same sources, whether the recipe's place (its `region`) is **a town** — Hanoi, Fez:
a pin alone — or **an area**, a terroir — the Avesnois, the Isan, Minas Gerais: a pin and its
terroir washed in the recipe's ink on the map and the waypoint (ADR 0016). Ask the user when it is
not clear-cut (a province named after its town: Luang Namtha is the province). A terroir is a
place, never a filter: the search knows nothing of it.

- **An area's outline is researched, never guessed**: 8 to 16 points `[lon, lat]`, loosely drawn
  around it, from a source that draws it — a regional natural park's perimeter, a PDO's area, a
  province's or a state's limits, a plateau bounded by named rivers and ranges. Prefer the area the
  dish is tied to (the park that names the terroir) over a wider one that names another country
  (an AOP spilling into a neighboring region); say which and why. The pin must lie inside it (a
  test checks).
- **In a detailed country** (France), the place also names its department, by ISO 3166-2 code
  (`FR-59`) — its region follows; the pin must fall inside it (a test checks). The terroir stays the
  recipe's place: the stamp still prints it.
- The record's « Terroir » holds the decision, the outline's sources and what was weighed.

## The story's facts

The story reports facts, never an anecdote (voice.md, ADR 0014). Research them like the lines:

- **What to look for**: the dish's history and origin (and what is only legend); its recognition —
  UNESCO's lists, a national inventory (IPHAN, IEPHA, a ministry of culture…), a protected
  designation (PDO, PGI, a geographical indication), a law; how it is usually eaten (when, with
  what, by hand, who makes it); what it is today (where it is found, an industry, how it changes);
  any other notable fact (a day of its own, a famous place, a word's origin).
- **Each fact from at least three serious sources where possible**, local ones first (an
  institution, a university, serious press, a reference book), cross-checked with a French or
  English one. A fact with one source is written only if that source is authoritative (the UNESCO
  file itself, a law's text) — and the record says so.
- **What stays uncertain is never written as fact**: leave it out, or say it is a story (« selon un
  récit répandu », « on le dit né… »). An origin story without documents is a legend: say so.
- **Discard** content farms, sponsored pages, a brand's own story repeated by directories without an
  independent source, and anything that copies another source.
- Each fact goes into the record's « Faits du récit » with its sources (record.md); the page never
  cites a source.

## The postcard

Look for a real historical image of the place tied to the dish while researching it: a printed
postcard first, otherwise a photograph — public domain or CC0 only, the status checked on the
file's own page (/generate-images « Postcards: a historical image first »). Note what was found,
or that nothing was, in the record.
