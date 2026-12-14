import { access, readdir, readFile, writeFile } from "node:fs/promises";
import { join, sep } from "node:path";

/*
 * The sitemap and `robots.txt`, written into the built site once it asks to be indexed
 * (`VITE_INDEXABLE`, `head.ts`, #75). Read from the prerendered HTML, the one place a page says
 * whether it wants to be indexed: `writeSitemap` lists every page whose robots directive says
 * `index`, at its own address, with its versions in every language as its `<head>` lists them
 * (`xhtml:link`, its own included, as Google asks). While the site isn't indexable it writes
 * neither file, and it refuses a build that holds one (from `public/`): nothing may hide a page
 * from a crawler, which must read its `noindex` — so `robots.txt` never disallows anything either.
 * Run in Node by `react-router.config.ts`, after the content security policies; never in the
 * browser.
 */

/** The files, at the site's root. */
export const SITEMAP = "sitemap.xml";
export const ROBOTS = "robots.txt";

/** What the sitemap protocol allows in one file; past it, the site needs a sitemap index. */
const MAX_URLS = 50_000;

/** One version of a page, as its `<link rel="alternate" hreflang>` names it. */
export interface Alternate {
  hreflang: string;
  href: string;
}

/** What a page says of itself in its `<head>`. */
export interface PageHead {
  /** Its robots directive, when it has one */
  robots?: string;
  /** Its canonical links' addresses: one, on a page the site writes */
  canonical: string[];
  /** Its versions in every language, in its own order */
  alternates: Alternate[];
}

/** A page of the sitemap: its address and its versions, each absolute. */
export interface SitemapEntry {
  loc: string;
  alternates: Alternate[];
}

/** A built page: the address the host serves it at, and its HTML. */
export interface BuiltPage {
  address: string;
  html: string;
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

/** An attribute's value as the browser reads it: its character references decoded. */
const decode = (text: string) =>
  text.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (_, ref: string) =>
    ref[0] === "#"
      ? String.fromCodePoint(
          ref[1].toLowerCase() === "x" ? parseInt(ref.slice(2), 16) : parseInt(ref.slice(1), 10),
        )
      : ENTITIES[ref.toLowerCase()],
  );

const XML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};

