import { readFileSync } from "node:fs";
import { join } from "node:path";
import { loadEnv } from "vite";
import { beforeAll, describe, expect, it } from "vitest";
import { siteCatalogs } from "@atlas-gourmand/site/catalogs";
import { DEFAULT_LANG, hrefOf, LANGS } from "@atlas-gourmand/site/paths";
import { SITE_URL } from "../app/head";

/*
 * `pnpm test:host` — the deployed site as the host answers it, in plain HTTP: the origin named by
 * `HOST_ORIGIN` (a preview's address), production's (`SITE_URL`) when none is. `site.yml` runs it
 * after each deployment, a preview's or production's, with `HOST_BUILD` naming the files it
 * deployed: the test first waits until the host serves them, past the edge's short cache. By
 * hand, it checks production as it stands. The host's
 * rules (`staticwebapp.config.json`, as this commit writes them) answer: `/` leads to the French
 * home, an address with a trailing slash to the one without, an unknown address gets the 404
 * page; in production, the apex leads to `www`. Every answer carries the security headers, the
 * host's own (HSTS, `nosniff`) included; the bundles are cached for good, the pages are not. A
 * preview is never indexed, whatever its commit's switch says (`site.yml`): its pages say
 * `noindex` and it has no sitemap; production serves its sitemap and `robots.txt` exactly when
 * its pages ask to be indexed (#75).
 *
 * The API (ADR 0020) at `HOST_API_ORIGIN`, or, for production, the origin its build reads
 * (`VITE_API_ORIGIN`, `apps/site/.env.production`, an environment variable outranking it, as for
 * the build): it wakes in the time a reader's call waits for it, its database included, `/health`
 * answers, CORS lets the site's origin alone in with credentials, a call
 * without a session answers 401, a state-changing call without `X-CSRF` is refused, as is a
 * form that sends an email without its proof (ADR 0022), every answer
 * carries the API's security headers, and the site's pages may reach it (`connect-src`). Skipped
 * where no API is named: a preview has none (ADR 0019).
 */

const ORIGIN = (process.env.HOST_ORIGIN || SITE_URL).replace(/\/$/, "");
const PRODUCTION = ORIGIN === SITE_URL;
const API = (
  process.env.HOST_API_ORIGIN ||
  (PRODUCTION
    ? loadEnv("production", join(import.meta.dirname, ".."), "VITE_").VITE_API_ORIGIN
    : "") ||
  ""
).replace(/\/$/, "");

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

/** Until the host serves the French home as `HOST_BUILD` holds it: three minutes at most. */
async function deployed(build: string) {
  const expected = readFileSync(join(build, DEFAULT_LANG, "index.html"), "utf8");
  for (let tries = 0; tries < 36; tries++) {
    if ((await (await get(`/${DEFAULT_LANG}`)).text()) === expected) return;
    await new Promise((done) => setTimeout(done, 5_000));
  }
  throw new Error(`${ORIGIN}/${DEFAULT_LANG} still isn't the page ${build} holds.`);
}

