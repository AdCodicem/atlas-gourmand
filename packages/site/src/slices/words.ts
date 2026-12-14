import { langOf, PSEUDO, pseudoDeep, type Lang, type Locale } from "@atlas-gourmand/ui";

/**
 * A namespace's catalog in a locale, for the words a slice writes itself (the trail's first step,
 * the site's description): the pseudo-locale mirrors the French, as the apps' instances do.
 */
export function catalogIn<T>(catalogs: Readonly<Record<Lang, T>>, locale: Locale): T {
  return locale === PSEUDO ? pseudoDeep(catalogs.fr) : catalogs[langOf(locale)];
}