/** Text written into XML, as content or as a quoted attribute. */
export const escapeXml = (text: string) => text.replace(/[&<>"']/g, (c) => XML_ESCAPES[c]);

const TAG = /<(meta|link)\b([^>]*)>/gi;
const ATTRIBUTE = /([^\s"'=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

/** A tag's attributes, by lowercase name (React writes `hrefLang`), their values decoded. */
function attributesOf(text: string): Record<string, string> {
  return Object.fromEntries(
    [...text.matchAll(ATTRIBUTE)].map(([, name, ...values]) => [
      name.toLowerCase(),
      decode(values.find((v) => v !== undefined) ?? ""),
    ]),
  );
}

/**
 * What a page's `<head>` says of itself: its robots directive, its canonical links and its
 * alternates. Its scripts are set aside first, so that no `<link` in a script's text counts.
 */
export function readHead(html: string): PageHead {
  const head = (/<head\b[^>]*>([\s\S]*?)<\/head\s*>/i.exec(html)?.[1] ?? "").replace(
    /<script\b[\s\S]*?<\/script\s*>/gi,
    "",
  );
  const robots: string[] = [];
  const canonical: string[] = [];
  const alternates: Alternate[] = [];
  for (const [, tag, text] of head.matchAll(TAG)) {
    const attrs = attributesOf(text);
    const rel = (attrs.rel ?? "").toLowerCase().split(/\s+/);
    if (tag.toLowerCase() === "meta") {
      if (attrs.name?.toLowerCase() === "robots") robots.push(attrs.content ?? "");
    } else if (rel.includes("canonical")) canonical.push(attrs.href ?? "");
    else if (rel.includes("alternate") && attrs.hreflang !== undefined)
      alternates.push({ hreflang: attrs.hreflang, href: attrs.href ?? "" });
  }
  if (robots.length > 1) throw new Error(`A page says ${robots.length} robots directives.`);
  return { robots: robots[0], canonical, alternates };
}

/**
 * Whether a robots directive asks to be indexed: it says `index`, and neither `noindex` nor
 * `none`. A page that says nothing isn't listed: every page the site writes says something, and
 * React Router's fallback, which doesn't, is never served.
 */
export function asksToBeIndexed(robots: string | undefined): boolean {
  const directives = (robots ?? "").split(",").map((d) => d.trim().toLowerCase());
  return directives.includes("index") && !directives.some((d) => d === "noindex" || d === "none");
}

/** The address the host serves a built file at: `fr/carte/index.html` → `/fr/carte`. */
export function addressOf(file: string): string {
  const path = file.split(sep).join("/");
  return `/${path.replace(/(^|\/)index\.html$/, "")}`;
}

/** An absolute address, as a sitemap writes it (non-ASCII percent-encoded); refuses any other. */
function absolute(href: string, page: string): string {
  try {
    return new URL(href).href;
  } catch {
    throw new Error(`${page}: ${JSON.stringify(href)} isn't an absolute address.`);
  }
}

/**
 * The pages the sitemap lists, by address: those that ask to be indexed. Each must name itself
 * as its canonical address — the very address the host serves it at, on the site's origin —
 * and list itself among its alternates in its own language, all on that origin: a build that
 * says otherwise fails rather than tell a crawler two stories.
 */
export function sitemapEntries(pages: readonly BuiltPage[], origin: string): SitemapEntry[] {
  const site = new URL(origin).origin;
  const entries = pages.flatMap(({ address, html }): SitemapEntry[] => {
    const head = readHead(html);
    if (!asksToBeIndexed(head.robots)) return [];
    const loc = absolute(`${origin}${address}`, address);
    const canonical = head.canonical.map((href) => absolute(href, address));
    if (canonical.length !== 1 || canonical[0] !== loc)
      throw new Error(
        `${address} asks to be indexed, but its canonical link isn't its own address ${loc}: ${canonical.join(", ") || "none"}.`,
      );
    const alternates = head.alternates.map(({ hreflang, href }) => ({
      hreflang,
      href: absolute(href, address),
    }));
    if (!alternates.some((a) => a.href === loc && a.hreflang.toLowerCase() !== "x-default"))
      throw new Error(`${address} asks to be indexed, but its alternates don't list its language.`);
    const elsewhere = alternates.filter((a) => new URL(a.href).origin !== site);
    if (elsewhere.length > 0)
      throw new Error(
        `${address} lists alternates off ${site}: ${elsewhere.map((a) => a.href).join(", ")}.`,
      );
    return [{ loc, alternates }];
  });
  if (entries.length > MAX_URLS)
    throw new Error(`${entries.length} pages: past ${MAX_URLS}, the site needs a sitemap index.`);
  // Byte order, never a locale's: the same file from the same pages.
  return entries.sort((a, b) => (a.loc < b.loc ? -1 : a.loc > b.loc ? 1 : 0));
}

/** The sitemap of these pages: the protocol's namespace, and XHTML's for the alternates. */
export function sitemapXml(entries: readonly SitemapEntry[]): string {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries.flatMap(({ loc, alternates }) => [
      "  <url>",
      `    <loc>${escapeXml(loc)}</loc>`,
      ...alternates.map(
        ({ hreflang, href }) =>
          `    <xhtml:link rel="alternate" hreflang="${escapeXml(hreflang)}" href="${escapeXml(href)}"/>`,
      ),
      "  </url>",
    ]),
    "</urlset>",
    "",
  ].join("\n");
}

/** `robots.txt`: every crawler may read every page — a page kept out says `noindex` itself. */
export const robotsTxt = (origin: string) =>
  ["User-agent: *", "Allow: /", "", `Sitemap: ${origin}/${SITEMAP}`, ""].join("\n");

const exists = (path: string) =>
  access(path).then(
    () => true,
    () => false,
  );

/**
 * Writes `sitemap.xml` and `robots.txt` at the root of `dir` (the built site) when the build is
 * indexable, and returns how many pages the sitemap lists; writes nothing otherwise and returns 0.
 * Either way, the switch and the pages must agree: an indexable build where no page asks to be
 * indexed, or one that isn't where a page does, fails; so does a build that already holds either
 * file (from `public/`), which would say something the pages don't.
 */
export async function writeSitemap(
  dir: string,
  { indexable, origin }: { indexable: boolean; origin: string },
): Promise<number> {
  const files = (await readdir(dir, { recursive: true })).filter((f) => f.endsWith(".html"));
  if (files.length === 0) throw new Error(`No page under ${dir} to list.`);
  const pages = await Promise.all(
    files.map(async (file) => ({
      address: addressOf(file),
      html: await readFile(join(dir, file), "utf8"),
    })),
  );
  for (const file of [SITEMAP, ROBOTS])
    if (await exists(join(dir, file)))
      throw new Error(`The build already holds ${file}: only buildEnd writes it, from the pages.`);
  const entries = sitemapEntries(pages, origin);
  if (!indexable) {
    if (entries.length > 0)
      throw new Error(
        `The build isn't indexable, yet ${entries.map((e) => e.loc).join(", ")} ask to be indexed.`,
      );
    return 0;
  }
  if (entries.length === 0)
    throw new Error("The build is indexable, yet no page asks to be indexed: no sitemap to write.");
  await writeFile(join(dir, SITEMAP), sitemapXml(entries), { flag: "wx" });
  await writeFile(join(dir, ROBOTS), robotsTxt(origin), { flag: "wx" });
  return entries.length;
}
