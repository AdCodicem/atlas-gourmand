import { DEFAULT_LANG, LANGS, type Lang } from "@atlas-gourmand/site/paths";

/** The site's absolute origin, for canonical and alternate links and the structured data. */
export const SITE_URL = (
  import.meta.env?.VITE_SITE_URL ?? "https://atlas-gourmand.example"
).replace(/\/$/, "");

/** The `<link rel="alternate" hreflang>` of a page that exists in every language. */
export function alternates(pathFor: (lang: Lang) => string) {
  return [
    ...LANGS.map((lang) => ({
      rel: "alternate",
      hrefLang: lang,
      href: `${SITE_URL}${pathFor(lang)}`,
    })),
    { rel: "alternate", hrefLang: "x-default", href: `${SITE_URL}${pathFor(DEFAULT_LANG)}` },
  ];
}
