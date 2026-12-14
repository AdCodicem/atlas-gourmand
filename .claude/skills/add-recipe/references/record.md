# The research record

One per recipe, `docs/recipes/<id>.md` (the recipe's canonical id), **written in French** — the
maintainer reads it beside the French draft; CLAUDE.md « Language » makes the exception. Quotes keep
their language and script, followed by their French translation. Versioned with the recipe's code —
written on `feat/recipe-<id>`, left uncommitted with the rest — and never shown on the site. It is
what the draft's « Version et sources » and « Adaptations au palais français » summarize; the
method is research.md's. Ids, refs and code stay English, in backticks.

It keeps **the reference version whole** — the local consensus as the sources give it — and, apart,
what the page's default adapts from it. Fill every section; write « — » where one doesn't apply,
never leave one out. When the user's recipe was the base, say so in the first lines: the record then
compares it to the traditional version instead of setting the version.

```text
# <Titre> — dossier de recherche

- **Recette** : `<id>` · <recette du carnet | déclinaison de `<mother-id>` | préparation | page
  d'une carte existante>
- **Nom d'origine** : <nom dans son écriture> · <romanisation savante> (`<lang>`)
- **Lieu** : <pays> (`<CC>`), <région> (`<regionId>`) — ou le pays entier
- **Recherche** : <AAAA-MM-JJ> · **Base** : le consensus local | ta recette (<collée | photo |
  lien>)
- **Sources** : <n> locales, <m> étrangères<, « 2 sources locales seulement » quand moins de 3>

## La version de référence

Le consensus local, en entier : où on la cuisine, ce qui la définit, pourquoi c'est le consensus —
puis ses lignes (quantités pour <N> personnes) et ses étapes en bref, telles que les sources les
donnent, avant toute adaptation.

## Sources

| #   | Titre | Auteur | Pays | Langue | Type | Lien | Consultée le |
| --- | ----- | ------ | ---- | ------ | ---- | ---- | ------------ |
| L1  |       |        |      |        |      |      |              |
| F1  |       |        |      |        |      |      |              |

`L` une source locale, `F` une référence étrangère. Type : livre, institution, presse, école, site de
référence, vidéo. Une source lue mais écartée va sous le tableau, avec la raison (« ferme de
contenu », « recopie L2 », « illisible : 403 »).

## Comparaison

Ratios pour <1 kg de viande | 1 l de bouillon | une personne>, pour que les sources se comparent.

| Le cœur du plat     | L1  | L2  | L3  | F1  | Retenu |
| ------------------- | --- | --- | --- | --- | ------ |
| <ingrédient>        |     |     |     |     |        |
| <étape clé>         |     |     |     |     |        |
| <temps, température> |    |     |     |     |        |
| <le service>        |     |     |     |     |        |

Les citations sur lesquelles une décision repose, dans leur langue, puis traduites :

> « <original> » — L2
> « <traduction> »

## Décisions

Une ligne par point où les sources divergent : ce qui est retenu, la règle qui l'a retenu (majorité,
minorité sérieuse, introuvable en France, change le nom du plat, doute tranché par toi), et pourquoi.

## Alternatives et déclinaisons

- **Alternatives** : `<ref de la ligne>` → `<ref de l'alternative>` — `<sense>` — d'où : <L3, la
  minorité | la France | l'original gardé derrière une adaptation>
- **Lignes facultatives** : `<ref>` — gardée par défaut ou non, par combien de sources
- **Déclinaisons proposées** : <nom> — ce qui change, quelles sources la cuisinent
- **Tranché par toi** : <chaque point incertain posé, les options, ton choix>
- **Encore ouvert** : <ce que tu as laissé ouvert>

## Adaptations au palais français

Ce que le défaut de la page change à la version de référence, une ligne chacune : ce que fait
l'original, l'adaptation, comment l'original reste à un clic (ligne facultative retirée par défaut,
alternative `taste` « Plus relevé » / « Comme à <lieu> »), pourquoi, et ta validation. Les données
structurées de la page décrivent la version adaptée. « — » quand le plat n'en demande aucune.

## Ta recette

Quand ta recette est la base : chaque écart avec la version traditionnelle (une quantité, un
ingrédient, une étape, un temps), et ce que tu as décidé — gardé, mis en alternative, corrigé.
« — » sinon.
```

Update the record when the draft changes after the user's review (a decision they took, a source
they added): it states what the recipe is, not what was first proposed.
