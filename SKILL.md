---
name: atlas-gourmand-design
description: Use this skill to generate well-branded interfaces and assets for Atlas Gourmand (a world-cuisine recipe site with an explorer's travel-journal aesthetic), either for production or throwaway prototypes/mocks/etc. Contains essential design guidelines, colors, type, fonts, assets, and UI kit components for prototyping.
user-invocable: true
---

Read the README.md file within this skill, and explore the other available files.
If creating visual artifacts (slides, mocks, throwaway prototypes, etc), copy assets out and create static HTML files for the user to view. If working on production code, you can copy assets and read the rules here to become an expert in designing with this brand.
If the user invokes this skill without any other guidance, ask them what they want to build or design, ask some questions, and act as an expert designer who outputs HTML artifacts _or_ production code, depending on the need.

Key points: CSS tokens in `packages/tokens/src/`; TypeScript React components in `packages/ui/src/components/` (core, map, stamps, recipe, explore); the full mockup and the stories in `apps/storybook/src/` (run with `pnpm storybook`). Fonts: Lora / Be Vietnam Pro / Patrick Hand (all cover Vietnamese). Visa stamps = the visual signature (`Stamp` component). « L'encyclopédie » holds a sheet per ingredient or utensil (`apps/storybook/src/site/Encyclopedia.tsx`): an old botanical plate or an annotated sketch — images whose notes are part of the drawing, never SVG drawn in code —, a `CatalogCard` record, a `RangeMap` of blurred areas, and partner offers in an `AddressBook` (fictional partners, paid links always labeled). A dish is drawn, never photographed: the explorer's ink-and-wash sketch, drawn on the recipe page itself. A real photo only comes in as an object pasted into the journal (`Polaroid`, or `Photo`: print, torn-out page, old postcard, held by tape, a staple, a pushpin or a paperclip), never as a background. Site content is in French: tutoiement (informal _tu_), a knowing, adventurous tone, no emoji, dish names in their original language.
