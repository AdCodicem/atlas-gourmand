import type { MetaDescriptor } from "react-router";
import { DEFAULT_LANG, hrefOf, LANGS, type Lang, type Route } from "@atlas-gourmand/site/paths";

/**
 * The site's absolute origin, for the canonical and alternate links and the structured data:
 * `www`, which the apex redirects to (`infra/`). `VITE_SITE_URL` sets another.
 */
export const SITE_URL = (import.meta.env?.VITE_SITE_URL ?? "https://www.atlas-gourmand.fr").replace(
  /\/$/,
  "",
);

/**
 * Whether the site asks to be indexed: not until M03 publishes its recipes, which sets
 * `VITE_INDEXABLE=true` in `deploy.yml` — a preview never does. Off, every page says `noindex`,
 * and nothing hides it from a crawler (no sitemap, no `Disallow`): it must read the `noindex`.
 */
export const INDEXABLE = import.meta.env?.VITE_INDEXABLE === "true";

/** A page's absolute address in a language. */
export const absoluteHref = (route: Route, lang: Lang) => `${SITE_URL}${hrefOf(route, lang)}`;

/** What a page says of itself in its `<head>`. */
export interface PageHead {
  /** The page, the same in every language */
  route: Route;
  /** The language it is read in */
  lang: Lang;
  /** Its `<title>`, the site's name included (`titled`) */
  title: string;
  /** `false`: never indexed, whatever the site says — a page waiting for its milestone */
  indexable?: boolean;
  /** Its structured data, a schema.org object (`websiteJsonLd`, `recipeJsonLd`…) */
  jsonLd?: object;
}

/**
 * A page's `<head>`, written by its route's `meta`: the title, the canonical link (its own
 * absolute address — `meta`, not `links`, since a route module serves both languages and only
 * `meta` knows which), the alternates (each language, and French as the x-default), the robots
 * directive and the JSON-LD.
 */
export function head({ route, lang, title, indexable = true, jsonLd }: PageHead): MetaDescriptor[] {
  return [
    { title },
    { tagName: "link", rel: "canonical", href: absoluteHref(route, lang) },
    ...LANGS.map((l) => ({
      tagName: "link",
      rel: "alternate",
      hrefLang: l,
      href: absoluteHref(route, l),
    })),
    {
      tagName: "link",
      rel: "alternate",
      hrefLang: "x-default",
      href: absoluteHref(route, DEFAULT_LANG),
    },
    { name: "robots", content: INDEXABLE && indexable ? "index, follow" : "noindex" },
    // React Router writes it escaped as `serializeJsonLd` would (`<`, `>`, `&`, line separators).
    ...(jsonLd ? [{ "script:ld+json": jsonLd }] : []),
  ];
}
