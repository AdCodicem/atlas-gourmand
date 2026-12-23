import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadEnv } from "vite";
import { describe, expect, it } from "vitest";
import {
  apiOriginOf,
  hashOf,
  inlineScripts,
  policyOf,
  TURNSTILE_ORIGIN,
  withPolicy,
  writePolicies,
} from "./csp.server";

const sha = (text: string) =>
  `'sha256-${createHash("sha256").update(text, "utf8").digest("base64")}'`;

const PAGE = [
  '<!DOCTYPE html><html lang="fr"><head><meta charSet="utf-8"/>',
  "<script>first()</script>",
  '<script type="application/ld+json">{"@type":"WebSite"}</script>',
  '<script type="module" async="">import "/assets/a.js";</script>',
  '<script src="/assets/b.js"></script>',
  "<script type='text/javascript'>third(\"é\")</script>",
  "</head><body><script>first()</script></body></html>",
].join("");

describe("the content security policy of a page", () => {
  it("hashes the inline scripts the browser runs, never a data block nor a script's file", () => {
    expect(inlineScripts(PAGE)).toEqual([
      "first()",
      'import "/assets/a.js";',
      'third("é")',
      "first()",
    ]);
    expect(hashOf('third("é")')).toBe(sha('third("é")'));
  });

  it("reads `type` and `src` as attributes of their own, never inside `data-type` or `data-src`", () => {
    expect(inlineScripts('<script data-src="x">run()</script>')).toEqual(["run()"]);
    expect(inlineScripts('<script data-type="x" type="application/ld+json">{}</script>')).toEqual(
      [],
    );
    expect(inlineScripts('<script src="/a.js"></script>')).toEqual([]);
  });

  it("lists each hash once, and never lets an inline script run unhashed", () => {
    const policy = policyOf([hashOf("a"), hashOf("b"), hashOf("a")]);
    expect(policy).toContain(`script-src 'self' ${sha("a")} ${sha("b")};`);
    // A style attribute alone may be written inline: it runs nothing.
    expect(policy.match(/[\w-]+ 'unsafe-[\w-]+'/g)).toEqual(["style-src-attr 'unsafe-inline'"]);
  });

  it("lets the page call the API's origin when the build has one, and no other", () => {
    expect(policyOf([])).toContain("connect-src 'self';");
    expect(policyOf([], { api: "https://api.atlas-gourmand.fr" })).toContain(
      "connect-src 'self' https://api.atlas-gourmand.fr;",
    );
    expect(apiOriginOf("")).toBeUndefined();
    expect(apiOriginOf(" https://api.atlas-gourmand.fr/ ")).toBe("https://api.atlas-gourmand.fr");
    expect(apiOriginOf("http://localhost:5180")).toBe("http://localhost:5180");
    expect(() => apiOriginOf("https://api.atlas-gourmand.fr/v1")).toThrow(/origin alone/);
  });

  it("allows Cloudflare's script and its frame where the form is checked for robots, nowhere else", () => {
    const checked = policyOf([hashOf("a")], { checked: true });
    expect(checked).toContain(`script-src 'self' ${TURNSTILE_ORIGIN} ${sha("a")};`);
    expect(checked).toMatch(/; frame-src https:\/\/challenges\.cloudflare\.com$/);
    expect(policyOf([hashOf("a")])).not.toContain("cloudflare");
  });

  it("is written page by page: the checked addresses alone allow Cloudflare", async () => {
    const dir = await mkdtemp(join(tmpdir(), "csp-"));
    const page = async (path: string) => {
      await mkdir(join(dir, path), { recursive: true });
      await writeFile(join(dir, path, "index.html"), PAGE);
    };
    await Promise.all(["fr/inscription", "fr"].map(page));
    expect(await writePolicies(dir, { checked: new Set(["/fr/inscription"]) })).toBe(2);
    const read = (path: string) => readFile(join(dir, path, "index.html"), "utf8");
    expect(await read("fr/inscription")).toContain(TURNSTILE_ORIGIN);
    expect(await read("fr")).not.toContain(TURNSTILE_ORIGIN);
    await rm(dir, { recursive: true });
  });

  it("is written right after the charset, before the page's first script", () => {
    const page = withPolicy(PAGE);
    const meta = page.indexOf('<meta http-equiv="Content-Security-Policy"');
    expect(meta).toBe(page.indexOf("/>") + 2);
    // nosemgrep: javascript.lang.security.audit.unknown-value-with-script-tag.unknown-value-with-script-tag -- a test reading its own fixture, nothing rendered.
    expect(meta).toBeLessThan(page.indexOf("<script"));
    expect(page.replace(/<meta http-equiv="Content-Security-Policy" content="[^"]*"\/>/, "")).toBe(
      PAGE,
    );
  });

  it("has production's own widget at hand: the API refuses the forms without its proof", () => {
    const env = loadEnv("production", join(import.meta.dirname, ".."), "VITE_");
    // Cloudflare's keys for tests, which pass anyone, begin with 1x, 2x or 3x.
    expect(env.VITE_TURNSTILE_SITE_KEY).toMatch(/^0x[\w-]+$/);
  });

  it("refuses a page it can't write it into, or one that has one", () => {
    expect(() => withPolicy("<html><head><script>a()</script></head></html>")).toThrow(/charSet/);
    expect(() => withPolicy(withPolicy(PAGE))).toThrow(/already/);
  });
});
