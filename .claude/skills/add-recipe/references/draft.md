# The draft

Written in French, readable by a cook, before any code. Fill every section; write « — » where a
section doesn't apply, never leave one out. The ids in `code` are what the code will use.

```text
# <Titre> — brouillon

**Type** : recette du carnet | déclinaison de <mère> | préparation | page d'une carte existante
**Id** : `<id>` · **slugs** : fr `<slug-fr>`, en `<slug-en>`
**Nom d'origine** : <nom dans sa langue et son écriture> · <romanisation savante> (`<lang>`)

## Version et sources

La version retenue (de quel lieu, de qui), en deux phrases. Sources consultées (titre, auteur, lien),
et où elles divergent — ce que j'ai tranché et pourquoi.

## La carte

- Pays `<CC>` (zone `<zone>`), région `<regionId>` « <Région> » — ou le pays entier
- Sous-titre : « … » · Temps : « … » · Croquis : « … »
- Tampon : forme `<shape>`, encre `<ink>` ; il imprime « <PAYS local> » / « <RÉGION locale> »
- Étiquettes : <Libellé> (`<tagSign key>`) …
- Facettes : plats …, esprit …, minutes total/actif …, facilité …/4, coût …/3, protéine …,
  ingrédients clés …, régime …, porc oui/non, allergènes …, piment …/3, cuisson …, saisons …,
  occasions …, d'avance …

## Pour <N> personnes

### <Titre du groupe> (`<group-id>`)

- <quantité> <nom> – <critère d'achat> – <geste> (`<ref>`) [facultatif]
  - Ou / À défaut / Sans … / Plus doux : <quantité> <nom> – <ce que ça change> (`<ref>`)
…

## Les étapes

1. **<Titre>** (`<step-id>`) — <texte, avec les [[ref|mots]] et {{ref|mots}}> · minuteur <durée> ·
   utilise `<refs>` · a besoin de `<refs>`
…

**L'astuce du carnet** : …

## Ustensiles et gestes

- Ustensiles : <nom> (`<id>`, fiche existante | à créer | sans fiche) — si tu n'en as pas : …
- Gestes : <nom> (`<technique-id>`, fiche existante | à créer)
- Coupes dessinées : <ligne> → <coupe> (<mesures en mm>)

## Le carnet de voyage

- Chapeau : « … »
- Récit : « … » — signé « <Lieu local>, <mois année> »
- Lieu : <libellé>, <lat>, <lon> — note : « … »
- Croquis du plat : ce qu'il montre « … », légende « … » · carte postale : <vue> — légende « … », imprimé « … »

## Nouveautés dans le garde-manger

| ref | nom | rayon | zone | régimes cassés | à la pièce / calibre / densité |

## À cocher

- [ ] Fiches à créer : <ingrédient / ustensile / geste> — pourquoi
- [ ] Déclinaisons possibles : <nom> — ce qui change
- [ ] Famille : rattacher à <mère> ?
- [ ] Étiquette : <idée> — famille, règle
- [ ] Images : croquis du plat (encre et lavis), carte postale, planches/croquis des fiches

## Ce qui reste incertain

Les points à trancher par toi (une quantité, une variante régionale, un ingrédient introuvable en France).
```

In English (`content/en`), the same content follows once the draft is validated — it isn't shown
in the draft unless the user asks.
