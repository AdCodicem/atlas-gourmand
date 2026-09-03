/**
 * Correspondance « nom de pays écrit à la main » → code ISO 3166-1 alpha-2.
 *
 * Le contenu du carnet nomme les pays comme on les nomme dans une phrase —
 * « Việt Nam », « Grèce », « Vietnam », parfois en anglais. Les jeux de données
 * géographiques, eux, sont indexés par code. Ce module fait le pont, et il est
 * partagé par les silhouettes de tampon (`motifs.tsx`) et la mappemonde
 * (`components/map/geo.ts`) pour que les deux reconnaissent exactement les
 * mêmes graphies.
 */

/** Minuscules sans diacritiques — « Việt Nam » et « Viêt Nam » se rejoignent. */
export function normalizeName(s: string): string {
  return s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

/** Clé de comparaison : la normalisation, sans espaces ni ponctuation. */
export const countryKey = (s: string): string => normalizeName(s).replace(/[\s'’.\-,]/g, "");

/**
 * Index des graphies acceptées pour une liste de codes ISO2. Les noms viennent
 * d'`Intl.DisplayNames` (français puis anglais), c'est-à-dire de CLDR : aucune
 * table de noms à maintenir ici. `extra` ajoute les graphies portées par le jeu
 * de données lui-même, qui priment — Natural Earth écrit « Viêt Nam » là où
 * CLDR écrit « Vietnam », et les deux doivent répondre.
 */
export function buildIsoIndex(
  codes: readonly string[],
  extra?: (code: string) => readonly (string | undefined)[],
): Map<string, string> {
  const index = new Map<string, string>();
  for (const cc of codes) index.set(cc, cc);
  for (const locale of ["fr", "en"]) {
    let names: Intl.DisplayNames | undefined;
    try {
      names = new Intl.DisplayNames([locale], { type: "region" });
    } catch {
      continue; // Intl indisponible : les codes ISO2 restent utilisables
    }
    for (const cc of codes) {
      try {
        const name = names.of(cc.toUpperCase());
        if (name && name !== cc.toUpperCase()) index.set(countryKey(name), cc);
      } catch {
        // code non reconnu par CLDR — accessible via son code brut
      }
    }
  }
  if (extra) {
    for (const cc of codes) {
      for (const name of extra(cc)) if (name) index.set(countryKey(name), cc);
    }
  }
  return index;
}
