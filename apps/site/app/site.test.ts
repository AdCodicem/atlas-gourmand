import { describe, expect, it } from "vitest";
import { alternates, SITE_URL } from "./site";

describe("site", () => {
  it("lists every language and the x-default, French", () => {
    expect(alternates((lang) => `/${lang}/`)).toEqual([
      { rel: "alternate", hrefLang: "fr", href: `${SITE_URL}/fr/` },
      { rel: "alternate", hrefLang: "en", href: `${SITE_URL}/en/` },
      { rel: "alternate", hrefLang: "x-default", href: `${SITE_URL}/fr/` },
    ]);
  });
});
