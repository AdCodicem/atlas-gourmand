import { readFile, stat } from "node:fs/promises";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { extname, join, resolve, sep } from "node:path";

/*
 * The built site served as Azure Static Web Apps serves it, from its own
 * `staticwebapp.config.json`: the routes (a redirect, or headers — an exact path or a trailing
 * wildcard, the first that matches), `trailingSlash: "never"` (an address with a trailing slash,
 * or a folder's `index.html`, answers a 301 to the one without), a folder's `index.html`, the 404
 * page, the MIME types, and the global headers on every answer, a route's own overriding them.
 * Only what the site's config uses — the SWA CLI's emulator doesn't apply `trailingSlash`.
 */

interface SwaConfig {
  trailingSlash?: "never";
  routes?: {
    route: string;
    redirect?: string;
    statusCode?: number;
    headers?: Record<string, string>;
  }[];
  responseOverrides?: Record<string, { rewrite?: string }>;
  globalHeaders?: Record<string, string>;
  mimeTypes?: Record<string, string>;
}

/** Whether a route matches a path: exactly, or by its prefix when it ends with `*`. */
const matches = (route: string, path: string) =>
  route.endsWith("*") ? path.startsWith(route.slice(0, -1)) : route === path;

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".webmanifest": "application/manifest+json",
  ".xml": "text/xml",
  ".txt": "text/plain",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
};

async function fileAt(path: string): Promise<string | undefined> {
  const found = await stat(path).catch(() => undefined);
  if (found?.isFile()) return path;
  if (found?.isDirectory()) return fileAt(join(path, "index.html"));
  return undefined;
}

/**
 * Serves `root` on `port` (a free one when 0); resolves with its origin — on `localhost`, the same
 * site as a local API's — and the server to close.
 */
export async function serveBuild(
  root: string,
  port = 0,
): Promise<{ origin: string; server: Server }> {
  const config = JSON.parse(
    await readFile(join(root, "staticwebapp.config.json"), "utf8"),
  ) as SwaConfig;
  const types = { ...TYPES, ...config.mimeTypes };
  const server = createServer((req, res) => {
    void (async () => {
      const path = decodeURIComponent(new URL(req.url ?? "/", "http://localhost").pathname);
      const route = config.routes?.find((r) => matches(r.route, path));
      for (const [name, value] of Object.entries({ ...config.globalHeaders, ...route?.headers }))
        res.setHeader(name, value);
      if (route?.redirect) {
        res.writeHead(route.statusCode ?? 302, { location: route.redirect }).end();
        return;
      }
      if (config.trailingSlash === "never" && path !== "/" && /\/(index\.html)?$/.test(path)) {
        res.writeHead(301, { location: path.replace(/\/(index\.html)?$/, "") }).end();
        return;
      }
      // Never a file outside the build: an encoded « ../ » reads as the 404 page.
      const within = resolve(root, `.${path}`);
      const file = within.startsWith(resolve(root) + sep) ? await fileAt(within) : undefined;
      if (file) {
        res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
        res.end(await readFile(file));
        return;
      }
      const notFound = config.responseOverrides?.["404"]?.rewrite;
      res.writeHead(404, { "content-type": TYPES[".html"] });
      res.end(notFound ? await readFile(join(root, notFound)) : "");
    })();
  });
  await new Promise<void>((done) => server.listen(port, "127.0.0.1", done));
  const { port: bound } = server.address() as AddressInfo;
  return { origin: `http://localhost:${bound}`, server };
}
