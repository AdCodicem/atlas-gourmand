import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  addressOf,
  asksToBeIndexed,
  readHead,
  robotsTxt,
  sitemapEntries,
  sitemapXml,
  writeSitemap,
} from "./sitemap.server";

const ORIGIN = "https://www.atlas-gourmand.fr";

/** A built page's HTML, as React writes its head: robots, canonical and alternates. */
function page(
  robots: string | undefined,
  { fr, en, canonical = fr }: { fr: string; en: string; canonical?: string },
) {
  return [
    '<!DOCTYPE html><html lang="fr"><head><meta charSet="utf-8"/>',
    '<script>window.x = "<link rel=\\"canonical\\" href=\\"/elsewhere\\"/>";</script>',
    `<link rel="canonical" href="${ORIGIN}${canonical}"/>`,
    `<link rel="alternate" hrefLang="fr" href="${ORIGIN}${fr}"/>`,
    `<link rel="alternate" hrefLang="en" href="${ORIGIN}${en}"/>`,
    `<link rel="alternate" hrefLang="x-default" href="${ORIGIN}${fr}"/>`,
    robots === undefined ? "" : `<meta name="robots" content="${robots}"/>`,
    '<link rel="stylesheet" href="/assets/root-a1b2c3d4.css"/>',
    "</head><body><main><h1>Page</h1></main></body></html>",
  ].join("");
}

/** The French and English pages of one screen, a waiting page and the 404 page. */
const BUILD: Record<string, (indexable: boolean) => string> = {
  "fr/index.html": (on) => page(on ? "index, follow" : "noindex", { fr: "/fr", en: "/en" }),
  "en/index.html": (on) =>
    page(on ? "index, follow" : "noindex", { fr: "/fr", en: "/en", canonical: "/en" }),
  "fr/carte/index.html": () => page("noindex", { fr: "/fr/carte", en: "/en/map" }),
  "404/index.html": () =>
    '<!DOCTYPE html><html><head><meta charSet="utf-8"/><meta name="robots" content="noindex"/></head></html>',
  // React Router's fallback: no robots directive, never served.
  "index.html": () => '<!DOCTYPE html><html><head><meta charSet="utf-8"/></head></html>',
};

describe("what a built page says of itself", () => {
  it("reads its robots directive, its canonical link and its alternates, never a script's", () => {
    expect(readHead(page("index, follow", { fr: "/fr/carte", en: "/en/map" }))).toEqual({
      robots: "index, follow",
      canonical: [`${ORIGIN}/fr/carte`],
      alternates: [
        { hreflang: "fr", href: `${ORIGIN}/fr/carte` },
        { hreflang: "en", href: `${ORIGIN}/en/map` },
        { hreflang: "x-default", href: `${ORIGIN}/fr/carte` },
      ],
    });
  });

  it("decodes an attribute as the browser does", () => {
    const html = `<head><link rel="alternate" hreflang='en' href="${ORIGIN}/a?b=1&amp;c=2"/></head>`;
    expect(readHead(html).alternates).toEqual([{ hreflang: "en", href: `${ORIGIN}/a?b=1&c=2` }]);
  });

  it("asks to be indexed when it says index, and neither noindex nor none", () => {
    expect(asksToBeIndexed("index, follow")).toBe(true);
    expect(asksToBeIndexed("INDEX,nofollow")).toBe(true);
    expect(asksToBeIndexed("noindex")).toBe(false);
    expect(asksToBeIndexed("index, noindex")).toBe(false);
    expect(asksToBeIndexed("none")).toBe(false);
    expect(asksToBeIndexed(undefined)).toBe(false);
  });

  it("refuses a page with two robots directives", () => {
    expect(() =>
      readHead(
        '<head><meta name="robots" content="index"/><meta name="robots" content="noindex"/></head>',
      ),
    ).toThrow(/2 robots directives/);
  });

  it("is served at its folder's address, with no trailing slash", () => {
    expect(addressOf("fr/carte/index.html")).toBe("/fr/carte");
    expect(addressOf("en/index.html")).toBe("/en");
    expect(addressOf("index.html")).toBe("/");
  });
});

