# 15. Recipes are written in the infinitive, one action a line

Date: 2026-12-19

## Status

Accepted. Supersedes the content's informal second person in
[ADR 0014](0014-the-journal-reports-facts-without-a-first-person.md).

## Context

ADR 0014 took the first person out of the journal and kept the reader's voice: the content spoke
to the cook in the informal second person (« Ajoute l'anis étoilé », « Si tu n'en as pas,
demande à ton boucher… »). The steps had grown into paragraphs — four or five gestures, a cue
and an option run together in one block — hard to follow on a phone, a spoon in one hand. A
French recipe book writes its steps in the infinitive; the tutoiement read as a habit of the
interface carried into the recipes.

## Decision

We will write the content in the infinitive, and a step as short lines.

- **The infinitive in French, the bare imperative in English**, in everything the content says
  to the cook: a recipe's steps, its tip, its groups' notes, its lines' and alternatives'
  comments, its utensils' fallbacks, the cooking mode's tips; an encyclopedia sheet's gesture,
  « Le piège », its care, its substitutes, its previews' answers. No « tu / ton / ta / tes / te »
  in the content, no “you / your” in its English. Pronouns stay (« L'égoutter », “Drain it”).
- **The interface keeps the reader's voice**: « Ton carnet », « Je cuisine », « Tes
  préférences », the informal “you” of the English buttons — they are the reader's tools, not the
  recipe. One label crosses over: « Si tu n'en as pas » becomes « À défaut » (“Failing that”),
  and a recipe's utensil fallback, which has no label, opens on it (« À défaut, une grande
  poêle. »).
- **One action a line.** A step with one gesture is a sentence; with several, a list under its
  title, one gesture a line, about 100 characters at most, five lines at most — more, and the step
  is cut in two. The text module writes such a step as an array of lines; the page's data joins
  them with a line break, so an optional removing a whole line (`{{ref|…}}`) leaves no gap.
- **What to watch for stays in its sentence**, after the action it ends: `((jusqu'à…))`
  (`((until…))`), drawn in italics, the same ink, behind an eye (Tabler's `eye`).
- **An option is a line of its own**, « Ou … » (“Or …”).
- **The lines are dotted on the step's route**: each line's dot sits on the dotted line that
  joins the steps' numbers, on the recipe page (`RecipeSteps`) and in the cooking mode, whose rail
  is now drawn at every width; the last step's line runs down to its last dot. « C'est fait » and
  a step's timer still belong to the whole step.

## Consequences

- Every recipe page and every encyclopedia sheet is rewritten, in both languages; the research
  records keep their French, which isn't the site's voice.
- `/add-recipe` and `/add-sheet` write the new form (their voice reference and draft template),
  and CLAUDE.md, the readme and the Storybook docs say it.
- A step's lines are content: the structured data join them into one sentence each step
  (`HowToStep`'s text), the cooking mode and the page split them the same way (`stepLines`).
- Cutting a step in two changes its id, its timer and what it uses: that is a change of the
  recipe's structure, made in both languages and in the declinations that patch it.
- The tone keeps what ADR 0014 left it — concrete and sensory words, cues a cook can see, hear or
  smell — without speaking to the cook.
