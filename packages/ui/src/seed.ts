/**
 * Graines déterministes des objets « posés à la main » — tampons, polaroïds,
 * notes, photos. Le même texte donne toujours la même usure, la même
 * déchirure, les mêmes plis et la même inclinaison : un rendu stable d'une
 * session à l'autre, jamais aléatoire.
 */

/** Hash stable d'une chaîne, positif. */
export function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** Angle stable dérivé du texte, dans [−spread, spread], au dixième de degré. */
export function jitter(seed: string, spread: number): number {
  return Math.round((((hashStr(seed) % 25) / 24) * 2 * spread - spread) * 10) / 10;
}

/**
 * Suite pseudo-aléatoire reproductible dans [0, 1[ — congruence linéaire
 * (Numerical Recipes), de quoi dessiner un bord déchiré toujours identique.
 */
export function seededRandom(seed: number): () => number {
  let s = (seed || 1) >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
