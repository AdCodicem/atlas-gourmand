# Atlas Gourmand — Design System

Site de recettes de cuisine du monde, pensé comme le **carnet de route d'un explorateur** : papier crème, encre sépia, tampons de visa, annotations manuscrites — le tout dans une exécution moderne (grilles nettes, UI sobre, interactions précises).

**Sources** : aucune — création from scratch (brief conversationnel, aucun logo, aucune maquette fournie). Pas de logo existant : le nom « Atlas Gourmand » est composé en Lora 600 partout où une marque serait attendue. **Ne pas inventer de logo.**

## Produit

Un seul produit : le site responsive (desktop + mobile). Écrans clés : Accueil, Page recette (histoire + carte postale du lieu + tampon visa + calculette de portions + repère de lieu), Carte du monde (recherche géographique), Exploration par pays, Recherche/listing, Profil « carnet personnel » (pays explorés, gamification).

Fonctionnalités signature :

- **Tampon visa** : chaque recette porte un tampon (pays + région), formes variées (rond, rectangle, ovale, hexagone, triangle, losange, octogone, trapèze, timbre-poste dentelé, cartouche à ruban), encres rouge/bleu/vert/violet/sépia/pétrole/rouille/charbon/bordeaux, légère rotation. Toujours un motif illustré du pays au trait fin (plat emblématique, monument, silhouette de carte ou faune/flore — rose des vents en repli) ; le motif occupe le cœur du tampon, les textes se rangent autour et se limitent au nom local du pays, à la région et à un code fictif façon visa (ni date, ni mention douanière) ; jamais le nom du site sur un tampon.
- **Calculette de portions** : stepper ± (1 à 16 personnes), quantités recalculées, arrondis intelligents (1,33 œuf → « 1 gros œuf »).
- **Carnet de route** : encadré séparé racontant l'histoire du plat, à côté de la recette — une note manuscrite arrachée du carnet, et glissée à côté la vieille carte postale du lieu, tenue au trombone.
- **Mappemonde pliée** : la carte routière qu'on déplie pour retrouver d'où viennent les recettes — monde entier › continent › pays › région, un cran par clic, les recettes plantées à leurs coordonnées réelles sous de vraies punaises, penchées comme la main les a poussées. Frontières Natural Earth, projection Natural Earth I, papier plié en huit et légèrement chiffonné, méridiens gradués et rose des vents. Chaque pays visité porte son encre. Une pince à mémo tient la vignette des recettes mises en avant. La page recette en porte le tirage (**repère de lieu**) : le lieu, ses coordonnées relevées en degrés et minutes, et le lien vers la carte.
- **Badges explorateur** : pays « tamponnés » dans le profil.

## CONTENT FUNDAMENTALS

- **Tutoiement**, ton complice et aventurier : « Embarque pour Hanoï », « Ton carnet de route », « Tu y es presque ».
- Voix de l'explorateur qui partage : anecdotes à la 1re personne dans les Carnets de route (« J'ai goûté ce phở un matin de brume sur le trottoir de la rue Bát Đàn… »).
- **Noms de plats en langue d'origine, diacritiques respectés** : Phở bò, Bún chả, Mole poblano, Χωριάτικη. Traduction/description française en dessous.
- Casse : phrases normales (pas de Title Case). CAPITALES réservées aux tampons et petits labels (`letter-spacing: var(--tracking-stamp)`).
- Pas d'emoji. Les glyphes « voyage » viennent des icônes Lucide, jamais d'emoji.
- Microcopy concrète et sensorielle, jamais gadget : « 45 min · plutôt facile · pour 4 à 6 » plutôt que des stats décoratives.
- Une liste d'ingrédients s'écrit comme on la dicte : « 2 citrons verts », « 1 bâton de cannelle ». L'unité ne sert qu'à mesurer (g, ml, c. à s., botte…) et ne redouble jamais le nom — ce qui se compte à la pièce n'en porte pas, et c'est le nom qui s'accorde au nombre. Ce qui ne se coupe pas se sert par pièces entières, jamais moins d'une ; quand la denrée existe en calibres, c'est la taille qui rattrape l'écart d'arrondi — « 1 gros œuf », « 3 petits œufs ».
- Le nom d'un ingrédient ne dit que la denrée. Le geste et l'usage (« à trancher fin », « pour le bò tái ») s'écrivent en italique à côté, jamais dans le nom : c'est la denrée qu'on retrouve au marché, et deux recettes qui demandent le même bœuf doivent s'additionner dans la liste de courses. Le critère d'achat (« bien mûre », « le plus doux »), lui, suit la denrée jusqu'au panier.

## VISUAL FOUNDATIONS

