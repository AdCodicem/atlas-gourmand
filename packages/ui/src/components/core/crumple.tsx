/**
 * Relief de papier froissé, partagé par les objets collés dans le carnet — la
 * note de `StoryCard`, la feuille de carte d'`AtlasMap` et de `Waypoint`, le
 * tirage de `Photo`. Interne au paquet, jamais exporté.
 *
 * `turbulence` (et non `fractalNoise`) parce que ses passages par zéro forment
 * justement des arêtes : ce sont les plis. Éclairé en rasant, il donne creux
 * sombres et crêtes claires, que la couche qui porte le filtre compose sur ce
 * qu'elle recouvre.
 *
 * Deux dosages. Sur du papier (par défaut), la couche se multiplie :
 * `diffuseConstant` ramène la surface plane à ~1 pour que le papier non plié ne
 * soit pas assombri, `feComponentTransfer` remonte le plancher pour doser la
 * profondeur des plis. Sur une photo (`midtone`), un multiply seul se perd
 * dans l'image — les creux d'une photo sombre ne s'y voient pas, et un tirage
 * brillant prend la lumière sur ses arêtes : la surface plane est ramenée au
 * gris moyen, que la couche compose en `soft-light`, si bien que les crêtes
 * éclaircissent et les creux assombrissent autour des vraies couleurs.
 */

/** Un froissage : taille des plis, relief, profondeur de l'ombre. */
export interface CrumpleSettings {
  /** `baseFrequency` de la turbulence — plus bas, plis plus larges */
  freq: string;
  octaves: number;
  /** `surfaceScale` : hauteur des arêtes sous la lumière rasante */
  relief: number;
  /**
   * Papier : part d'ombre gardée dans les creux, de 0 (aucune) à 1 (toute).
   * `midtone` : gain autour du gris moyen (≈ 1, au-delà les plis se durcissent).
   */
  depth: number;
  /** Relief centré sur le gris moyen, pour une couche en `soft-light` (photo) */
  midtone?: boolean;
}

/* Lumière plus rasante sur une photo : la surface plane y vaut sin(40°), que
   le transfert ramène à 0,5. */
const MID_ELEVATION = 40;
const MID_FLAT = Math.sin((MID_ELEVATION * Math.PI) / 180);

export function CrumpleFilter({
  id,
  seed,
  freq,
  octaves,
  relief,
  depth,
  midtone = false,
}: CrumpleSettings & { id: string; seed: number }) {
  const slope = depth;
  const intercept = midtone ? Math.round((0.5 - depth * MID_FLAT) * 1000) / 1000 : 1 - depth;
  return (
    <filter id={id} x="0" y="0" width="100%" height="100%">
      <feTurbulence
        type="turbulence"
        baseFrequency={freq}
        numOctaves={octaves}
        seed={seed % 9973}
        result="folds"
      />
      <feDiffuseLighting
        in="folds"
        surfaceScale={relief}
        diffuseConstant={midtone ? "1" : "1.12"}
        lightingColor="#ffffff"
        result="lit"
      >
        <feDistantLight azimuth="228" elevation={midtone ? MID_ELEVATION : 58} />
      </feDiffuseLighting>
      <feComponentTransfer in="lit" result="soft">
        <feFuncR type="linear" slope={slope} intercept={intercept} />
        <feFuncG type="linear" slope={slope} intercept={intercept} />
        <feFuncB type="linear" slope={slope} intercept={intercept} />
      </feComponentTransfer>
      <feComposite in="soft" in2="SourceGraphic" operator="in" />
    </filter>
  );
}
