# 14. The journal reports facts, without a first person

Date: 2026-12-15

## Status

Accepted. Its informal second person in the content is superseded by
[ADR 0015](0015-recipes-are-written-in-the-infinitive.md).

## Context

Atlas Gourmand is styled as an explorer's travel journal. Until now its words followed suit: each
recipe's story was a first-person tale, invented but plausible (« J'ai goûté ce phở un matin de
brume, rue Bát Đàn… »), signed with a place and a month; the handwritten captions under the dish's
sketch and the postcard spoke as « je »; the encyclopedia's sheets carried the explorer's record —
the market where a herb was bought, the date, the price paid, where a gesture was learned — and a
signed note. The places, the dates and the anecdotes were fiction.

Since the pão de queijo (#95), every recipe is researched from local sources, and the research
record (`docs/recipes/<id>.md`) keeps them. A story that invents a vendor and a morning sits badly
beside a recipe whose every line is sourced: the reader can't tell the checked from the invented,
and an invented provenance (a market, a date, a price) reads as a claim of fact. The postcards were
generated photographs, aged by the site into old cards, of places the journal never visited.

## Decision

We will make the journal report facts, impersonally, and source them.

- **No first person for the journal.** No « je / j' / mon / ma / mes / moi / nous » on the site, in
  English no “I / my / me / we”. Observations are impersonal. The reader's voice stays: the
  informal second person (« tu », « Ton carnet ») and the reader's own buttons (« Je cuisine »,
  « Tamponner mon carnet », “Let’s cook”).
- **A recipe's story is its facts**, four to six sentences: its history and origin, its recognition
  (UNESCO, a national inventory, a protected designation…), how it is usually eaten, what it is
  today, and any other notable fact the research found. Each is verified, from at least three
  serious sources where possible — local ones first. Its signature is the place alone, in its local
  spelling, never a date.
- **Sources live in the research record, never on the page.** The record gains a « Faits du récit »
  section: each fact of the story, its sources, and what stayed uncertain (and so was left out, or
  written as « selon un récit répandu »).
- **The place is real**: a market, a street, a town tied to the dish, otherwise its region; its note
  says what the place is to the dish, impersonally.
- **No invented provenance.** The encyclopedia's sheets lose their collection record (the market,
  the date, the price paid, the object's state, where a gesture was learned) and their notes'
  signatures; a sheet's note becomes a factual remark, checked, or goes. The cards keep their
  number and their facts (a family, a scientific name, a local name, a material, a measure).
- **Postcards: a real historical image first** — a historical postcard, otherwise a historical
  photograph, of the place tied to the dish, in the public domain or CC0 only (Wikimedia Commons,
  the Library of Congress, Europeana…, its status checked on the file's own page). Gallica, whose
  commercial reuse is paid, is excluded, as are ANOM and CC BY / CC BY-SA files. Only when nothing
  suitable exists is a photoreal one generated, as before.
- **A real card is shown as it is** (`kind: "card"`): its own ratio, paper and printed legend, no
  aging added, an upright one narrower; a photograph (`kind: "photo"`, historical or generated) is
  aged into a postcard by `Photo`, with its printed line. Its handwritten caption gives the place
  and the date of the picture.
- **A historical image is credited** under the card, in a small printed line (`credit`): its author
  or « auteur inconnu », its date, its source and « domaine public » — in both languages. A
  generated image still carries no credit.

## Consequences

- Every story, caption, note and catalog line written in the first person is rewritten; the
  `add-recipe`, `add-sheet` and `generate-images` skills, CLAUDE.md, the readme and the Storybook
  docs say the new rules.
- A recipe's story costs research, like its lines: `/add-recipe` researches the facts with the
  recipe and records them. The phở family and the som tam, written before the records, keep short,
  well-established facts until they are rewritten with `/add-recipe`.
- Pictures whose drawn notes carry the old provenances (a utensil sketch noting « Marché Phosy,
  Luang Prabang, novembre 2024 ») stay until they are regenerated; their alt describes what is
  drawn.
- A postcard search may find nothing usable under the license rule: the generated postcard stays,
  and the record says what was searched.
- The voice keeps its tone — tutoiement, concrete and sensory words — but its authority now comes
  from the sources, not from having been there.
