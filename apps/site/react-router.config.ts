import type { Config } from "@react-router/dev/config";
import { prerenderPaths } from "./app/paths";

/**
 * Static HTML, one page per address (SSG): no server at run time. Each path below is rendered at
 * build time into `build/client/<path>/index.html`, then hydrated in the browser.
 */
export default {
  ssr: false,
  prerender: prerenderPaths,
} satisfies Config;