beforeAll(async () => {
  if (process.env.HOST_BUILD) await deployed(process.env.HOST_BUILD);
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

  it.each(LANGS)("leads the encyclopedia to its ingredients' tab, in %s", async (lang) => {
    const response = await get(hrefOf({ screen: "encyclopedia" }, lang));
    expect(response.status).toBe(301);
    expect(target(response)).toBe(
      ORIGIN + hrefOf({ screen: "encyclopedia", view: { tab: "ingredients" } }, lang),
    );
  });

  it("answers an unknown address with the 404 page", async () => {
    const response = await get("/nulle-part");
    expect(response.status).toBe(404);
    const html = await response.text();
    for (const lang of LANGS) expect(html).toContain(siteCatalogs[lang].notFound.title);
    expect(html).toContain('<meta name="robots" content="noindex"/>');
  });

  it("answers the search's page whatever its query", async () => {
    for (const query of ["", "?with=egg&place=k%3AFR&q=fromage", "?unknown=1"]) {
      const response = await get(`/fr/recherche${query}`);
      expect(response.status, query).toBe(200);
      expect(await response.text()).toContain(siteCatalogs.fr.titles.search);
    }
  });

  it("answers the conversions page, its tables in its HTML (M07)", async () => {
    for (const path of ["/fr/conversions", "/en/conversions"]) {
      const response = await get(path);
      expect(response.status, path).toBe(200);
      const html = await response.text();
      expect(html, path).toContain(
        siteCatalogs[path.startsWith("/fr") ? "fr" : "en"].titles.convert,
      );
      expect(html.match(/<table/g)?.length, path).toBe(6);
    }
  });

  it("answers the map's page whatever its view (#187)", async () => {
    for (const query of ["", "?view=s%3AFR-59", "?view=k%3ALA", "?view=unknown"]) {
      const response = await get(`/fr/carte${query}`);
      expect(response.status, query).toBe(200);
      expect(await response.text()).toContain(siteCatalogs.fr.titles.map);
    }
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

  it("serves a sitemap and robots.txt exactly when its pages ask to be indexed, never a preview's", async () => {
    const home = await (await get(`/${DEFAULT_LANG}`)).text();
    const robots = /<meta name="robots" content="([^"]*)"\/>/.exec(home)?.[1];
    expect(robots).toMatch(/^(noindex|index, follow)$/);
    const indexed = robots === "index, follow";
    if (!PRODUCTION) expect(indexed, "a preview's robots directive").toBe(false);
    const sitemap = await get("/sitemap.xml");
    const txt = await get("/robots.txt");
    if (indexed) {
      expect(sitemap.status).toBe(200);
      expect(sitemap.headers.get("content-type")).toMatch(/^(application|text)\/xml\b/);
      expect(await sitemap.text()).toContain(`<loc>${ORIGIN}/${DEFAULT_LANG}</loc>`);
      expect(txt.status).toBe(200);
      expect(txt.headers.get("content-type")).toMatch(/^text\/plain\b/);
      const lines = (await txt.text()).split(/\r?\n/);
      expect(lines).toContain(`Sitemap: ${ORIGIN}/sitemap.xml`);
      expect(lines.filter((line) => /^Disallow:\s*\S/i.test(line))).toEqual([]);
    } else
      for (const response of [sitemap, txt]) {
        expect(response.status, response.url).toBe(404);
        expect(await response.text()).toContain(siteCatalogs[DEFAULT_LANG].notFound.title);
      }
  });

  it("serves the web app manifest as one", async () => {
    // Left to the host, `.webmanifest` was `application/octet-stream`.
    expect((await get("/site.webmanifest")).headers.get("content-type")).toMatch(
      /^application\/manifest\+json\b/,
    );
  });

  it("lets the bundles be cached for good, never the pages, their data nor the icons", async () => {
    expect(IMMUTABLE).toBe("public, max-age=31536000, immutable");
    expect((await get(bundle)).headers.get("cache-control")).toBe(IMMUTABLE);
    for (const path of ["/fr", "/fr.data", "/favicon.svg", "/site.webmanifest"])
      expect((await get(path)).headers.get("cache-control") ?? "", path).not.toMatch(/immutable/);
  });

  it("answers a place holding a published recipe, and any other place with the 404 page", async () => {
    for (const path of ["/fr/explorer/france", "/en/explore/france/hauts-de-france/nord"])
      expect((await get(path)).status, path).toBe(200);
    // A department no published recipe comes from has no page.
    const response = await get("/fr/explorer/france/bretagne/finistere");
    expect(response.status).toBe(404);
    expect(await response.text()).toContain(siteCatalogs.fr.notFound.title);
  });

  it("serves the maps' shared files under /assets/, immutable, by the address the script names", async () => {
    const html = await (await get(`/${DEFAULT_LANG}`)).text();
    const scripts = [...new Set(html.match(/\/assets\/[\w.-]+\.js/g) ?? [])];
    const named = new Set<string>();
    for (const script of scripts)
      for (const file of (await (await get(script)).text()).match(
        /\/assets\/(?:world-map|subdivisions)-[\w-]+\.json/g,
      ) ?? [])
        named.add(file);
    // The file's name before its hash (which may hold a hyphen too).
    expect(
      [...named].map((f) => /^\/assets\/(world-map|subdivisions)-/.exec(f)?.[1]).sort(),
    ).toEqual(["subdivisions", "world-map"]);
    for (const file of named) {
      const response = await get(file);
      expect(response.status, file).toBe(200);
      expect(response.headers.get("cache-control"), file).toBe(IMMUTABLE);
    }
  });
});

