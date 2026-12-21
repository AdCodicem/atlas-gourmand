import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { apiOriginOf, hashOf, inlineScripts, policyOf, withPolicy } from "./csp.server";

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
    expect(policyOf([], "https://api.atlas-gourmand.fr")).toContain(
      "connect-src 'self' https://api.atlas-gourmand.fr;",
    );
    expect(apiOriginOf("")).toBeUndefined();
    expect(apiOriginOf(" https://api.atlas-gourmand.fr/ ")).toBe("https://api.atlas-gourmand.fr");
    expect(apiOriginOf("http://localhost:5180")).toBe("http://localhost:5180");
    expect(() => apiOriginOf("https://api.atlas-gourmand.fr/v1")).toThrow(/origin alone/);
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

  it("refuses a page it can't write it into, or one that has one", () => {
    expect(() => withPolicy("<html><head><script>a()</script></head></html>")).toThrow(/charSet/);
    expect(() => withPolicy(withPolicy(PAGE))).toThrow(/already/);
  });
});