- **Couleurs** : fonds papier chauds (`--paper-0…3`), textes encre (`--ink-900…300`). 9 « encres de tampon » de même luminosité/chroma (sauf exceptions notées) : `--visa-red` (accent principal, CTA), `--visa-blue` (liens, encre secondaire), `--visa-green`, `--visa-purple`, `--visa-sepia` (brun archive), `--visa-teal` (bleu pétrole), `--visa-rust` (ocre rouille), `--visa-black` (charbon chaud, plus sombre — jamais de noir pur) et `--visa-bordeaux` (rouge vin, plus sombre que le vermillon). Versions `-soft` pour fonds de chips/badges. Jamais de blanc pur ni de noir pur, pas même dans la matière des objets collés (reflets, frange de papier : crème, jamais blanc).
- **Type** : Lora (titres, récits — l'italique porte la voix carnet), Be Vietnam Pro (UI/corps — support vietnamien natif), Patrick Hand (annotations manuscrites, ≥17px toujours). Les trois familles couvrent le sous-ensemble vietnamien.
- **Fonds** : aplats papier + texture `--texture-paper` très subtile sur les fonds de page uniquement. Pas de dégradés décoratifs — les seuls dégradés sont ceux de la matière des objets collés (voir « Transparence/blur ») —, pas d'images plein écran ; l'imagerie des plats = croquis/illustrations ou vraies photos (voir « Imagerie » ; placeholders rayés en attendant).
- **Bordures** : filets `--border-soft` ; cadres encre `--border-frame` (inputs, tampons rectangulaires) ; pointillés `--border-dashed` = motif « itinéraire » (séparateurs, liaisons carte).
- **Ombres** : `--shadow-card` (papier posé), `--shadow-lift` (hover/modales), `--shadow-inset` (champs). Jamais d'ombre colorée — l'ombre portée des objets collés (fixations, punaises) reste neutre elle aussi.
- **Rayons** : 6 / 10 / 14 px, pilule pour chips. Les tampons ronds sont des cercles parfaits ; les rect ont 4px.
- **Rotation « à la main »** : tampons, polaroïds, photos et post-its inclinés de `--tilt-1..3` (−3° à 2°). Réservé aux objets « collés dans le carnet », jamais à l'UI fonctionnelle.
- **Animation** : sobre, `--ease-out`, 120–200 ms, fondus et translations ≤4px. Le tampon « s'applique » (scale 1.15→1 + opacité) à l'apparition. Aucun rebond.
- **Hover** : liens → `--accent` ; boutons → teinte `-hover` plus sombre ; cartes → `--shadow-lift` + translateY(−2px). **Press** : scale(0.98).
- **Transparence/blur** : aucun. Le papier est opaque. Une seule exception, et c'est une règle de principe : **la matière photoréaliste des objets collés dans le carnet** — jamais une surface d'UI (fond, bouton, encadré, champ). Elle seule a droit à la transparence et aux dégradés (reflets, reliefs, jaunissements), et ses ombres portées restent neutres et douces. Un nouveau cas n'entre dans la liste que s'il est la matière d'un objet collé. Sous `prefers-contrast: more`, les textures s'effacent — froissages, plis, jaunissements, rousseurs, virage sépia : la photo retrouve ses vraies couleurs — et les découpes restent (déchirures, frange, dentelure, coins arrondis), comme les fixations. Cas couverts :
  1. **Les fixations** — scotch translucide jauni ou kraft crêpé mat, agrafe, punaise, trombone (acier nu ou gainé de plastique) : reflets métal/plastique en dégradés subtils, ombre portée neutre douce. Partagées par `Polaroid`, `StoryCard` et `Photo` ; les punaises et la pince à mémo plantées dans la carte en relèvent aussi.
  2. **Le froissage du papier de `StoryCard`** : relief `feTurbulence` éclairé en rasant, multiplié sur la feuille.
  3. **Le papier de la carte**, partagé par `AtlasMap` et `Waypoint` : une carte routière se plie en huit (trois plis verticaux, un horizontal, décalés par la graine, chacun prenant la lumière d'un côté et l'ombre de l'autre), se chiffonne légèrement entre ses plis (le même relief `feTurbulence` que StoryCard) et jaunit des bords ; `wear="heavy"` creuse les plis et y ajoute les coins frottés d'une carte qui a vraiment voyagé, sans quadriller la géographie pour autant ; sur une feuille étroite, l'usure légère lâche les plis (tracés en pixels, ils ne rétrécissent pas avec la carte) et ne garde que le froissage, le jaunissement et le grain.
  4. **Le tirage de `Photo`** : bords froissés (le même relief, concentré dans une bande le long des bords, le centre de l'image restant net), frange de papier crème d'une page de magazine arrachée, vieillissement de carte postale (virage sépia et couleurs passées, marge crème à bords dentelés, jaunissement des bords, rousseurs, coins arrondis et usés, grain du papier).
- **Layout** : conteneur max 1160px, pad fluide 16→32px (`--container-pad`) ; grilles de cartes 3 col desktop / 2 col tablette / 1 col mobile ; cibles tactiles ≥44px (les composants les élargissent sous `@media (pointer: coarse)` sans changer leur dessin).
- **Responsive** : mobile d'abord. Quatre paliers — `--bp-xs` 480 (2 colonnes), `--bp-sm` 768 (tablette), `--bp-md` 1024 (les colonnes latérales reviennent), `--bp-lg` 1280. Les **écrans** réagissent à ces paliers (media queries) ; les **composants** réagissent à la largeur de leur conteneur (`container-type: inline-size`) — une carte recette se compacte dans une barre latérale de 300px même sur un grand écran. Les titres sont fluides (`clamp`), le corps de texte reste fixe. Les tampons suivent la largeur qu'on leur laisse : `size` est une taille souhaitée, plafonnée par le conteneur.
- **Imagerie** : illustrations façon croquis de carnet (à fournir) ou vraies photos — celles des plats comprises ; en attendant, placeholders rayés avec légende monospace. Dans une page, une photo se pose comme un objet collé — `Polaroid`, ou `Photo` (tirage, page de magazine arrachée, vieille carte postale) — ; seule la vignette de `RecipeCard` la montre à plat. Jamais en fond ni en plein écran, jamais de photos froides, jamais de SVG dessinés à la main par l'IA.

## ICONOGRAPHY

- **Lucide** (CDN, stroke 1.75px) : trait fin et régulier, proche du dessin au stylo. Icônes voyage/cuisine : `map-pin`, `compass`, `stamp`, `clock`, `users`, `flame`, `notebook-pen`, `luggage`, `search`, `heart`, `shopping-basket`, `check`.
- ⚠️ **Substitution assumée** (aucun set fourni) — remplaçable si le client fournit ses propres pictos.
- Pas d'icon font, pas d'emoji, pas d'unicode décoratif. Chargement : `<script src="https://unpkg.com/lucide@latest"></script>` + `lucide.createIcons()`, ou copies SVG inline depuis la lib.
- Pas de logo (voir plus haut) : wordmark typographique uniquement.

## Index

Monorepo pnpm + TypeScript. Démarrage : `pnpm install`, puis `pnpm storybook` (docs vivantes) ou `pnpm build`.

- `packages/tokens/src/` — tokens CSS : fonts, colors, typography, spacing, effects, base (point d'entrée `index.css`)
- `packages/ui/src/components/core/` — Button, IconButton, Input, Select, Checkbox, Tag, Card, Polaroid (photo instantanée « collée dans le carnet » : formats Instax portrait et Wide paysage aux cotes réelles, légende manuscrite au marqueur, fixation optionnelle scotch/agrafe/punaise/trombone), Photo (image collée sans le cadre du Polaroid : bord coupé net, froissé — plis dans une bande le long des bords, centre net — ou arraché d'un seul côté avec sa frange de papier crème ; vieille carte postale en option — virage sépia, marge crème dentelée, bords jaunis, rousseurs, coins usés, légende imprimée en petites capitales ; légende manuscrite écrite sur la page, sous l'objet ; une ou deux fixations, déterministes par graine) + `attach.tsx` (les fixations elles-mêmes — scotch, agrafe, punaise, et le trombone, passé dans le papier : il pince le bord, sa languette arrière disparaît derrière la feuille — partagées par Polaroid, StoryCard et Photo : toute leur géométrie dérive de `--att-unit`, l'unité de dessin que pose le composant hôte) + `crumple.tsx` (le relief de froissage `feTurbulence`, partagé par StoryCard, la carte et Photo)
- `packages/ui/src/components/stamps/` — Stamp (tampon visa, 10 formes × 9 encres, usure d'encre à deux niveaux — graine déterministe par pays, `worn="heavy"` ajoute une double frappe fantôme, l'usure couvre aussi le symbole custom passé en `children` —, rayon d'angle réglable via `radius`) + `motifs.tsx` (bibliothèque de motifs de pays) + `@atlas-gourmand/ui/country-maps` (opt-in : silhouettes des 241 pays du monde en repli des motifs dessinés, régénérables via `scripts/generate-country-maps.mjs`)
- `packages/ui/src/components/recipe/` — RecipeCard, PortionCalculator, IngredientList, RecipeSteps (la route à suivre : jalons numérotés cerclés à l'encre, reliés par le pointillé « itinéraire » ; durée annoncée, aparté manuscrit et objet collé sur l'étape — Polaroid du geste, feuille du carnet — en option), StoryCard (note manuscrite « arrachée du carnet » : bords déchirés, papier froissé et réglure, déterministes par graine ; scotch/agrafe/punaise/trombone en option), Waypoint (le point d'étape : vignette de carte cadrée sur le lieu, punaise plantée à ses coordonnées, relevé en degrés et minutes, aparté manuscrit), `scaling.ts`
- `packages/ui/src/components/map/` — AtlasMap (mappemonde pliée, quatre niveaux : monde › continent › pays › région ; punaises photoréalistes plantées de travers, nommées au marqueur au bout d'un fil pointillé, regroupées par cran de hiérarchie ; pince à mémo tenant la vignette des recettes mises en avant ; pays teintés chacun de son encre ; méridiens, parallèles gradués et rose des vents ; contrôlée ou non) + `projection.ts` (Natural Earth I) + `geo.ts` + `sheet.tsx` (feuille, pli, froissage, punaise et rose, partagés avec Waypoint) + `@atlas-gourmand/ui/world-map` (opt-in : 229 pays, ~185 Ko, régénérables via `scripts/generate-world-map.mjs`)
- `packages/ui/src/components/explore/` — FilterChips, ExplorerBadge, ShoppingList (la liste de courses : une ligne par denrée, quelles que soient les recettes qui l'ont apportée, retrait par ligne et effacement global) + `basket.ts` (fusion par denrée, conversions métriques, arrondi réservé à l'affichage)
- `apps/storybook/src/tokens/` — pages specimen MDX (Couleurs, Typographie, Espacement, Effets)
- `apps/storybook/src/site/` — maquette interactive (Accueil, Recette, Carte, Explorer, Recherche, Profil), mise en page dans `site.module.css` ; préréglages de viewport dans la story « Site/Maquette »
- `apps/storybook/src/assets/photos/` — photos de démonstration (Wikimedia Commons, CC0 ; voir Crédits), pour les stories de `Photo` et la carte postale de la page recette — Storybook uniquement, jamais embarquées dans les paquets
- `SKILL.md` — usage en tant que skill agent

## Caveats

- Polices via Google Fonts (pas de binaires locaux) — fournir des .woff2 si l'auto-hébergement est requis.
- Icônes Lucide = substitution ; illustrations croquis = placeholders à remplacer par de vrais dessins.
- Photos de démo = domaine public (CC0), pour la maquette seulement : les paquets n'embarquent aucune image, le produit fournit les siennes.

## Crédits

- Silhouettes de pays des tampons dérivées de [mapsicon](https://github.com/djaiss/mapsicon) (© djaiss — libre d'usage avec mention, revente interdite).
- Frontières de la mappemonde dérivées de [Natural Earth](https://www.naturalearthdata.com/) 1:50m (domaine public, aucune attribution requise — elle est portée ici par courtoisie), via [world-atlas](https://github.com/topojson/world-atlas) pour la topologie en arcs partagés.
- Photos de démonstration de la maquette Storybook (`apps/storybook/src/assets/photos/`, jamais embarquées dans les paquets), toutes issues de [Wikimedia Commons](https://commons.wikimedia.org/) sous CC0 (domaine public, aucune attribution requise — elle est portée ici par courtoisie) :
  - `hoan-kiem.jpg` — la tour de la Tortue sur le lac Hoàn Kiếm, Hà Nội : [« Thap Rua (Tortoise Tower) in Hoan Kiem Lake »](https://commons.wikimedia.org/wiki/File:Thap_Rua_%28Tortoise_Tower%29_in_Hoan_Kiem_Lake_%289753259876%29.jpg), Gary Todd, 2012 (CC0).
  - `pho-bo.jpg` — deux bols de phở bò et leurs garnitures, Hồ Chí Minh-Ville : [« Two bowls of phở bò with various toppings »](https://commons.wikimedia.org/wiki/File:Two_bowls_of_ph%E1%BB%9F_b%C3%B2_with_various_toppings.jpg), GiveMeMollusks, 2024 (CC0), recadrée.
  - `souk-marrakech.jpg` — un étal de lanternes dans le souk de Marrakech : [« Marrakesh, Morocco »](https://commons.wikimedia.org/wiki/File:Marrakesh,_Morocco_%28Unsplash_bnXUaEq9xYQ%29.jpg), Florian Bernhardt via Unsplash, 2016 (CC0).
  - `merida-casa-montejo.jpg` — le portail de la Casa de Montejo, Mérida (Yucatán) : [« Fachada del Museo Casa Montejo »](https://commons.wikimedia.org/wiki/File:Fachada_del_Museo_Casa_Montejo.jpg), Frynhildr, 2025 (CC0).
