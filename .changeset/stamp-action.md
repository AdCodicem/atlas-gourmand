---
"@atlas-gourmand/ui": minor
---

Nouveau composant `StampAction` — le tampon qui se gagne, et non plus celui qu'on reçoit d'avance.

C'est le dernier bloc d'une page recette. Tant que le plat n'a pas été cuisiné, l'emplacement du carnet reste vide — un rectangle en pointillés posé à même la page — et l'invite occupe la place à côté : « Tu l'as faite ? » et le bouton **Tamponner mon carnet**. Au clic, l'invite se retire pendant que le tampon du pays descend de biais, s'écrase dans l'emplacement (usure `heavy`, double frappe fantôme) et se redresse, la feuille encaissant le coup ; la date s'écrit ensuite à la main juste à côté, « goûtée le 4 septembre 2026 ». Le geste ne s'annule pas : un carnet ne se dé-tamponne pas, le bouton ne revient jamais, et rouvrir une recette déjà tamponnée montre le tampon posé sans rejouer la frappe. Sous `prefers-reduced-motion`, le tampon se pose en fondu, sans écrasement ni sursaut.

L'emplacement vide et le tampon partagent la même case de grille : c'est le tampon lui-même, rendu mais invisible, qui creuse le vide à sa taille — la frappe ne déplace donc rien autour d'elle. Rien n'encadre le bloc : un cadre en ferait une carte de plus, et les pointillés de l'emplacement disent déjà qu'il manque quelque chose. Il suit son conteneur, jamais l'écran : sous 420px de large, l'emplacement passe au-dessus de l'invite.

Il se pilote des deux façons : laissé à lui-même il garde son état (`onStamp` seul), ou l'écran tient la barre (`stamped` + `onStamp`) — c'est ce branchement qui permet au même geste de nourrir le carnet du profil. `prompt`, `label`, `note`, `icon`, `size`, `ink` et `shape` couvrent le reste.

**Règle de marque** : une recette qui porte ce bloc **n'affiche aucun autre tampon**, à commencer par son en-tête — un tampon déjà posé en haut de page viderait le geste de son sens. Le tampon reste bien sûr sur les cartes de listing, où il _situe_ la recette au lieu de la valider ; `RecipeCard` gagne pour cela une prop `cooked`, qui pose la mention manuscrite « fait ! » dans le coin du croquis que le tampon laisse libre. Et le tampon lui-même ne porte toujours ni date ni mention : la date est une annotation écrite _à côté_ de lui.

Exports nouveaux : `StampAction`, `StampActionProps`.

Côté maquette, la page recette perd le tampon de son en-tête et gagne le bloc qui ferme sa colonne de lecture, sous les étapes ; le tampon posé remonte jusqu'à l'écran **Ton carnet**, qui incrémente ses compteurs, met à jour le badge du pays et ouvre une section **Derniers tampons** — et marque la recette « fait ! » sur les cartes de l'Accueil, de la Recherche et du profil.
