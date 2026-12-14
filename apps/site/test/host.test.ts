import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { siteCatalogs } from "@atlas-gourmand/site/catalogs";
import { DEFAULT_LANG, LANGS } from "@atlas-gourmand/site/paths";
import { SITE_URL } from "../app/head";

/*
 * `pnpm test:host` — the deployed site as the host answers it, in plain HTTP: the origin named by
 * `HOST_ORIGIN` (a preview's address), production's (`SITE_URL`) when none is. `site.yml` runs it
 * after each deployment, a preview's or production's; by hand, it checks production. The host's
 * rules (`staticwebapp.config.json`, as this commit writes them) answer: `/` leads to the French
 * home, an address with a trailing slash to the one without, an unknown address gets the 404
 * page; in production, the apex leads to `www`. Every answer carries the security headers, the
 * host's own (HSTS, `nosniff`) included; the bundles are cached for good, the pages are not.
 */

const ORIGIN = (process.env.HOST_ORIGIN || SITE_URL).replace(/\/$/, "");
const PRODUCTION = ORIGIN === SITE_URL;

const config = JSON.parse(
  readFileSync(join(import.meta.dirname, "../public/staticwebapp.config.json"), "utf8"),
) as {
  routes: { route: string; headers?: Record<string, string> }[];
  globalHeaders: Record<string, string>;
};
const IMMUTABLE = config.routes.find((r) => r.route === "/assets/*")?.headers?.["Cache-Control"];

/** The host's answer, as it is: redirects not followed. */
const get = (path: string, origin = ORIGIN) => fetch(origin + path, { redirect: "manual" });

/** Where a redirect leads, as an absolute address. */
const target = (response: Response) =>
  new URL(response.headers.get("location") ?? "", response.url).href;

/** One of the page's bundles, read from its HTML. */
let bundle: string;

beforeAll(async () => {
  const html = await (await get(`/${DEFAULT_LANG}`)).text();
  bundle = /\/assets\/[\w.-]+\.js/.exec(html)?.[0] ?? "";
  if (!bundle) throw new Error(`No bundle in ${ORIGIN}/${DEFAULT_LANG}: is it the site?`);
});

describe(`the host at ${ORIGIN}`, () => {
  it("leads / to the French home", async () => {
    const response = await get("/");
    expect(response.status).toBe(301);
    expect(target(response)).toBe(`${ORIGIN}/${DEFAULT_LANG}`);
  });

  it.each(["/fr/", "/en/map/"])(
    "leads %s to the address without its trailing slash",
    async (path) => {
      const response = await get(path);
      expect(response.status).toBe(301);
      expect(target(response)).toBe(ORIGIN + path.slice(0, -1));
    },
  );

  it("answers an unknown address with the 404 page", async () => {
    const response = await get("/nulle-part");
    expect(response.status).toBe(404);
    const html = await response.text();
    for (const lang of LANGS) expect(html).toContain(siteCatalogs[lang].notFound.title);
    expect(html).toContain('<meta name="robots" content="noindex"/>');
  });

  it.runIf(PRODUCTION)("leads the apex to www", async () => {
    const apex = ORIGIN.replace("://www.", "://");
    const response = await get("/", apex);
    expect(response.status).toBe(301);
    expect(target(response)).toBe(`${ORIGIN}/`);
  });

  it("serves pages that carry their own content security policy", async () => {
    for (const lang of LANGS)
      expect(await (await get(`/${lang}`)).text()).toContain(
        '<meta http-equiv="Content-Security-Policy"',
      );
  });

  it.each([["/fr"], ["/en/map"], ["/nulle-part"], ["/fr.data"], ["/favicon.svg"], ["bundle"]])(
    "sends every security header with %s",
    async (path) => {
      const headers = (await get(path === "bundle" ? bundle : path)).headers;
      for (const [name, value] of Object.entries(config.globalHeaders))
        expect(headers.get(name), name).toBe(value);
      // The host's own: HSTS on its subdomains too, and no sniffing of a file's type.
      expect(headers.get("strict-transport-security")).toMatch(/max-age=\d+;\s*includeSubDomains/);
      expect(headers.get("x-content-type-options")).toBe("nosniff");
    },
  );

  it("lets the bundles be cached for good, never the pages nor their data", async () => {
    expect(IMMUTABLE).toBe("public, max-age=31536000, immutable");
    expect((await get(bundle)).headers.get("cache-control")).toBe(IMMUTABLE);
    for (const path of ["/fr", "/fr.data", "/site.webmanifest"])
      expect((await get(path)).headers.get("cache-control") ?? "", path).not.toMatch(/immutable/);
  });
});
