# The draft

Written in French, readable by a cook, before any code. Fill every section; write « — » where a
section doesn't apply, never leave one out. The ids in `code` are what the code will use.

« Version et sources » summarizes the research (research.md) for the user; the research record
(`docs/recipes/<id>.md`, record.md, in French) holds all of it. Every alternative says where it
comes from — the local majority's minority, what France can't find, a diet, or the original kept
behind a palate adaptation (« original »). « Adaptations au palais français » lists what the page's
default changes from the local consensus, each with what the original does; the user validates
them one by one before the draft is.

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

## Adaptations au palais français

Ce que la page montre par défaut à la place du consensus local — le moins possible, jamais ce qui
fait le plat. Chacune reste à un clic. « — » quand il n'y en a pas.

- <ligne> — l'original : <ce qu'il fait> (<sources>) → par défaut : <l'adaptation> ; l'original
  reste <ligne facultative retirée par défaut, « comme à <lieu> » | alternative « Plus relevé » /
  « Comme à <lieu> »> — <validée | refusée par toi>

## Écarts avec ta recette

Seulement quand la base est ta recette : chaque écart avec la version traditionnelle (une quantité,
un ingrédient, une étape, un temps), et ce que je propose — l'ajouter en alternative, le corriger,
ou rien. Rien n'est changé sans ta décision. Sinon « — ».

## Consignes de la famille

Pour une recette d'une famille — une déclinaison, ou une mère qui en a : chaque consigne de la
famille (le dossier de la mère, « Consignes ») et celles que tu viens de donner, et ce qu'elle
devient ici. Pour une mère, les déclinaisons qu'une consigne nouvelle touche. Sinon « — ».

- C<n> <consigne> (donnée sur `<id>`, portée <famille | cette recette>) → <héritée | adaptée :
  comment | écartée : pourquoi | sans objet> — <évidente, appliquée d'office | à trancher, posée
  avant le brouillon>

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
  - Ou / À défaut / Sans … / Plus relevé : <quantité> <nom> – <ce que ça change> (`<ref>`) ·
    <d'où : minorité L3 | introuvable en France | original | régime>
…

## Les étapes

1. **<Titre>** (`<step-id>`) · minuteur <durée> · utilise `<refs>` · a besoin de `<refs>`
   - <une action à l'infinitif, avec les [[ref|mots]] et {{ref|mots}}, ((jusqu'à <repère>))>
   - <une action par ligne, 100 caractères environ, 5 lignes au plus>
   - Ou <une option>
…

(Une étape d'une seule action s'écrit en une phrase, sans liste.)

**L'astuce du carnet** : …

## Ustensiles et gestes

- Ustensiles : <nom> (`<id>`, fiche existante | à créer | sans fiche) — à défaut : …
- Gestes : <nom> (`<technique-id>`, fiche existante | à créer)
- Coupes dessinées : <ligne> → <coupe> (<mesures en mm>)

## Le carnet de voyage

- Chapeau : « … »
- Récit (4 à 6 phrases de faits, sans première personne) : « … » — signé « <Lieu, graphie locale> »,
  sans date
  - chaque fait du récit, ses sources (L1, F2…) ; ce qui est resté incertain et a été écarté
- Lieu (réel, lié au plat, sinon la région) : <libellé>, <lat>, <lon> — note : « … »
- Ville ou zone : <ville : épingle seule | zone : terroir lavé> — pour une zone, le contour (8 à 16
  points `[lon, lat]`) et sa source (périmètre d'un PNR, aire d'une AOP, limites d'une province) ;
  en France, le département (`FR-NN`) et sa région
- Croquis du plat : ce qu'il montre « … », légende « … »
- Carte postale : <carte ancienne réelle | photo historique | à générer> — <fichier, auteur, date,
  source, licence> — légende « <lieu, date de l'image> », imprimé « … » (photo seulement), crédit
  « … » (image historique seulement)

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
