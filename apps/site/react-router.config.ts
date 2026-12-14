import { join } from "node:path";
import type { Config } from "@react-router/dev/config";
import { writePolicies } from "./app/csp.server";
import { indexableOf, originOf } from "./app/head";
import { prerenderPaths } from "./app/paths";
import { writeSitemap } from "./app/sitemap.server";

/**
 * Static HTML, one page per address (SSG): no server at run time. Each path below is rendered at
 * build time into `build/client/<path>/index.html`, then hydrated in the browser.
 */
export default {
  ssr: false,
  prerender: prerenderPaths,
  async buildEnd({ reactRouterConfig, viteConfig }) {
    const client = join(reactRouterConfig.buildDirectory, "client");
    // Once every page is rendered: each one's content security policy, listing its own inline
    // scripts (ADR 0010).
    const pages = await writePolicies(client);
    console.info(`Content security policy written into ${pages} pages.`);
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
