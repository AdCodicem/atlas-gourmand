---
"@atlas-gourmand/ui": minor
---

Les tampons ne portent plus ni date ni mention douanière : les props `date` et `mention` disparaissent de `Stamp` (et `date` de `ExplorerBadge`). Le tampon se limite désormais au nom du pays, à la région, au code visa et au n° de tampon — la place libérée revient au motif du pays, qui devient l'élément dominant de chaque forme (+13 % à +72 % de surface selon la forme, ~+40 % en moyenne ; seuls le triangle et le losange restent bridés par leur géométrie).

Les compositions ont été rééquilibrées en conséquence : sur `hex` et `octagon` le nom du pays passe sur l'arc du haut (comme sur `round` et `oval`) et le motif occupe tout le centre ; la colonne de texte de `rect` se resserre à droite et se recentre verticalement ; `trapeze`, `postage` et `banner` récupèrent leur bandeau haut ; le viewBox de `banner` perd la bande vide du bas. Sur `rect`, le n° de tampon — jusqu'ici alternative à la date — est désormais toujours affiché.
