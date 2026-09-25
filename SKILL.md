---
name: atlas-gourmand-design
description: Use this skill to generate well-branded interfaces and assets for Atlas Gourmand (site de recettes du monde, esthétique carnet de route d'explorateur), either for production or throwaway prototypes/mocks/etc. Contains essential design guidelines, colors, type, fonts, assets, and UI kit components for prototyping.
user-invocable: true
---

Read the README.md file within this skill, and explore the other available files.
If creating visual artifacts (slides, mocks, throwaway prototypes, etc), copy assets out and create static HTML files for the user to view. If working on production code, you can copy assets and read the rules here to become an expert in designing with this brand.
If the user invokes this skill without any other guidance, ask them what they want to build or design, ask some questions, and act as an expert designer who outputs HTML artifacts _or_ production code, depending on the need.

Points clés : tokens CSS dans `packages/tokens/src/` ; composants React TypeScript dans `packages/ui/src/components/` (core, map, stamps, recipe, explore) ; maquette complète et stories dans `apps/storybook/src/` (lancer avec `pnpm storybook`). Polices : Lora / Be Vietnam Pro / Patrick Hand (toutes couvrent le vietnamien). Tampons visa = signature visuelle (composant `Stamp`). Une vraie photo n'entre que comme objet collé dans le carnet (`Polaroid`, ou `Photo` : tirage, page arrachée, vieille carte postale, tenus au scotch, à l'agrafe, à la punaise ou au trombone), jamais en fond. Tutoiement, ton complice-aventurier, pas d'emoji, noms de plats en langue d'origine.