describe.runIf(API)(`the API at ${API}`, () => {
  /** A preflight for a journal's write, from `origin`. */
  const preflight = (origin: string) =>
    fetch(`${API}/journal/prefs`, {
      method: "OPTIONS",
      headers: {
        Origin: origin,
        "Access-Control-Request-Method": "PUT",
        "Access-Control-Request-Headers": "content-type,x-csrf,idempotency-key",
      },
    });

  /** As long as the site waits for it (`WAKE_MS`, app/api.ts): past it, a reader is refused. */
  const WAKE_MS = 120_000;

  // First, so that the others find it awake: woken as a sign-in page wakes it, then a sign-in no
  // account answers, which reads the database.
  it(
    "answers a sign-in before the site gives up, asleep or not",
    async () => {
      const signal = AbortSignal.timeout(WAKE_MS);
      const woken = await fetch(`${API}/wake`, {
        method: "POST",
        headers: { "X-CSRF": "1" },
        signal,
      });
      expect(woken.status).toBe(204);
      const response = await fetch(`${API}/auth/sign-in`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-CSRF": "1" },
        body: JSON.stringify({ email: "nobody@example.com", password: "no-account-has-this" }),
        signal,
      });
      expect(response.status).toBe(401);
      expect(((await response.json()) as { code?: string }).code).toBe("credentials");
    },
    WAKE_MS + 5_000,
  );

  it("answers /health, whose answer touches no database", async () => {
    const response = await fetch(`${API}/health`);
    expect(response.status).toBe(200);
  });

  it("lets the site's origin in with credentials", async () => {
    const response = await preflight(SITE_URL);
    expect(response.status).toBe(204);
    expect(response.headers.get("access-control-allow-origin")).toBe(SITE_URL);
    expect(response.headers.get("access-control-allow-credentials")).toBe("true");
    expect(response.headers.get("access-control-allow-headers")?.toLowerCase()).toContain("x-csrf");
  });

  it("lets no other origin in", async () => {
    const response = await preflight("https://example.com");
    expect(response.headers.get("access-control-allow-origin")).toBeNull();
  });

  it("answers a call without a session with 401, never a redirect", async () => {
    const response = await fetch(`${API}/journal`, { redirect: "manual" });
    expect(response.status).toBe(401);
    expect(response.headers.get("location")).toBeNull();
  });

  it("refuses a state-changing call without X-CSRF", async () => {
    const response = await fetch(`${API}/auth/sign-out`, { method: "POST", redirect: "manual" });
    expect(response.status).toBe(400);
  });

  it("refuses a form that sends an email without a proof that a person sends it (ADR 0022)", async () => {
    const response = await fetch(`${API}/auth/forgot`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-CSRF": "1" },
      body: JSON.stringify({ email: "nobody@example.com", language: "fr" }),
    });
    expect(response.status).toBe(400);
    expect(((await response.json()) as { code?: string }).code).toBe("robot");
  });

  it.each(["/health", "/journal"])("sends the API's security headers with %s", async (path) => {
    const headers = (await fetch(API + path, { redirect: "manual" })).headers;
    expect(headers.get("strict-transport-security")).toMatch(/max-age=\d+/);
    expect(headers.get("x-content-type-options")).toBe("nosniff");
    expect(headers.get("content-security-policy")).toBe(
      "default-src 'none'; frame-ancestors 'none'",
    );
    expect(headers.get("referrer-policy")).toBe("no-referrer");
    expect(headers.get("server")).toBeNull();
  });

  it("is named by the site's pages, which may reach it", async () => {
    for (const lang of LANGS) {
      const html = await (await get(`/${lang}`)).text();
      const policy = /<meta http-equiv="Content-Security-Policy" content="([^"]*)"/.exec(html)?.[1];
      expect(policy?.split("; ").find((d) => d.startsWith("connect-src "))).toContain(API);
    }
  });
});
