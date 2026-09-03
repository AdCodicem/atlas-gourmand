# Atlas Gourmand — Design System

Site de recettes de cuisine du monde, pensé comme le **carnet de route d'un explorateur** : papier crème, encre sépia, tampons de visa, annotations manuscrites — le tout dans une exécution moderne (grilles nettes, UI sobre, interactions précises).

**Sources** : aucune — création from scratch (brief conversationnel, aucun logo, aucune maquette fournie). Pas de logo existant : le nom « Atlas Gourmand » est composé en Lora 600 partout où une marque serait attendue. **Ne pas inventer de logo.**

## Produit

Un seul produit : le site responsive (desktop + mobile). Écrans clés : Accueil, Page recette (histoire + tampon visa + calculette de portions), Exploration par pays, Recherche/listing, Profil « carnet personnel » (pays explorés, gamification).

Fonctionnalités signature :

- **Tampon visa** : chaque recette porte un tampon (pays + région), formes variées (rond, rectangle, ovale, hexagone, triangle, losange, octogone, trapèze, timbre-poste dentelé, cartouche à ruban), encres rouge/bleu/vert/violet/sépia/pétrole/rouille/charbon/bordeaux, légère rotation. Toujours un motif illustré du pays au trait fin (plat emblématique, monument, silhouette de carte ou faune/flore — rose des vents en repli) ; le motif occupe le cœur du tampon, les textes se rangent autour et se limitent au nom local du pays, à la région et à un code fictif façon visa (ni date, ni mention douanière) ; jamais le nom du site sur un tampon.
- **Calculette de portions** : stepper ± (1 à 16 personnes), quantités recalculées, arrondis intelligents (1,33 œuf → « 1 gros œuf »).
- **Carnet de route** : encadré séparé racontant l'histoire du plat, à côté de la recette.
- **Badges explorateur** : pays « tamponnés » dans le profil.

## CONTENT FUNDAMENTALS

- **Tutoiement**, ton complice et aventurier : « Embarque pour Hanoï », « Ton carnet de route », « Tu y es presque ».
- Voix de l'explorateur qui partage : anecdotes à la 1re personne dans les Carnets de route (« J'ai goûté ce phở un matin de brume sur le trottoir de la rue Bát Đàn… »).
- **Noms de plats en langue d'origine, diacritiques respectés** : Phở bò, Bún chả, Mole poblano, Χωριάτικη. Traduction/description française en dessous.
- Casse : phrases normales (pas de Title Case). CAPITALES réservées aux tampons et petits labels (`letter-spacing: var(--tracking-stamp)`).
- Pas d'emoji. Les glyphes « voyage » viennent des icônes Lucide, jamais d'emoji.
- Microcopy concrète et sensorielle, jamais gadget : « 45 min · plutôt facile · pour 4 à 6 » plutôt que des stats décoratives.

## VISUAL FOUNDATIONS

- **Couleurs** : fonds papier chauds (`--paper-0…3`), textes encre (`--ink-900…300`). 9 « encres de tampon » de même luminosité/chroma (sauf exceptions notées) : `--visa-red` (accent principal, CTA), `--visa-blue` (liens, encre secondaire), `--visa-green`, `--visa-purple`, `--visa-sepia` (brun archive), `--visa-teal` (bleu pétrole), `--visa-rust` (ocre rouille), `--visa-black` (charbon chaud, plus sombre — jamais de noir pur) et `--visa-bordeaux` (rouge vin, plus sombre que le vermillon). Versions `-soft` pour fonds de chips/badges. Jamais de blanc pur ni de noir pur.
- **Type** : Lora (titres, récits — l'italique porte la voix carnet), Be Vietnam Pro (UI/corps — support vietnamien natif), Patrick Hand (annotations manuscrites, ≥17px toujours). Les trois familles couvrent le sous-ensemble vietnamien.
- **Fonds** : aplats papier + texture `--texture-paper` très subtile sur les fonds de page uniquement. Pas de dégradés décoratifs, pas d'images plein écran ; l'imagerie plats = croquis/illustrations (placeholders rayés en attendant).
- **Bordures** : filets `--border-soft` ; cadres encre `--border-frame` (inputs, tampons rectangulaires) ; pointillés `--border-dashed` = motif « itinéraire » (séparateurs, liaisons carte).
- **Ombres** : `--shadow-card` (papier posé), `--shadow-lift` (hover/modales), `--shadow-inset` (champs). Jamais d'ombre colorée.
- **Rayons** : 6 / 10 / 14 px, pilule pour chips. Les tampons ronds sont des cercles parfaits ; les rect ont 4px.
- **Rotation « à la main »** : tampons, polaroïds et post-its inclinés de `--tilt-1..3` (−3° à 2°). Réservé aux objets « collés dans le carnet », jamais à l'UI fonctionnelle.
- **Animation** : sobre, `--ease-out`, 120–200 ms, fondus et translations ≤4px. Le tampon « s'applique » (scale 1.15→1 + opacité) à l'apparition. Aucun rebond.
- **Hover** : liens → `--accent` ; boutons → teinte `-hover` plus sombre ; cartes → `--shadow-lift` + translateY(−2px). **Press** : scale(0.98).
- **Transparence/blur** : aucun. Le papier est opaque. Deux exceptions documentées, toutes deux de la matière photoréaliste d'objets posés dans le carnet, jamais une surface UI : les fixations (scotch translucide jauni ou kraft crêpé mat, reflets métal/plastique en dégradés subtils, ombre portée neutre douce), partagées par `Polaroid` et `StoryCard` ; et le froissage du papier de `StoryCard` (relief `feTurbulence` éclairé en rasant, multiplié sur la feuille — il s'efface sous `prefers-contrast: more`).
- **Layout** : conteneur max 1160px, pad fluide 16→32px (`--container-pad`) ; grilles de cartes 3 col desktop / 2 col tablette / 1 col mobile ; cibles tactiles ≥44px (les composants les élargissent sous `@media (pointer: coarse)` sans changer leur dessin).
- **Responsive** : mobile d'abord. Quatre paliers — `--bp-xs` 480 (2 colonnes), `--bp-sm` 768 (tablette), `--bp-md` 1024 (les colonnes latérales reviennent), `--bp-lg` 1280. Les **écrans** réagissent à ces paliers (media queries) ; les **composants** réagissent à la largeur de leur conteneur (`container-type: inline-size`) — une carte recette se compacte dans une barre latérale de 300px même sur un grand écran. Les titres sont fluides (`clamp`), le corps de texte reste fixe. Les tampons suivent la largeur qu'on leur laisse : `size` est une taille souhaitée, plafonnée par le conteneur.
- **Imagerie** : illustrations façon croquis de carnet (à fournir) ; en attendant, placeholders rayés avec légende monospace. Jamais de photos froides, jamais de SVG dessinés à la main par l'IA.

