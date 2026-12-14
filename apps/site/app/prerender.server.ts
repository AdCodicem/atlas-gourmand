import { join } from "node:path";
import { createServer, isRunnableDevEnvironment } from "vite";
import type { SlugTable } from "@atlas-gourmand/site/paths";
import type * as Content from "./content.server";

/*
 * What the prerender needs of the content: the published recipes' slugs, which their addresses
 * are written with. `react-router.config.ts` runs in Node through React Router's own loader, which
 * can't load the content — its components' CSS Modules and its pictures need Vite's plugins, which
 * that loader doesn't start. So the slugs are read where they are written (`/add-recipe` keeps
 * them on the recipe's card), by a Vite server of the prerender's own — no config file, no port,
 * no watcher, the build's plugins aside — that loads `content.server.ts` as the build's loaders
 * do. Run in Node at build time, never in the browser.
 */

/**
 * The published recipes' slugs (`publishedSlugs()`), read from the content through Vite; `app` is
 * the folder of `content.server.ts`. About a second: a build asks once (`react-router.config.ts`
 * keeps the answer), however often React Router asks for the pages.
 */
export async function readPublishedSlugs(app: string): Promise<SlugTable> {
  const server = await createServer({
    configFile: false,
    root: join(app, ".."),
    mode: "production",
    logLevel: "warn",
    appType: "custom",
    // Middleware mode: the plugins start without a port; no HMR, no socket, no watcher.
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  try {
    const ssr = server.environments.ssr;
    if (!isRunnableDevEnvironment(ssr))
      throw new Error("Vite's ssr environment can't run modules: the content can't be read.");
    const content = (await ssr.runner.import(join(app, "content.server.ts"))) as typeof Content;
    return content.publishedSlugs();
  } finally {
    await server.close();
  }
}
