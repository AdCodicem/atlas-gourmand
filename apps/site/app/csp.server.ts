import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

/*
 * Each page's content security policy, written into the prerendered HTML at build time (ADR 0010).
 * A page's inline scripts — the display's (`DISPLAY_SCRIPT`), React Router's context, its data
 * stream and its module bootstrap, the scroll restoration, React's streaming runtime — differ from
 * page to page and change with every build: no header written once could list them, and
 * `'unsafe-inline'` would run any script injected into a page. So, once the pages are rendered,
 * `writePolicies` reads every HTML file of the build, hashes each of its inline scripts and writes
 * a `<meta http-equiv="Content-Security-Policy">` that lists them, before the page's first script.
 * What a `<meta>` can't carry (`frame-ancestors`) is the host's header (`staticwebapp.config.json`).
 * Run in Node by `react-router.config.ts`, never in the browser.
 */

/** The policy, directive by directive; `script-src` gets each page's hashes on top. */
export const DIRECTIVES: readonly (readonly [string, string])[] = [
  // Whatever no directive below names: the site's own origin, nothing else.
  ["default-src", "'self'"],
  // The bundles, and the page's own inline scripts by their hashes: never 'unsafe-inline' nor
  // 'unsafe-eval'.
  ["script-src", "'self'"],
  // The stylesheets the build emits; the pages carry no <style> element.
  ["style-src", "'self'"],
  // The style attributes the components write (a tilt, a size, a color): a style attribute runs
  // nothing.
  ["style-src-attr", "'unsafe-inline'"],
  // The icons and pictures, and the masks the CSS draws as data: URIs.
  ["img-src", "'self' data:"],
  // The self-hosted faces (Fontsource), never inlined into the CSS (`vite.config.ts`).
  ["font-src", "'self'"],
  // A client navigation's `.data`, the maps' shared files; and the API's origin when the build has
  // one (`VITE_API_ORIGIN`, ADR 0019): `policyOf`'s `api`.
  ["connect-src", "'self'"],
  // No plugin content.
  ["object-src", "'none'"],
  // No <base> may move the page's relative addresses.
  ["base-uri", "'none'"],
  // A form posts to the site only.
  ["form-action", "'self'"],
];

/** The CSP source of a script's text: its SHA-256, as the browser hashes it (UTF-8). */
export const hashOf = (text: string) =>
  `'sha256-${createHash("sha256").update(text, "utf8").digest("base64")}'`;

/**
 * The API's origin as the build read it (`VITE_API_ORIGIN`): none when empty — a preview —, an
 * origin alone otherwise (scheme, host and port, no path), or the build fails.
 */
export function apiOriginOf(value: string | undefined): string | undefined {
  const text = value?.trim().replace(/\/+$/, "");
  if (!text) return undefined;
  const url = new URL(text);
  if (url.origin !== text)
    throw new Error(`VITE_API_ORIGIN must be an origin alone, not « ${text} ».`);
  return url.origin;
}

/**
 * A page's policy, its inline scripts' hashes listed once each, in their order; `api`, the API's
 * origin, joins `connect-src`.
 */
export const policyOf = (hashes: readonly string[], api?: string) =>
  DIRECTIVES.map(([name, value]) =>
    name === "script-src"
      ? [name, value, ...new Set(hashes)].join(" ")
      : name === "connect-src" && api
        ? `${name} ${value} ${api}`
        : `${name} ${value}`,
  ).join("; ");

const SCRIPT = /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;
// An attribute's name starts after a blank: `data-type` and `data-src` are other attributes.
const TYPE = /(?:^|\s)type\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/i;
/** A type the browser runs, as script-src checks it: the rest (`application/ld+json`) is data. */
const RUN =
  /^(?:module|importmap|speculationrules|(?:text|application)\/(?:x-)?(?:java|ecma|j|live)script(?:1\.[0-5])?)$/i;

/**
 * The text of each inline script the browser would run, in document order: no `src`, and a type
 * that runs (none, a JavaScript type, `module`…). React escapes `</script` inside a script's text,
 * so the first closing tag ends it.
 */
export function inlineScripts(html: string): string[] {
  return [...html.matchAll(SCRIPT)]
    .filter(([, attrs]) => {
      if (/(?:^|\s)src\s*=/i.test(attrs)) return false;
      const type = TYPE.exec(attrs);
      const value = (type?.[1] ?? type?.[2] ?? type?.[3] ?? "").trim();
      return value === "" || RUN.test(value);
    })
    .map(([, , text]) => text);
}

/** The charset declaration React writes first in every page's `<head>`. */
const CHARSET = '<meta charSet="utf-8"/>';

/**
 * The page with its policy: a `<meta>` right after its charset, so before the display's script —
 * the first of the page — and within the bytes a browser reads for the charset.
 */
export function withPolicy(html: string, api?: string): string {
  if (/http-equiv="Content-Security-Policy"/i.test(html))
    throw new Error("The page already carries a content security policy.");
  const at = html.indexOf(CHARSET);
  const firstScript = html.search(/<script\b/i);
  if (at < 0 || (firstScript >= 0 && firstScript < at))
    throw new Error(`No ${CHARSET} before the page's first script: nowhere to write its policy.`);
  const policy = policyOf(inlineScripts(html).map(hashOf), api);
  const meta = `<meta http-equiv="Content-Security-Policy" content="${policy}"/>`;
  const end = at + CHARSET.length;
  return html.slice(0, end) + meta + html.slice(end);
}

/** Writes its policy into every HTML file under `dir` (the built site); returns how many. */
export async function writePolicies(dir: string, api?: string): Promise<number> {
  const pages = (await readdir(dir, { recursive: true })).filter((f) => f.endsWith(".html"));
  if (pages.length === 0) throw new Error(`No page under ${dir} to write a policy into.`);
  await Promise.all(
    pages.map(async (page) => {
      const path = join(dir, page);
      await writeFile(path, withPolicy(await readFile(path, "utf8"), api));
    }),
  );
  return pages.length;
}
