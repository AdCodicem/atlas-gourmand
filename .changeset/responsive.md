---
"@atlas-gourmand/tokens": minor
"@atlas-gourmand/ui": minor
---

Le design system devient responsive, avec deux mécanismes distincts : les **écrans** réagissent au viewport, les **composants** à la largeur de leur conteneur.

**Tokens.** Quatre points de rupture de référence — `--bp-xs` 480, `--bp-sm` 768, `--bp-md` 1024, `--bp-lg` 1280 (une media query ne pouvant pas lire une custom property, ces valeurs restent répétées en dur dans les `@media` : les tokens en sont la source unique, et servent tels quels à `matchMedia`). `--container-pad` passe de 24px fixes à `clamp(16px, 4vw, 32px)`. Les quatre tailles de titre `--text-hero|h1|h2|h3` deviennent fluides en `clamp()` — la borne haute reproduit exactement la valeur desktop précédente, donc aucun changement au-dessus de ~1100px. Les tailles de corps (`--text-body-*`) restent fixes : 15 et 17px se lisent aussi bien au téléphone.

**Composants.** `RecipeCard`, `ExplorerBadge`, `IngredientList` et `Polaroid` s'adaptent désormais à leur conteneur (`container-type: inline-size`) et non à l'écran : une carte recette posée dans une barre latérale de 300px se compacte même sur un moniteur de 1440. `Stamp` devient fluide — `size` est une largeur _souhaitée_, plafonnée par `max-width: 100%`, la hauteur suivant par `aspect-ratio` ; les tampons ne débordent plus d'une grille serrée. `ExplorerBadge` abandonne sa largeur figée de 132px pour `width: 100%; max-width: 132px`. `Button` gagne une classe `full` : c'est le seul bouton autorisé à passer sur deux lignes, pour que « Mettre ces 17 ingrédients dans la liste » tienne dans une carte étroite. `PortionCalculator` coupe sa ligne en deux plutôt que de comprimer le stepper. Les paddings racines de `Card`, `ShoppingList` et `StoryCard` suivent la largeur (`clamp(min, %, max)`).

**Cibles tactiles.** Sous `@media (pointer: coarse)`, `Checkbox` atteint `--hit-target`, les boutons ± de `PortionCalculator` passent à 44px, et `Tag` cliquable élargit sa zone d'appui à 44px via un `::after` — la pilule garde ses 30px dessinés.

**Correction.** `Card` composait mal la prop `className` : le `{...rest}` écrasait ses propres classes, et une carte à laquelle on passait un `className` perdait tout son style. Les deux se combinent désormais.

La maquette du site (Accueil, Recette, Explorer, Recherche, Profil) est refondue sur cette base : mise en page sortie des styles inline vers un `site.module.css` mobile-first, menu burger sous 1024px, et page recette réordonnée au téléphone — photo, carnet de route, portions et ingrédients, puis les étapes.
