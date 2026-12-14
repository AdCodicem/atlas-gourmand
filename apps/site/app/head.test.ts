import { describe, expect, it } from "vitest";
import { head, indexableOf, originOf, SITE_URL } from "./head";

describe("head", () => {
  it("writes the title, the canonical link, the alternates and the robots directive", () => {
    expect(head({ route: { screen: "map" }, lang: "en", title: "Map · Atlas Gourmand" })).toEqual([
      { title: "Map · Atlas Gourmand" },
      { tagName: "link", rel: "canonical", href: `${SITE_URL}/en/map` },
      { tagName: "link", rel: "alternate", hrefLang: "fr", href: `${SITE_URL}/fr/carte` },
      { tagName: "link", rel: "alternate", hrefLang: "en", href: `${SITE_URL}/en/map` },
      { tagName: "link", rel: "alternate", hrefLang: "x-default", href: `${SITE_URL}/fr/carte` },
      { name: "robots", content: "noindex" },
    ]);
  });

  it("defaults to the www origin, and never ends it with a slash", () => {
    expect(SITE_URL).toBe("https://www.atlas-gourmand.fr");
    expect(originOf("https://preview.example/")).toBe("https://preview.example");
  });

  it("keeps the default when the variable is empty, as a missing workflow variable leaves it", () => {
    expect(originOf("")).toBe("https://www.atlas-gourmand.fr");
    expect(originOf(undefined)).toBe("https://www.atlas-gourmand.fr");
  });

  it("opens the site on `true` alone", () => {
    expect(indexableOf("true")).toBe(true);
    for (const value of ["false", "", "TRUE", "1", undefined])
      expect(indexableOf(value)).toBe(false);
  });

  it("adds the structured data when the page has some", () => {
    const jsonLd = { "@type": "WebSite", name: "Atlas Gourmand" };
    const meta = head({ route: { screen: "home" }, lang: "fr", title: "Atlas Gourmand", jsonLd });
    expect(meta.at(-1)).toEqual({ "script:ld+json": jsonLd });
    expect(head({ route: { screen: "home" }, lang: "fr", title: "Atlas Gourmand" })).toHaveLength(
      6,
    );
  });

  it("writes each of several structured data in a block of its own", () => {
    const jsonLd = [{ "@type": "Recipe" }, { "@type": "BreadcrumbList" }];
    const meta = head({ route: { screen: "home" }, lang: "fr", title: "Atlas Gourmand", jsonLd });
    expect(meta.slice(-2)).toEqual(jsonLd.map((block) => ({ "script:ld+json": block })));
  });

  it("describes the page after its title, when it says what it is about", () => {
    const meta = head({
      route: { screen: "legal" },
      lang: "fr",
      title: "Mentions légales · Atlas Gourmand",
      description: "Qui publie ce carnet.",
    });
    expect(meta.slice(0, 2)).toEqual([
      { title: "Mentions légales · Atlas Gourmand" },
      { name: "description", content: "Qui publie ce carnet." },
    ]);
  });

  it("writes a recipe's addresses at its slug in each language", () => {
    const slugs = {
      recipe: [{ id: "mrouzia-tagine", slugs: { fr: "tajine-mrouzia", en: "mrouzia-tagine" } }],
    };
    const meta = head({
      route: { screen: "recipe", id: "mrouzia-tagine" },
      lang: "fr",
      slugs,
      title: "Tajine mrouzia · Atlas Gourmand",
    });
    expect(meta.filter((m) => "tagName" in m)).toEqual([
      { tagName: "link", rel: "canonical", href: `${SITE_URL}/fr/recettes/tajine-mrouzia` },
      {
        tagName: "link",
        rel: "alternate",
        hrefLang: "fr",
        href: `${SITE_URL}/fr/recettes/tajine-mrouzia`,
      },
      {
        tagName: "link",
        rel: "alternate",
        hrefLang: "en",
        href: `${SITE_URL}/en/recipes/mrouzia-tagine`,
      },
      {
        tagName: "link",
        rel: "alternate",
        hrefLang: "x-default",
        href: `${SITE_URL}/fr/recettes/tajine-mrouzia`,
      },
    ]);
  });
});
