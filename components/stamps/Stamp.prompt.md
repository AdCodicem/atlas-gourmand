Tampon visa de passeport : marque le pays/région d'origine d'une recette. Formes et encres variées pour un mur de tampons vivant ; `worn` (défaut) donne l'encre imparfaite, `worn={false}` le rendu net.

```jsx
<Stamp country="Việt Nam" region="Hanoï" date="12 mars 2026" tilt={-3} />
<Stamp shape="rect" ink="blue" country="Mexique" region="Puebla" />
<Stamp shape="hex" ink="green" country="Maroc" size={130}><IconLucide/></Stamp>
```

Toujours une légère rotation (`tilt`) quand le tampon est posé sur une page ou une photo ; `animate` pour l'effet « coup de tampon ».
