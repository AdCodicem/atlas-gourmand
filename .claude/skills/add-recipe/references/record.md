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

## Consignes

Ce que tu as demandé à la recette — un point tranché, une adaptation validée ou refusée, une
correction, une préférence —, une entrée chacune ; le détail reste dans « Décisions » et
« Adaptations », la consigne y renvoie. **Dans le dossier d'une mère**, aussi les consignes de portée
« famille » données sur une déclinaison, et leur sort chez chaque membre : c'est ce qu'une
déclinaison écrite plus tard lit d'abord. **Dans celui d'une déclinaison**, ses consignes de portée
« cette recette », puis un renvoi au dossier de sa mère pour celles de la famille. « — » quand rien
n'a été demandé.

- **C<n> — <la consigne en quelques mots>** (donnée sur `<id>`, <AAAA-MM-JJ> ; portée <famille |
  cette recette>) : <ce qui a été demandé, renvoi à « Décisions » ou « Adaptations »>
  - `<id d'un membre>` : <héritée | adaptée — comment | écartée — pourquoi | sans objet | à
    trancher><, évidente : appliquée d'office>

Sort : **héritée** (le membre l'a telle quelle, par le code ou redite), **adaptée** (appliquée à sa
façon), **écartée** (ses sources, ou ce qui le fait, s'y opposent), **sans objet** (il n'a rien de ce
qu'elle touche), **à trancher** (posée, sans réponse encore).

## Terroir

Ville ou zone (ADR 0016) : une ville reste une épingle seule — le dire et s'arrêter là. Une zone :
le contour retenu (`TERROIRS["CC|regionId"]`, 8 à 16 points), ce qu'il suit (périmètre d'un parc,
aire d'une AOP, limites d'une province, fleuves et chaînes qui la bornent) et pourquoi celui-là
plutôt qu'un plus large, ses sources (liens), ce qui a été écarté. Dans un pays détaillé (la
France), le département (`FR-NN`) et sa région, où tombe l'épingle. Une déclinaison au même lieu
renvoie à sa mère.

## Faits du récit

Chaque fait que le récit de la page rapporte (histoire et origine, reconnaissances, façon de le
manger, aujourd'hui, autre fait notable), une ligne chacun, avec ses sources — idéalement trois
sérieuses, locales d'abord (`L` / `F` du tableau des sources, ou numérotées à part `R1`, `R2`…
quand elles ne servent qu'au récit) — et son statut : **vérifié**, **une seule source** (dite
faisant autorité : le texte d'une loi, la fiche UNESCO), **légende** (écrit comme tel sur la page :
« selon un récit répandu »). Puis ce qui a été lu et écarté (incertain, contredit, invérifiable), et
pourquoi — rien de cela n'est écrit sur la page.

| Fait | Sources | Statut |
| ---- | ------- | ------ |
|      |         |        |

Le lieu de la page (son épingle, sa note) et la carte postale : ce qui les lie au plat, leurs
sources ; pour la carte postale, le fichier retenu (titre, auteur, date, source, licence et sa
raison), ou ce qui a été cherché sans rien trouver.

## Ta recette

Quand ta recette est la base : chaque écart avec la version traditionnelle (une quantité, un
ingrédient, une étape, un temps), et ce que tu as décidé — gardé, mis en alternative, corrigé.
« — » sinon.
```

Update the record when the draft changes after the user's review (a decision they took, a source
they added): it states what the recipe is, not what was first proposed.
