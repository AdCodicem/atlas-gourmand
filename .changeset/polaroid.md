---
"@atlas-gourmand/ui": minor
---

Nouveau composant `Polaroid` — la photo instantanée « collée dans le carnet », pensée pour illustrer une recette, un récit ou un mur de photos du profil. Deux formats de film aux cotes réelles : `instax` (portrait, film 54 × 86 mm, fenêtre 46 × 62) et `wide` (paysage, film 108 × 86 mm, fenêtre 99 × 62), avec la bande basse épaisse caractéristique. La géométrie est pilotée par une container query sur le cadre : les proportions, les marges et le corps de la légende suivent la largeur, qu'elle vienne de `width` (défaut 260 / 440 px) ou de la colonne qui l'accueille.

La légende (`caption`) s'écrit au marqueur : Patrick Hand épaissi au trait, centré dans la bande, incliné de moins de 1,2° — l'angle est déterministe, la même légende penche toujours pareil. `ink` choisit le feutre parmi les neuf encres de tampon (défaut `black`, le charbon chaud). Sans `image`, la fenêtre affiche le placeholder rayé « [croquis : …] » (`imageNote`), et `alt` reprend la légende par défaut. Comme les tampons et les post-it, c'est un objet collé : il accepte un `tilt`.

`Recipe` de la maquette utilise désormais un `Polaroid` wide à la place du bloc croquis brut.
