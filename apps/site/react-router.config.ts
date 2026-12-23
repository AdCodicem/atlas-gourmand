import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Config } from "@react-router/dev/config";
import type { SlugTable } from "@atlas-gourmand/site/paths";
import { apiOriginOf, writePolicies } from "./app/csp.server";
import { indexableOf, originOf } from "./app/head";
import { CHECKED_PATHS, prerenderPaths } from "./app/paths";
import { prunePictures } from "./app/pictures.server";
import { readPublishedSlugs } from "./app/prerender.server";
import { writeSitemap } from "./app/sitemap.server";

/** The published recipes' slugs, read from the content once per build (`prerender.server.ts`). */
let slugs: Promise<SlugTable> | undefined;

/**
 * Static HTML, one page per address (SSG): no server at run time. Each path below is rendered at
 * build time into `build/client/<path>/index.html`, then hydrated in the browser — a published
 * recipe's at its slug in each language.
 */
export default {
  ssr: false,
  async prerender() {
    slugs ??= readPublishedSlugs(fileURLToPath(new URL("app", import.meta.url)));
    return prerenderPaths(await slugs);
  },
  async buildEnd({ reactRouterConfig, viteConfig }) {
    const client = join(reactRouterConfig.buildDirectory, "client");
    // Once every page is rendered: each one's content security policy, listing its own inline
    // scripts (ADR 0010).
    const api = apiOriginOf(viteConfig.env.VITE_API_ORIGIN);
    const pages = await writePolicies(client, {
      api,
      // As `CHECKED` says in the pages (`app/turnstile.tsx`): no form is checked without an API.
      checked: api && viteConfig.env.VITE_TURNSTILE_SITE_KEY?.trim() ? CHECKED_PATHS : new Set(),
    });
    console.info(`Content security policy written into ${pages} pages.`);
    // The content's pictures no page shows: the content finds them all, the site serves its own.
    const unshown = await prunePictures(client);
    console.info(`${unshown.length} pictures no page shows taken out of the build.`);
    // Then, once the site asks to be indexed, its sitemap and robots.txt (#75). The switch and
    // the origin as the build read them (`.env.production` under the environment's own), the
    // very values the pages were rendered with.
    const listed = await writeSitemap(client, {
      indexable: indexableOf(viteConfig.env.VITE_INDEXABLE),
      origin: originOf(viteConfig.env.VITE_SITE_URL),
    });
    console.info(
      listed > 0
        ? `Sitemap written, ${listed} pages, and robots.txt.`
        : "Not indexable: every page says noindex, and there is no sitemap nor robots.txt.",
    );
  },
} satisfies Config;
