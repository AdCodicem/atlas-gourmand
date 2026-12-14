import type { MetaDescriptor } from "react-router";
import {
  DEFAULT_LANG,
  hrefOf,
  LANGS,
  type Lang,
  type Route,
  type SlugTable,
} from "@atlas-gourmand/site/paths";

/**
 * The origin a build writes, from `VITE_SITE_URL`: `www`, which the apex redirects to (`infra/`),
 * unless it names another. An empty value is no origin — what `${{ vars.SITE_URL }}` gives a
 * workflow when the variable is missing —, so the default stands rather than relative links.
 */
export const originOf = (value: string | undefined) =>
  (value || "https://www.atlas-gourmand.fr").replace(/\/$/, "");

/** The site's absolute origin, for the canonical and alternate links and the structured data. */
export const SITE_URL = originOf(import.meta.env?.VITE_SITE_URL);

/** Whether a value of `VITE_INDEXABLE` opens the site: `true`, and nothing else. */
export const indexableOf = (value: string | undefined) => value === "true";

/**
 * Whether the site asks to be indexed: `VITE_INDEXABLE` in `apps/site/.env.production`, the code a
 * release's tag carries — never a workflow's, which rebuilds whatever tag it deploys (#75). It says
 * `false` until M03's opening, released as `v1.0.0`, so a rollback to a `0.x` tag hides the site
 * again; a preview's build forces it off (`site.yml`: an environment variable outranks the file).
 * Off, every page says `noindex` and the build writes no sitemap and no `robots.txt`: nothing
 * hides a page from a crawler, which must read the `noindex`. On, the pages say `index, follow`
 * but a waiting one, and `buildEnd` lists them in the sitemap (`sitemap.server.ts`).
 */
export const INDEXABLE = indexableOf(import.meta.env?.VITE_INDEXABLE);

/** A page's absolute address in a language — a recipe's at its slug in that language. */
export const absoluteHref = (route: Route, lang: Lang, slugs?: SlugTable) =>
  `${SITE_URL}${hrefOf(route, lang, slugs)}`;

/** What a page says of itself in its `<head>`. */
export interface PageHead {
  /** The page, the same in every language */
  route: Route;
  /** The language it is read in */
  lang: Lang;
  /** Its `<title>`, the site's name included (`titled`) */
  title: string;
  /** What it is about, in a sentence or two — its lead: what a search engine may show under it */
  description?: string;
  /** The published content's slugs (the root's): a page whose address has one is written with it */
  slugs?: SlugTable;
  /** `false`: never indexed, whatever the site says — a page waiting for its milestone */
  indexable?: boolean;
  /**
   * Its structured data: a schema.org object (`websiteJsonLd`), or several — a recipe and its
   * trail —, each in a block of its own
   */
  jsonLd?: object | readonly object[];
}

/**
 * A page's `<head>`, written by its route's `meta`: the title, the description, the canonical
 * link (its own absolute address — `meta`, not `links`, since a route module serves both languages
 * and only `meta` knows which), the alternates (each language, and French as the x-default), the
 * robots directive and the JSON-LD.
 */
export function head({
  route,
  lang,
  title,
  description,
  slugs,
  indexable = true,
  jsonLd,
}: PageHead): MetaDescriptor[] {
  const blocks = jsonLd === undefined ? [] : Array.isArray(jsonLd) ? jsonLd : [jsonLd];
  return [
    { title },
    ...(description ? [{ name: "description", content: description }] : []),
    { tagName: "link", rel: "canonical", href: absoluteHref(route, lang, slugs) },
    ...LANGS.map((l) => ({
      tagName: "link",
      rel: "alternate",
      hrefLang: l,
      href: absoluteHref(route, l, slugs),
    })),
    {
      tagName: "link",
      rel: "alternate",
      hrefLang: "x-default",
      href: absoluteHref(route, DEFAULT_LANG, slugs),
    },
    { name: "robots", content: INDEXABLE && indexable ? "index, follow" : "noindex" },
    // React Router writes each escaped as `serializeJsonLd` would (`<`, `>`, `&`, line separators).
    ...blocks.map((block) => ({ "script:ld+json": block })),
  ];
}
