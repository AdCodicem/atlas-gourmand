import { useTranslation } from "react-i18next";
import type frSite from "./locales/fr/site.json";
import { DEFAULT_LANG, LANGS, type Lang } from "./paths";

/*
 * The frame's words come from the `site` namespace of the app's i18next instance, handed down by
 * react-i18next's `I18nextProvider`. The components never import the catalogs (`./catalogs`):
 * the app puts them in its instance, however it delivers them.
 */

/** The namespace the site's shared words live in. */
export const SITE_NS = "site";

/** The French catalog is the reference: its shape types every key. */
export type SiteCatalog = typeof frSite;

type PluralSuffix = "_zero" | "_one" | "_two" | "_few" | "_many" | "_other";
type StripPlural<K extends string> = K extends `${infer B}${PluralSuffix}` ? B : K;
type Paths<T, P extends string = ""> = {
  [K in keyof T & string]: T[K] extends string ? StripPlural<`${P}${K}`> : Paths<T[K], `${P}${K}.`>;
}[keyof T & string];

/** A key of the `site` catalog: `"menu.map"`, `"display.label"` (plural forms folded). */
export type SiteKey = Paths<SiteCatalog>;

/** The site's `t`: only its own keys, interpolation values as i18next takes them. */
export type SiteT = (key: SiteKey, options?: Record<string, unknown>) => string;

/** The language a locale is read in: the pseudo-locale (`fr-XA`) is French, anything else too. */
export function langOfLocale(locale: string | undefined): Lang {
  const base = (locale ?? DEFAULT_LANG).toLowerCase().split("-")[0];
  return LANGS.find((l) => l === base) ?? DEFAULT_LANG;
}

/** The frame's words, and the language the page is read in. */
export function useSiteTranslation(): { t: SiteT; lang: Lang } {
  const { t, i18n } = useTranslation(SITE_NS);
  return { t: t as unknown as SiteT, lang: langOfLocale(i18n.language) };
}

/**
 * Each language named in itself — « Français », "English" — never translated: a reader looks for
 * their own language's name, and a screen reader says it in its voice (`lang`).
 */
export const LANGUAGE_NAMES: Readonly<Record<Lang, string>> = { fr: "Français", en: "English" };
