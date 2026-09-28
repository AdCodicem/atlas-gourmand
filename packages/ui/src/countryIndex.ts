/**
 * Mapping from "country name as written by hand" → ISO 3166-1 alpha-2 code.
 *
 * Components identify a country by its code (`countryCode`) and only display its
 * name. The journal's content, though, names countries the way you'd name them in
 * a sentence — « Việt Nam », « Grèce », « Vietnam », sometimes in English. This
 * module bridges the two for `lookupCountryCode()` / `lookupCountry()`
 * (`components/map/geo.ts`), for a caller that only has a name.
 */

/** Lowercase without diacritics — « Việt Nam » and « Viêt Nam » end up equal. */
export function normalizeName(s: string): string {
  return s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

/** Comparison key: the normalized name, without spaces or punctuation. */
export const countryKey = (s: string): string => normalizeName(s).replace(/[\s'’.\-,]/g, "");

/**
 * Index of the accepted spellings for a list of ISO2 codes. The names come from
 * `Intl.DisplayNames` (French, then English), that is from CLDR: no name table
 * to maintain here. `extra` adds the spellings carried by the dataset itself,
 * which take precedence — Natural Earth writes « Viêt Nam » where CLDR writes
 * « Vietnam », and both must resolve.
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
      continue; // Intl unavailable: ISO2 codes remain usable
    }
    for (const cc of codes) {
      try {
        const name = names.of(cc.toUpperCase());
        if (name && name !== cc.toUpperCase()) index.set(countryKey(name), cc);
      } catch {
        // code not recognized by CLDR — still reachable through its raw code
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
