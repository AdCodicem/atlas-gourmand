# The draft

Written in French, readable by a cook, before any code. Fill every section; write « — » where a
section doesn't apply, never leave one out. The ids in `code` are what the code will use.

« Version et sources » summarizes the research (research.md) for the user; the research record
(`docs/recipes/<id>.md`, record.md) holds all of it. Every alternative says where it comes from —
the local majority's minority, what France can't find, a diet, or the palate: a « Plus doux » (or
any `taste`) offered for a French palate is marked « palais », so the user sees it is an adaptation,
not the tradition.

```text
# <Titre> — brouillon

**Type** : recette du carnet | déclinaison de <mère> | préparation | page d'une carte existante
**Id** : `<id>` · **slugs** : fr `<slug-fr>`, en `<slug-en>`
**Nom d'origine** : <nom dans sa langue et son écriture> · <romanisation savante> (`<lang>`)

## Version et sources

<« N sources locales seulement » en tête, quand il y en a moins de trois.>

La version retenue — le consensus local : de quel lieu, telle qu'on la cuisine aujourd'hui —, en
deux phrases. Ou, quand la base est ta recette : ce qu'elle est, et ce que la version traditionnelle
est.

- Sources : <n> locales (<langue>), <m> de recoupement (fr/en) — la liste complète dans
  `docs/recipes/<id>.md`
  - L1 <titre> — <auteur>, <type>
  - F1 <titre> — <auteur>, <type>
- Ce qui fait consensus : <les ingrédients et ratios, les étapes, les temps sur lesquels toutes
  s'accordent>
- Ce qui diverge, et ce que j'en fais :
  - <point> — <L1, L2> contre <L3> → la ligne suit la majorité ; « Ou » <…> (minorité sérieuse)
  - <point> — introuvable en France → « À défaut » <…>
  - <point> — change le nom du plat → déclinaison proposée (« À cocher »)
  - <point> — égalité ou doute → tranché par toi : <ta réponse>
- Pour un palais français : <ligne> → « Plus doux » <…> (ce que ça adoucit : piment, fermenté,
  abats, amertume, texture) — ou « — »

## Écarts avec ta recette

Seulement quand la base est ta recette : chaque écart avec la version traditionnelle (une quantité,
un ingrédient, une étape, un temps), et ce que je propose — l'ajouter en alternative, le corriger,
ou rien. Rien n'est changé sans ta décision. Sinon « — ».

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
  - Ou / À défaut / Sans … / Plus doux : <quantité> <nom> – <ce que ça change> (`<ref>`) ·
    <d'où : minorité L3 | introuvable en France | palais | régime>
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
- [ ] Déclinaisons possibles : <nom> — ce qui change (<les sources qui la cuisinent>, ou une idée)
- [ ] Famille : rattacher à <mère> ?
- [ ] Étiquette : <idée> — famille, règle
- [ ] Images : croquis du plat (encre et lavis), carte postale, planches/croquis des fiches

## Ce qui reste incertain

Ce que tu n'as pas pu trancher quand je te l'ai demandé — les égalités et les doutes de la recherche
te sont posés avant le brouillon (`AskUserQuestion`) ; ne reste ici que ce que tu as laissé ouvert,
avec ses sources de part et d'autre, et ce qui apparaît en relisant.
```

In English (`content/en`), the same content follows once the draft is validated — it isn't shown
in the draft unless the user asks.
