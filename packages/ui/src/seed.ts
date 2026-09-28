/**
 * Deterministic seeds for objects "laid down by hand" — stamps, polaroids,
 * notes, photos. The same text always gives the same wear, the same tear,
 * the same creases and the same tilt: a render that is stable from one
 * session to the next, never random.
 */

/** Stable, positive hash of a string. */
export function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** Stable angle derived from the text, in [−spread, spread], to a tenth of a degree. */
export function jitter(seed: string, spread: number): number {
  return Math.round((((hashStr(seed) % 25) / 24) * 2 * spread - spread) * 10) / 10;
}

/**
 * Reproducible pseudo-random sequence in [0, 1) — a linear congruential
 * generator (Numerical Recipes), enough to draw a torn edge that is always
 * identical.
 */
export function seededRandom(seed: number): () => number {
  let s = (seed || 1) >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