describe("the sitemap", () => {
  const pages = (on: boolean) =>
    Object.entries(BUILD).map(([file, html]) => ({ address: addressOf(file), html: html(on) }));

  it("lists the pages that ask to be indexed, in byte order, each with its alternates", () => {
    expect(sitemapEntries(pages(true).reverse(), ORIGIN)).toEqual(
      ["/en", "/fr"].map((loc) => ({
        loc: `${ORIGIN}${loc}`,
        alternates: [
          { hreflang: "fr", href: `${ORIGIN}/fr` },
          { hreflang: "en", href: `${ORIGIN}/en` },
          { hreflang: "x-default", href: `${ORIGIN}/fr` },
        ],
      })),
    );
    expect(sitemapEntries(pages(false), ORIGIN)).toEqual([]);
  });

  it("refuses a page whose canonical address isn't its own", () => {
    const html = page("index, follow", { fr: "/fr", en: "/en", canonical: "/fr" });
    expect(() => sitemapEntries([{ address: "/en", html }], ORIGIN)).toThrow(/canonical/);
    const relative = html.replace(`href="${ORIGIN}/fr"`, 'href="/fr"');
    expect(() => sitemapEntries([{ address: "/fr", html: relative }], ORIGIN)).toThrow(/absolute/);
  });

  it("refuses a page that doesn't list itself among its alternates, or lists another site", () => {
    const html = page("index, follow", { fr: "/fr", en: "/en" });
    expect(() =>
      sitemapEntries([{ address: "/fr", html: html.replaceAll('hrefLang="fr"', "") }], ORIGIN),
    ).toThrow(/alternates don't list its language/);
    expect(() =>
      sitemapEntries(
        [{ address: "/fr", html: html.replace(`${ORIGIN}/en`, "https://example.com/en") }],
        ORIGIN,
      ),
    ).toThrow(/off https:\/\/www.atlas-gourmand.fr/);
  });

  it("is written in the protocol's namespace, its alternates in XHTML's, escaped", () => {
    expect(
      sitemapXml([
        {
          loc: `${ORIGIN}/fr?a=1&b=2`,
          alternates: [{ hreflang: "x-default", href: `${ORIGIN}/fr?a=1&b=2` }],
        },
      ]),
    ).toBe(
      [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
        "  <url>",
        `    <loc>${ORIGIN}/fr?a=1&amp;b=2</loc>`,
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${ORIGIN}/fr?a=1&amp;b=2"/>`,
        "  </url>",
        "</urlset>",
        "",
      ].join("\n"),
    );
  });
});

describe("robots.txt", () => {
  it("disallows nothing and names the sitemap at the origin", () => {
    expect(robotsTxt(ORIGIN)).toBe(`User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`);
  });
});

describe("writing them into the build", () => {
  let dir: string;
  const sitemap = () => join(dir, "sitemap.xml");
  const robots = () => join(dir, "robots.txt");

  /** The build of `BUILD`, its pages saying `index` or not. */
  async function build(indexable: boolean) {
    for (const [file, html] of Object.entries(BUILD)) {
      await mkdir(dirname(join(dir, file)), { recursive: true });
      await writeFile(join(dir, file), html(indexable));
    }
  }

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), "atlas-gourmand-sitemap-"));
  });
  afterEach(() => rm(dir, { recursive: true, force: true }));

  it("writes both once indexable, the sitemap listing the pages that ask to be", async () => {
    await build(true);
    expect(await writeSitemap(dir, { indexable: true, origin: ORIGIN })).toBe(2);
    const xml = await readFile(sitemap(), "utf8");
    expect([...xml.matchAll(/<loc>([^<]*)<\/loc>/g)].map(([, loc]) => loc)).toEqual([
      `${ORIGIN}/en`,
      `${ORIGIN}/fr`,
    ]);
    expect(xml.match(/<xhtml:link /g)).toHaveLength(6);
    expect(await readFile(robots(), "utf8")).toBe(robotsTxt(ORIGIN));
  });

  it("writes neither while the site isn't indexable", async () => {
    await build(false);
    expect(await writeSitemap(dir, { indexable: false, origin: ORIGIN })).toBe(0);
    expect(existsSync(sitemap())).toBe(false);
    expect(existsSync(robots())).toBe(false);
  });

  it("fails when the switch and the pages disagree", async () => {
    await build(true);
    await expect(writeSitemap(dir, { indexable: false, origin: ORIGIN })).rejects.toThrow(
      /isn't indexable, yet .* ask to be indexed/,
    );
    await build(false);
    await expect(writeSitemap(dir, { indexable: true, origin: ORIGIN })).rejects.toThrow(
      /no page asks to be indexed/,
    );
    expect(existsSync(sitemap())).toBe(false);
  });

  it.each([true, false])(
    "refuses a build that already holds robots.txt (indexable: %s)",
    async (indexable) => {
      await build(indexable);
      await writeFile(robots(), "User-agent: *\nDisallow: /\n");
      await expect(writeSitemap(dir, { indexable, origin: ORIGIN })).rejects.toThrow(
        /already holds robots\.txt/,
      );
      expect(existsSync(sitemap())).toBe(false);
    },
  );
});
