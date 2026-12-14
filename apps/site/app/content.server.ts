import type { JsonLd } from "@atlas-gourmand/ui";
import {
  CONTENT_SLUGS,
  recipeData,
  recipeStructuredData,
  type RecipeData,
} from "@atlas-gourmand/site/content";
import { hrefOf, type Lang, type Slugged, type SlugTable } from "@atlas-gourmand/site/paths";
import { SITE_URL } from "./head";
import { isPublished, PUBLISHED } from "./published";

/*
 * The content, as the site's loaders read it at build time (ADR 0013): the published recipes'
 * slugs, and a recipe's page in one language. A `.server` module: React Router refuses to let it
 * reach the browser's bundle, so the content never does — a page carries its slice in its HTML
 * and in its `.data`. The prerender reads its slugs too, through Vite (`prerender.server.ts`).
 */

let published: SlugTable | undefined;

/**
 * The site's slug table: the published recipes alone, in the list's order, each with its slug in
 * every language — nothing else of the content, which has no page yet. Every page carries it (the
 * root's loader), so a link, the language menus and a page's alternates write a recipe's address
 * in either language. A listed recipe the content doesn't have fails the build.
 */
export function publishedSlugs(): SlugTable {
  if (published) return published;
  const recipes = CONTENT_SLUGS.recipe ?? [];
  const recipe = PUBLISHED.map((id): Slugged => {
    const found = recipes.find((r) => r.id === id);
    if (!found) throw new Error(`published.ts lists « ${id} », which the content doesn't have.`);
    return { id, slugs: { ...found.slugs } };
  });
  return (published = { recipe });
}

/** A recipe's page, as its loader hands it: the recipe, its slice, its structured data. */
export interface RecipePageData {
  id: string;
  /** What the page shows, in its language — its family only the published recipes */
  data: RecipeData;
  /** Its `Recipe` — the journal's recipe as written — and its trail's `BreadcrumbList` */
  jsonLd: JsonLd[];
}

/**
 * The published recipe at this slug, read in a language — `undefined` for a slug the site doesn't
 * serve. Its trail is home, then the dish: the country comes with its page (M05).
 */
export function recipePage(lang: Lang, slug: string | undefined): RecipePageData | undefined {
  const slugs = publishedSlugs();
  const id = slugs.recipe?.find((r) => r.slugs[lang] === slug)?.id;
  if (!id) return undefined;
  const data = recipeData(id, lang, { published: isPublished });
  const jsonLd = recipeStructuredData(data, {
    absolute: (path) => `${SITE_URL}${path}`,
    hrefOf: (route, l) => hrefOf(route, l, slugs),
  });
  return { id, data, jsonLd };
}
