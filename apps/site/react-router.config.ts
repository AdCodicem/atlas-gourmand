import { join } from "node:path";
import type { Config } from "@react-router/dev/config";
import { writePolicies } from "./app/csp.server";
import { prerenderPaths } from "./app/paths";

/**
 * Static HTML, one page per address (SSG): no server at run time. Each path below is rendered at
 * build time into `build/client/<path>/index.html`, then hydrated in the browser.
 */
export default {
  ssr: false,
  prerender: prerenderPaths,
  // Once every page is rendered: each one's content security policy, listing its own inline
  // scripts (ADR 0010).
  async buildEnd({ reactRouterConfig }) {
    const pages = await writePolicies(join(reactRouterConfig.buildDirectory, "client"));
    console.info(`Content security policy written into ${pages} pages.`);
  },
} satisfies Config;