## ICONOGRAPHY

- **Lucide** (CDN, stroke 1.75px) : trait fin et régulier, proche du dessin au stylo. Icônes voyage/cuisine : `map-pin`, `compass`, `stamp`, `clock`, `users`, `flame`, `notebook-pen`, `luggage`, `search`, `heart`, `shopping-basket`, `check`.
- ⚠️ **Substitution assumée** (aucun set fourni) — remplaçable si le client fournit ses propres pictos.
- Pas d'icon font, pas d'emoji, pas d'unicode décoratif. Chargement : `<script src="https://unpkg.com/lucide@latest"></script>` + `lucide.createIcons()`, ou copies SVG inline depuis la lib.
- Pas de logo (voir plus haut) : wordmark typographique uniquement.

## Index

Monorepo pnpm + TypeScript. Démarrage : `pnpm install`, puis `pnpm storybook` (docs vivantes) ou `pnpm build`.

- `packages/tokens/src/` — tokens CSS : fonts, colors, typography, spacing, effects, base (point d'entrée `index.css`)
- `packages/ui/src/components/core/` — Button, IconButton, Input, Select, Checkbox, Tag, Card, Polaroid (photo instantanée « collée dans le carnet » : formats Instax portrait et Wide paysage aux cotes réelles, légende manuscrite au marqueur, fixation optionnelle scotch/agrafe/punaise) + `attach.tsx` (les fixations elles-mêmes, partagées avec StoryCard : toute leur géométrie dérive de `--att-unit`, l'unité de dessin que pose le composant hôte)
- `packages/ui/src/components/stamps/` — Stamp (tampon visa, 10 formes × 9 encres, usure d'encre à deux niveaux — graine déterministe par pays, `worn="heavy"` ajoute une double frappe fantôme, l'usure couvre aussi le symbole custom passé en `children` —, rayon d'angle réglable via `radius`) + `motifs.tsx` (bibliothèque de motifs de pays) + `@atlas-gourmand/ui/country-maps` (opt-in : silhouettes des 241 pays du monde en repli des motifs dessinés, régénérables via `scripts/generate-country-maps.mjs`)
- `packages/ui/src/components/recipe/` — RecipeCard, PortionCalculator, IngredientList, RecipeSteps (la route à suivre : jalons numérotés cerclés à l'encre, reliés par le pointillé « itinéraire » ; durée annoncée, aparté manuscrit et objet collé sur l'étape — Polaroid du geste, feuille du carnet — en option), StoryCard (note manuscrite « arrachée du carnet » : bords déchirés, papier froissé et réglure, déterministes par graine ; scotch/agrafe/punaise en option), `scaling.ts`
- `packages/ui/src/components/explore/` — FilterChips, ExplorerBadge, ShoppingList
- `apps/storybook/src/tokens/` — pages specimen MDX (Couleurs, Typographie, Espacement, Effets)
- `apps/storybook/src/site/` — maquette interactive (Accueil, Recette, Explorer, Recherche, Profil), mise en page dans `site.module.css` ; préréglages de viewport dans la story « Site/Maquette »
- `SKILL.md` — usage en tant que skill agent

## Caveats

- Polices via Google Fonts (pas de binaires locaux) — fournir des .woff2 si l'auto-hébergement est requis.
- Icônes Lucide = substitution ; illustrations croquis = placeholders à remplacer par de vrais dessins.

## Crédits

- Silhouettes de pays des tampons dérivées de [mapsicon](https://github.com/djaiss/mapsicon) (© djaiss — libre d'usage avec mention, revente interdite).
