// @vitest-environment jsdom
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { siteCatalogs } from "@atlas-gourmand/site/catalogs";
import { DEFAULT_LANG, hrefOf, LANGS, type Lang } from "@atlas-gourmand/site/paths";
import { uiResources } from "@atlas-gourmand/ui/catalogs";
import { INDEXABLE, SITE_URL } from "../app/head";
import { NOT_FOUND_PATH, PAGES } from "../app/paths";
import { legalCatalogs } from "../app/words.server";

/*
 * The built site, as a crawler and the host read it: `pnpm build` first (CI runs this after its
 * Build step). Every prerendered page has its language, its title, its canonical link, its
 * alternates, its robots directive and, where expected, its JSON-LD; no internal link ends with a
 * slash; the host's rules are the site's; no catalog reached the browser's bundle.
 */

// A path, not a URL: jsdom brings its own URL class, which Node's fs doesn't take for one.
const BUILD = join(import.meta.dirname, "../build/client");
const read = (path: string) => readFileSync(join(BUILD, path), "utf8");
const parse = (html: string) => new DOMParser().parseFromString(html, "text/html");
const htmlAt = (path: string) => parse(read(`${path.replace(/^\//, "")}/index.html`));

/** The pages a milestone hasn't brought yet: never indexed. */
const WAITING = new Set(["map", "explore", "encyclopedia", "convert"]);

if (!existsSync(BUILD)) throw new Error("No build: run `pnpm build` before this test.");

describe.each(PAGES.flatMap(({ route }) => LANGS.map((lang) => ({ route, lang }))))(
  "$route.screen in $lang",
  ({ route, lang }) => {
    const path = hrefOf(route, lang);
    const doc = htmlAt(path);
    const links = (rel: string) => [...doc.querySelectorAll<HTMLLinkElement>(`link[rel="${rel}"]`)];

    it("says its language and its title", () => {
      expect(doc.documentElement.lang).toBe(lang);
      expect(doc.title).toMatch(/^.+ · Atlas Gourmand$/);
    });

    it("has exactly one canonical link, its own absolute address", () => {
      expect(links("canonical").map((l) => l.getAttribute("href"))).toEqual([`${SITE_URL}${path}`]);
    });

    it("lists its alternates: each language, and French as the x-default", () => {
      const alternates = links("alternate").map((l) => [
        l.getAttribute("hreflang"),
        l.getAttribute("href"),
      ]);
      expect(alternates).toEqual([
        ...LANGS.map((l) => [l, `${SITE_URL}${hrefOf(route, l)}`]),
        ["x-default", `${SITE_URL}${hrefOf(route, DEFAULT_LANG)}`],
      ]);
    });

    it("asks not to be indexed until the site is, and a waiting page never", () => {
      const robots = [...doc.querySelectorAll('meta[name="robots"]')].map((m) =>
        m.getAttribute("content"),
      );
      expect(robots).toEqual([
        INDEXABLE && !WAITING.has(route.screen) ? "index, follow" : "noindex",
      ]);
    });

    it("carries its structured data where it has some", () => {
      const data = [...doc.querySelectorAll('script[type="application/ld+json"]')].map(
        (s) => JSON.parse(s.textContent ?? "") as Record<string, unknown>,
      );
      if (route.screen === "home")
        expect(data).toEqual([
          expect.objectContaining({
            "@type": "WebSite",
            url: `${SITE_URL}${path}`,
            inLanguage: lang,
          }),
        ]);
      else expect(data).toEqual([]);
    });

    it("writes its display before anything is painted", () => {
      const first = doc.head.querySelector("script:not([src]):not([type])");
      expect(first?.textContent).toContain("atlas-gourmand:display");
      expect(first?.compareDocumentPosition(doc.querySelector('link[rel="stylesheet"]')!)).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      );
    });

    it("links nowhere with a trailing slash but the root", () => {
      const hrefs = [...doc.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")!);
      expect(hrefs.filter((h) => h.startsWith("/") && h !== "/" && h.endsWith("/"))).toEqual([]);
    });

    it("carries its own language's words in its data, for a client navigation into it", () => {
      // The data a client navigation reads, next to the page: `/en.data` for the English home.
      const data = read(`${path.replace(/^\//, "")}.data`);
      expect(data).toContain(`"lang","${lang}"`);
      expect(data).toContain(JSON.stringify(siteCatalogs[lang].menu.open));
      for (const other of LANGS.filter((l) => l !== lang))
        expect(data).not.toContain(JSON.stringify(siteCatalogs[other].menu.open));
    });

    it("links the legal notice from its footer", () => {
      expect(
        doc.querySelector(`footer a[href="${hrefOf({ screen: "legal" }, lang)}"]`),
      ).not.toBeNull();
    });
  },
);

