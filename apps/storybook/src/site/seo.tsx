import {
  breadcrumbJsonLd,
  itemListJsonLd,
  LANGS,
  serializeJsonLd,
  type Crumb,
  type JsonLd,
  type Locale,
} from "@atlas-gourmand/ui";
import {
  contentOf,
  recipeBetween as siteBetween,
  type RecipeData,
  type SiteAddresses,
  type TrailStep,
} from "@atlas-gourmand/site/content";
import { absolute, hrefOf, SLUGS, type Route } from "./routes";

/*
 * What the mockup's pages tell a search engine. A recipe's and the home page's structured data are
 * `@atlas-gourmand/site`'s (`recipeStructuredData`, `homeStructuredData`, written from the page's
 * slice), which the site writes into each page's head; the mockup writes them, and the other pages',
 * into its body. The shapes are `@atlas-gourmand/ui`'s (`recipeJsonLd`…).
 *
 * Everything is written in the page's language — its locale, as its address says: the names from
 * the content, the URLs in that language. Each page also names its versions in the other languages
 * (`alternates`).
 */

/** Where the mockup's pages are: what the site's structured data build their URLs from. */
export const ADDRESSES: SiteAddresses = { absolute, hrefOf };

/**
 * What the mockup's recipe trail puts between home and the dish, by the site's rule: Explorer, then
 * the recipe's places that have a page — every detailed country's place, in the mockup.
 */
export function recipeBetween(data: RecipeData): TrailStep[] {
  return siteBetween(data, (id) => SLUGS.place?.some((p) => p.id === id) ?? false);
}

/**
 * The page in each language the site speaks, for `<link rel="alternate" hreflang>`: every
 * language's address, absolute, then `x-default` — the French, the journal's own language — for
 * a reader whose language the site doesn't speak.
 */
export function alternates(route: Route): Array<{ hreflang: string; href: string }> {
  return [
    ...LANGS.map((lang) => ({ hreflang: lang, href: absolute(hrefOf(route, lang)) })),
    { hreflang: "x-default", href: absolute(hrefOf(route, "fr")) },
  ];
}

/** The trail as structured data: the same steps, the last one at the page's own URL. */
function trailJsonLd(trail: Crumb[], url: string): JsonLd {
  return breadcrumbJsonLd(
    trail.map((step) => ({
      name: String(step.label),
      url: step.href ? absolute(step.href) : url,
    })),
  );
}

/**
 * Writes a page's head data where a crawler reads it: one script of structured data, its JSON
 * escaped so no string in it can close the script — and, given the page's `route`, its versions in
 * the other languages (`<link rel="alternate" hreflang>`, see `alternates`).
 */
export function StructuredData({ data, route }: { data: JsonLd[]; route?: Route }) {
  return (
    <>
      {route &&
        alternates(route).map(({ hreflang, href }) => (
          <link key={hreflang} rel="alternate" hrefLang={hreflang} href={href} />
        ))}
      <script
        type="application/ld+json"
        // JSON escaped by serializeJsonLd: nothing in the data can close the script.
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
      />
    </>
  );
}

/** Any page's trail, as structured data — `path` is the page's own, in its language. */
export function trailStructuredData(trail: Crumb[], path: string): JsonLd[] {
  return [trailJsonLd(trail, absolute(path))];
}

/** The recipes a page lists, each with its own page — « Dans le carnet » on a sheet. */
export function recipeListStructuredData(ids: string[], name: string, locale: Locale): JsonLd[] {
  const { lang } = contentOf(locale);
  return [
    itemListJsonLd(
      ids.map((id) => ({ url: absolute(hrefOf({ screen: "recipe", id }, lang)) })),
      name,
    ),
  ];
}
