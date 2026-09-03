---
"@atlas-gourmand/ui": minor
---

`StoryCard` devient ce qu'il raconte : une note manuscrite sur une feuille arrachée du carnet, à la place de l'encadré pointillé arrondi. Trois couches — l'ombre portée épouse la découpe, le papier porte le bord déchiré, le froissage se multiplie par-dessus.

Le **bord déchiré** est un `clip-path` calculé : la position des dents est en pourcentage le long du bord, leur morsure en pixels — elles s'étirent donc avec la largeur de la note, jamais leur profondeur. Le bord gauche mord plus fort, c'est par là que la page a quitté le carnet. Le **froissage** (`crumple`) est un filtre SVG : un relief `feTurbulence` — `turbulence` et non `fractalNoise`, ses passages par zéro forment justement les arêtes des plis — éclairé en rasant puis multiplié sur la feuille. `true`/`"light"` par défaut, `"heavy"` pour une feuille reprise plusieurs fois, `false` pour un papier lisse ; il s'efface sous `prefers-contrast: more`. C'est le second écart matière documenté de la bibliothèque, après les fixations du `Polaroid` : de la matière d'objet posé dans le carnet, jamais une surface d'UI.

Le récit s'écrit désormais **à la main** (Patrick Hand) et se pose sur une **réglure** qui court d'un bord déchiré à l'autre — l'interligne du texte est le pas des filets, chaque ligne tombe donc exactement sur un filet, signature comprise. `hand={false}` repasse en Lora italique pour les récits longs, sans rompre l'alignement.

Comme le `Polaroid`, c'est un objet collé : `tilt` l'incline (par défaut une inclinaison déterministe ≤ 1,2°, `0` pose la feuille droite) et `attach` le fixe — `tape`, `staple` ou `pin`, avec `attachAt`, `attachInk`, `attachFinish` et `attachAngle`. Déchirure, plis, inclinaison et angle de la fixation dérivent tous d'une graine tirée du titre et du lieu : la même note se froisse toujours pareil, jamais d'aléatoire d'un rendu à l'autre.

En interne, les fixations quittent `Polaroid` pour `core/attach.tsx` + `attach.module.css`, partagés par les deux composants : toute leur géométrie dérive de `--att-unit`, l'unité de dessin que pose l'hôte (le millimètre de film, une valeur fluide pour la note). Les aides de graine déterministe (`hashStr`, `jitter`, `seededRandom`) sont regroupées dans `src/seed.ts`, d'où `Stamp` tire aussi la sienne. Le rendu du `Polaroid` et des tampons est inchangé.
