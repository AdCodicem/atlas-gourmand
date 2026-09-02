---
"@atlas-gourmand/ui": patch
---

L'usure d'encre des tampons s'applique désormais aussi au symbole custom passé en `children` : il était jusqu'ici rendu hors du SVG, donc net et parfaitement centré au milieu d'un tampon usé. Il reçoit le même filtre (même graine, mêmes réglages, grain et bavure ramenés à l'échelle pixel du tampon) et, en `worn="heavy"`, la double frappe fantôme.