describe("the 404 page", () => {
  const doc = htmlAt(NOT_FOUND_PATH);

  it("speaks both languages, each with its home's link, and is not indexed", () => {
    expect(doc.title).toBe(
      `${LANGS.map((l: Lang) => siteCatalogs[l].notFound.title).join(" · ")} · Atlas Gourmand`,
    );
    for (const lang of LANGS) {
      const section = doc.querySelector(`main section[lang="${lang}"]`);
      expect(
        section?.querySelector(`a[href="${hrefOf({ screen: "home" }, lang)}"]`),
      ).not.toBeNull();
    }
    expect(doc.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("noindex");
    expect(doc.querySelector('link[rel="canonical"]')).toBeNull();
  });

  it("ships no bundle: served at any address, it couldn't hydrate", () => {
    expect(
      doc.querySelectorAll("script[src], script[type='module'], link[rel='modulepreload']"),
    ).toHaveLength(0);
  });
});

describe("the host's rules", () => {
  const config = JSON.parse(read("staticwebapp.config.json")) as {
    trailingSlash: string;
    routes: { route: string; redirect: string; statusCode: number }[];
    responseOverrides: Record<string, { rewrite: string }>;
    mimeTypes: Record<string, string>;
  };

  it("answers / with a 301 to /fr, React Router's fallback too, and no address with a slash", () => {
    expect(config.trailingSlash).toBe("never");
    expect(config.routes).toEqual(
      expect.arrayContaining([
        { route: "/", redirect: `/${DEFAULT_LANG}`, statusCode: 301 },
        { route: "/index.html", redirect: `/${DEFAULT_LANG}`, statusCode: 301 },
      ]),
    );
  });

  it("answers an unknown address with the 404 page, and serves the pages' data as a script", () => {
    expect(config.responseOverrides["404"].rewrite).toBe(`${NOT_FOUND_PATH}/index.html`);
    expect(existsSync(join(BUILD, NOT_FOUND_PATH, "index.html"))).toBe(true);
    expect(config.mimeTypes[".data"]).toBe("text/x-script");
  });
});

describe("the browser's bundle", () => {
  /** Every sentence of the catalogs long enough to be unmistakable. */
  const sentences = (catalog: object): string[] =>
    Object.values(catalog).flatMap((v) =>
      typeof v === "string"
        ? v.length >= 24
          ? [v]
          : []
        : typeof v === "object"
          ? sentences(v)
          : [],
    );

  it("carries no catalog: a page brings its words in its HTML", () => {
    const scripts = readdirSync(join(BUILD, "assets"))
      .filter((f) => f.endsWith(".js"))
      .map((f) => read(`assets/${f}`))
      .join("\n");
    const all = LANGS.flatMap((l) => [
      ...sentences(siteCatalogs[l]),
      ...sentences(uiResources[l]),
      ...sentences(legalCatalogs[l]),
    ]);
    expect(all.length).toBeGreaterThan(100);
    const leaked = all.filter(
      (s) => scripts.includes(s) || scripts.includes(JSON.stringify(s).slice(1, -1)),
    );
    expect(leaked).toEqual([]);
  });
});
