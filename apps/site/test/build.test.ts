// @vitest-environment jsdom
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, sep } from "node:path";
import { UNSAFE_decodeViaTurboStream as decodeTurboStream } from "react-router";
import { describe, expect, it } from "vitest";
import { mapViewQuery, readMapView, recipeMapView, STORE_IDS } from "@atlas-gourmand/site";
import {
  accountCatalogs,
  conversionsCatalogs,
  cookCatalogs,
  encyclopediaCatalogs,
  homeCatalogs,
  profileCatalogs,
  recipeCatalogs,
  shoppingCatalogs,
  siteCatalogs,
} from "@atlas-gourmand/site/catalogs";
import {
  cookData,
  encyclopediaIndexData,
  homeData,
  journalPageData,
  labelData,
  labelStructures,
  recipeData,
  SCRIPTS,
  scriptsOf,
  searchData,
  sheetData,
  shoppingData,
  sheetIds,
  exploreData,
  mapData,
  conversionsData,
  placeData,
  placeIds,
  type Script,
  type ShoppingData,
} from "@atlas-gourmand/site/content";
import {
  DEFAULT_LANG,
  hrefOf,
  LANGS,
  type EncyclopediaTab,
  type Lang,
  type Route,
} from "@atlas-gourmand/site/paths";
import { uiResources } from "@atlas-gourmand/ui/catalogs";
import { rangeMapOutlines, WORLD_COUNTRIES } from "@atlas-gourmand/ui/world-map";
import { SUBDIVISIONS, waypointBorders } from "@atlas-gourmand/ui/subdivisions";
import { publishedSlugs } from "../app/content.server";
import { apiOriginOf, DIRECTIVES, TURNSTILE_ORIGIN } from "../app/csp.server";
import { INDEXABLE, SITE_URL } from "../app/head";
import { CHECKED_PATHS, NOT_FOUND_PATH, PAGES, routeId, TABS } from "../app/paths";
import { PICTURE } from "../app/pictures.server";
import { isPublished, PUBLISHED } from "../app/published";
import {
  exploreWords,
  labelWords,
  legalCatalogs,
  mapWords,
  privacyCatalogs,
} from "../app/words.server";

/*
 * The built site, as a crawler, a browser and the host read it: `pnpm build` first (CI runs this
 * after its Build step). Every prerendered page — the frame's, every published recipe's and its
 * cooking mode's — has its language, its title, its description where it has one, its canonical
 * link, its alternates, its robots directive and, where expected, its JSON-LD, and a content
 * security policy that lists exactly its inline scripts; no internal link ends with a slash; a
 * cooking mode replaces the frame and is never indexed; the site holds those pages and nothing
 * else of the content, the pictures its pages show and no other; the sitemap and
 * `robots.txt` exist exactly when the build is indexable, the sitemap listing the pages that say
 * so; the host's rules are the site's, its security headers and the bundles' caching included; no
 * catalog, no content and no map reached the browser's bundle — a recipe page carries the
 * outlines its waypoint draws, and no other. `INDEXABLE` and `SITE_URL` are what the build read
 * (`vitest.build.config.ts`): `.env.production`, under the environment's own.
 */

// A path, not a URL: jsdom brings its own URL class, which Node's fs doesn't take for one.
const BUILD = join(import.meta.dirname, "../build/client");
const read = (path: string) => readFileSync(join(BUILD, path), "utf8");
const parse = (html: string) => new DOMParser().parseFromString(html, "text/html");
const htmlAt = (path: string) => parse(read(`${path.replace(/^\//, "")}/index.html`));

/** The pages a milestone hasn't brought yet: none since M07's conversions. */
const WAITING = new Set<string>();

/** The journal's and the account's pages: the reader's, filled once hydrated. */
const JOURNAL = new Set([
  "profile",
  "preferences",
  "labels",
  "account",
  "signin",
  "signup",
  "forgot",
  "reset",
  "confirm",
]);

/** The API's origin as the build read it (`VITE_API_ORIGIN`): none for a preview. */
const API = apiOriginOf(import.meta.env.VITE_API_ORIGIN as string | undefined);

/** Whether the build checks its forms for robots (`VITE_TURNSTILE_SITE_KEY`, with an API; ADR 0022). */
const CHECKS = !!API && !!(import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined)?.trim();

/** What never asks to be indexed: the waiting pages, the journal's, the cooking modes and the search. */
const NEVER_INDEXED = new Set([...WAITING, ...JOURNAL, "cook", "search", "shopping"]);

/** Every luggage label: each has its public page. */
const LABELS = labelStructures.map((l) => l.id);

/** The published recipes' slugs, as the build read them. */
const SLUGS = publishedSlugs();

/** What the home lists: the published recipes that aren't declinations, newest first. */
const LATEST = PUBLISHED.filter((id) => !recipeData(id, DEFAULT_LANG).mother).slice(0, 6);

/** The places holding a published recipe — a detailed country, its regions and departments. */
const PLACES = placeIds({ published: isPublished });

/** Every sheet of the encyclopedia, by its tab: all of them are published. */
const SHEETS = TABS.flatMap((tab) => sheetIds(tab).map((item) => ({ tab, item })));

/**
 * Every page the site serves — the frame's, the encyclopedia's tabs and sheets, then the
 * published recipes' and their cooking modes' —, in every language.
 */
const SERVED = [
  ...PAGES.map(({ route }): Route => route),
  ...TABS.map((tab): Route => ({ screen: "encyclopedia", view: { tab } })),
  ...SHEETS.map((view): Route => ({ screen: "encyclopedia", view })),
  ...PLACES.map((id): Route => ({ screen: "place", id })),
  ...LABELS.map((id): Route => ({ screen: "label", id })),
  ...PUBLISHED.map((id): Route => ({ screen: "recipe", id })),
  ...PUBLISHED.map((id): Route => ({ screen: "cook", id })),
].flatMap((route) => LANGS.map((lang) => ({ route, lang, path: hrefOf(route, lang, SLUGS) })));

/** A text as a page's `.data` writes it: in a JSON string. */
const inData = (text: string) => JSON.stringify(text).slice(1, -1);

/**
 * A page's `.data` as a client navigation reads it, decoded: its loaders' data by route id. The
 * stream writes a string once and points to it thereafter, so its bytes alone don't tell which
 * value a key holds.
 */
const dataAt = async (path: string) => {
  const body = new Response(read(`${path.replace(/^\//, "")}.data`)).body;
  if (!body) throw new Error(`No data for ${path}.`);
  const { value, done } = await decodeTurboStream(body, globalThis);
  await done;
  return value as Record<string, { data?: Record<string, unknown> } | undefined>;
};

/** A country of the world map, known by its outline. */
const BY_OUTLINE = new Map(Object.entries(WORLD_COUNTRIES).map(([cc, c]) => [c.d, cc]));

/** The JavaScript the browser downloads, whole. */
const bundle = () =>
  readdirSync(join(BUILD, "assets"))
    .filter((f) => f.endsWith(".js"))
    .map((f) => read(`assets/${f}`))
    .join("\n");

if (!existsSync(BUILD)) throw new Error("No build: run `pnpm build` before this test.");

/** The scripts a page runs from its own text — no `src`, a type that runs —, by their SHA-256. */
const inlineScriptHashes = (doc: Document) =>
  [...doc.querySelectorAll("script:not([src])")]
    .filter((s) => /^(|module|(text|application)\/javascript)$/.test(s.getAttribute("type") ?? ""))
    .map(
      (s) =>
        `'sha256-${createHash("sha256")
          .update(s.textContent ?? "")
          .digest("base64")}'`,
    );

/**
 * One policy in a `<meta>` of the head, before the page's first script; its directives are the
 * site's, and its `script-src` lists the page's inline scripts, each once, and nothing else — but
 * Cloudflare's origin, there and in `frame-src`, on a page whose form is checked for robots.
 */
function expectPolicy(doc: Document, path: string) {
  const checked = CHECKS && CHECKED_PATHS.has(path);
  const metas = [...doc.querySelectorAll('meta[http-equiv="Content-Security-Policy"]')];
  expect(metas).toHaveLength(1);
  const [meta] = metas;
  expect(meta.parentElement).toBe(doc.head);
  const first = doc.querySelector("script");
  if (first) expect(meta.compareDocumentPosition(first)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  const { "script-src": scriptSrc, ...others } = Object.fromEntries(
    (meta.getAttribute("content") ?? "").split(";").map((d) => {
      const [name, ...sources] = d.trim().split(/\s+/);
      return [name, sources];
    }),
  );
  expect(others).toEqual({
    ...Object.fromEntries(
      DIRECTIVES.filter(([name]) => name !== "script-src").map(([n, v]) => [
        n,
        // The API's origin, where the build has one: the site calls nothing else.
        n === "connect-src" && API ? [...v.split(" "), API] : v.split(" "),
      ]),
    ),
    ...(checked && { "frame-src": [TURNSTILE_ORIGIN] }),
  });
  const hashes = inlineScriptHashes(doc);
  expect(scriptSrc).toEqual(["'self'", ...(checked ? [TURNSTILE_ORIGIN] : []), ...new Set(hashes)]);
  return hashes;
}

describe.each(SERVED)("$path", ({ route, lang, path }) => {
  const doc = htmlAt(path);
  const links = (rel: string) => [...doc.querySelectorAll<HTMLLinkElement>(`link[rel="${rel}"]`)];

  it("says its language and its title", () => {
    expect(doc.documentElement.lang).toBe(lang);
    expect(doc.title).toMatch(/^.+ · Atlas Gourmand$/);
  });

  it("says what it is about, where it has a lead", () => {
    const descriptions = [...doc.querySelectorAll('meta[name="description"]')].map((m) =>
      m.getAttribute("content"),
    );
    const lead =
      route.screen === "home"
        ? siteCatalogs[lang].titles.home
        : route.screen === "legal"
          ? legalCatalogs[lang].lede
          : route.screen === "privacy"
            ? privacyCatalogs[lang].lede
            : route.screen === "label"
              ? labelData(route.id, lang).label.lede
              : route.screen === "recipe"
                ? recipeData(route.id, lang).page.lead
                : route.screen === "encyclopedia" && route.view?.item
                  ? sheetData(route.view.tab, route.view.item, lang)?.sheet.lede
                  : route.screen === "encyclopedia" && route.view
                    ? encyclopediaCatalogs[lang].index.descriptions[route.view.tab]
                    : route.screen === "map"
                      ? mapWords(lang).map.head.lead
                      : route.screen === "explore"
                        ? exploreWords(lang).explore.head.lead
                        : route.screen === "place"
                          ? placeData(route.id, lang, { published: isPublished })?.description
                          : route.screen === "convert"
                            ? conversionsCatalogs[lang].head.description
                            : undefined;
    expect(descriptions).toEqual(lead ? [lead] : []);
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
      ...LANGS.map((l) => [l, `${SITE_URL}${hrefOf(route, l, SLUGS)}`]),
      ["x-default", `${SITE_URL}${hrefOf(route, DEFAULT_LANG, SLUGS)}`],
    ]);
  });

  it("asks not to be indexed until the site is, and a waiting page or a cooking mode never", () => {
    const robots = [...doc.querySelectorAll('meta[name="robots"]')].map((m) =>
      m.getAttribute("content"),
    );
    expect(robots).toEqual([
      INDEXABLE && !NEVER_INDEXED.has(route.screen) ? "index, follow" : "noindex",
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
        // « Dernières escales »: the published recipes but the declinations, newest first.
        expect.objectContaining({
          "@type": "ItemList",
          itemListElement: LATEST.map((id, i) =>
            expect.objectContaining({
              position: i + 1,
              url: `${SITE_URL}${hrefOf({ screen: "recipe", id }, lang, SLUGS)}`,
            }),
          ),
        }),
      ]);
    else if (route.screen === "recipe")
      expect(data.map((d) => d["@type"])).toEqual(["Recipe", "BreadcrumbList"]);
    else if (route.screen === "encyclopedia" && route.view?.item) {
      const sheet = sheetData(route.view.tab, route.view.item, lang, { published: isPublished });
      expect(data.map((d) => d["@type"])).toEqual(
        sheet?.mentions.length ? ["BreadcrumbList", "ItemList"] : ["BreadcrumbList"],
      );
    } else if (route.screen === "encyclopedia")
      expect(data.map((d) => d["@type"])).toEqual(["BreadcrumbList"]);
    else if (route.screen === "place")
      expect(data.map((d) => d["@type"])).toEqual(["BreadcrumbList", "ItemList"]);
    else expect(data).toEqual([]);
  });

  it("writes its display before anything is painted", () => {
    const first = doc.head.querySelector("script:not([src]):not([type])");
    expect(first?.textContent).toContain("atlas-gourmand:display");
    expect(first?.compareDocumentPosition(doc.querySelector('link[rel="stylesheet"]')!)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it("has the header's magnifier, the way into the search — but the cooking mode, which has no frame", () => {
    const magnifier = doc.querySelectorAll(
      `header button[aria-label="${siteCatalogs[lang].search.open}"]`,
    );
    expect(magnifier).toHaveLength(route.screen === "cook" ? 0 : 1);
  });

  it("has the header's basket, empty until hydrated — but the cooking mode (M07)", () => {
    const basket = doc.querySelectorAll('header button[aria-controls="ag-basket-drawer"]');
    expect(basket).toHaveLength(route.screen === "cook" ? 0 : 1);
    // The count is the reader's, read once hydrated: the prerender writes none.
    for (const b of basket) expect(b.hasAttribute("data-a11y-counter")).toBe(false);
  });

  it("links nowhere with a trailing slash but the root", () => {
    const hrefs = [...doc.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")!);
    expect(hrefs.filter((h) => h.startsWith("/") && h !== "/" && h.endsWith("/"))).toEqual([]);
  });

  it("links only pages the site serves", () => {
    const hrefs = [...doc.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")!);
    const internal = hrefs.filter((h) => h.startsWith("/")).map((h) => h.replace(/[#?].*$/, ""));
    // An address without a page is the host's 404 page: an unpublished sister's, a stale slug.
    const served = (h: string) =>
      existsSync(join(BUILD, h === "/" ? "index.html" : `${h}/index.html`));
    expect(internal.filter((h) => !served(h))).toEqual([]);
  });

  it("preloads the very faces the stylesheet names: nothing is downloaded twice", () => {
    const sheets = links("stylesheet").map((l) => read(l.getAttribute("href")!.replace(/^\//, "")));
    const preloads = links("preload").filter((l) => l.getAttribute("as") === "font");
    expect(preloads.length).toBeGreaterThan(0);
    for (const l of preloads)
      expect(
        sheets.some((css) => css.includes(l.getAttribute("href")!)),
        l.href,
      ).toBe(true);
  });

  it("carries its own language's words in its data, for a client navigation into it", async () => {
    // The data a client navigation reads, next to the page: `/en.data` for the English home.
    expect((await dataAt(path)).root?.data?.lang).toBe(lang);
    const data = read(`${path.replace(/^\//, "")}.data`);
    expect(data).toContain(JSON.stringify(siteCatalogs[lang].menu.open));
    for (const other of LANGS.filter((l) => l !== lang))
      expect(data).not.toContain(JSON.stringify(siteCatalogs[other].menu.open));
  });

  it("carries a content security policy that lists exactly its inline scripts", () => {
    // The display's, React Router's context, data stream and module bootstrap, at least.
    expect(expectPolicy(doc, path).length).toBeGreaterThanOrEqual(4);
  });

  it("links the legal notice from its footer, but in the cooking mode, which has none", () => {
    expect(
      doc.querySelector(`footer a[href="${hrefOf({ screen: "legal" }, lang)}"]`) !== null,
    ).toBe(route.screen !== "cook");
  });

  it("links the privacy page from its footer too, but in the cooking mode", () => {
    expect(
      doc.querySelector(`footer a[href="${hrefOf({ screen: "privacy" }, lang)}"]`) !== null,
    ).toBe(route.screen !== "cook");
  });

  it("has the journal's menu beside the header's tools, signed out — but the cooking mode", () => {
    const menu = doc.querySelectorAll(
      `header button[aria-label="${siteCatalogs[lang].journalMenu.button}"]`,
    );
    expect(menu).toHaveLength(route.screen === "cook" ? 0 : 1);
    // The menu offers to sign in exactly where the build has an account to open.
    const card = menu[0] && doc.getElementById(menu[0].getAttribute("aria-controls") ?? "");
    if (card)
      expect(card.querySelector(`a[href="${hrefOf({ screen: "signin" }, lang)}"]`) !== null).toBe(
        !!API,
      );
  });
});

describe.each(LANGS)("the journal in %s (M06)", (lang) => {
  it("draws its pages as an empty journal draws them, filled from the device once hydrated", () => {
    const profile = htmlAt(hrefOf({ screen: "profile" }, lang));
    expect(profile.title).toBe(`${siteCatalogs[lang].titles.profile} · Atlas Gourmand`);
    expect(profile.querySelector("main h1")?.textContent).toBe(profileCatalogs[lang].head.title);
    const labels = htmlAt(hrefOf({ screen: "labels" }, lang));
    // Every label on the trunk, none earned.
    expect(labels.querySelectorAll("main ul[role=list] > li")).toHaveLength(LABELS.length);
    const prefs = htmlAt(hrefOf({ screen: "preferences" }, lang));
    expect(prefs.querySelector("main h1")?.textContent).toBe(profileCatalogs[lang].prefs.title);
  });

  it("carries the published recipes a stamp may name, and the facts the labels read", async () => {
    const path = hrefOf({ screen: "profile" }, lang);
    const data = (await dataAt(path))[routeId("profile", lang)]?.data as
      { data: ReturnType<typeof journalPageData> } | undefined;
    expect(data?.data.recipes.map((r) => r.id).sort()).toEqual([...PUBLISHED].sort());
    expect(Object.keys(data?.data.facts.recipes ?? {}).sort()).toEqual([...PUBLISHED].sort());
  });

  it("hands every page the labels' words in its language, and their facts", async () => {
    const root = (await dataAt(hrefOf({ screen: "map" }, lang))).root?.data as
      { labels: { labels: Array<{ id: string; title: string }>; facts: unknown } } | undefined;
    expect(root?.labels.labels.map((l) => l.id)).toEqual(LABELS);
    expect(root?.labels.labels[0]?.title).toBe(labelData(LABELS[0]!, lang).label.title);
  });

  it.each(LABELS)("titles %s's public page with the label, its description its lede", (id) => {
    const page = labelData(id, lang, { published: isPublished });
    const doc = htmlAt(hrefOf({ screen: "label", id }, lang, SLUGS));
    expect(doc.title).toBe(
      `${page.label.title} · ${labelWords(lang).labels.public.section} · Atlas Gourmand`,
    );
    expect(doc.querySelector("main h1")?.textContent).toBe(page.label.title);
    expect(doc.querySelectorAll('script[type="application/ld+json"]')).toHaveLength(0);
    // Its recipes lead to their pages, all published; where the build has an account to open, it
    // offers to start a journal.
    const links = [...doc.querySelectorAll("main a[href]")].map((a) => a.getAttribute("href"));
    expect(links).toEqual([
      ...page.recipes.map((r) => hrefOf({ screen: "recipe", id: r.id }, lang, SLUGS)),
      ...(API ? [hrefOf({ screen: "signup" }, lang)] : []),
    ]);
  });

  it("says on its privacy page what the device keeps and what an account keeps", () => {
    const doc = htmlAt(hrefOf({ screen: "privacy" }, lang));
    const headings = [...doc.querySelectorAll("main h2")].map((h) => h.textContent);
    const words = privacyCatalogs[lang];
    expect(headings).toEqual([
      words.none.title,
      words.device.title,
      words.account.title,
      words.where.title,
      words.duration.title,
      words.rights.title,
    ]);
    // The legal notice points to it.
    const legal = htmlAt(hrefOf({ screen: "legal" }, lang));
    expect(
      legal.querySelector(`main a[href="${hrefOf({ screen: "privacy" }, lang)}"]`),
    ).not.toBeNull();
  });

  it(`draws the account's pages ${API ? "over the API" : "without an API: signing in is unavailable here"}`, () => {
    const words = accountCatalogs[lang];
    const signIn = htmlAt(hrefOf({ screen: "signin" }, lang));
    const main = signIn.querySelector("main")!;
    expect(main.querySelector("h1")?.textContent).toBe(words.signIn.title);
    expect(main.textContent?.includes(words.signIn.unavailable)).toBe(!API);
    expect(main.querySelector('input[type="email"]') !== null).toBe(!!API);
    // The confirmation and the new password open waiting for their link's code, read once hydrated.
    for (const screen of ["confirm", "reset", "signup", "forgot", "account"] as const)
      expect(htmlAt(hrefOf({ screen }, lang)).querySelector("main h1")).not.toBeNull();
  });
});

describe.each(LANGS)("the home in %s", (lang) => {
  const doc = htmlAt(hrefOf({ screen: "home" }, lang));
  const words = homeCatalogs[lang].hero;

  it("counts its figures from the published recipes", () => {
    const shown = PUBLISHED.map((id) => recipeData(id, lang));
    const countries = new Set(shown.map((r) => r.card.countryCode.toUpperCase()));
    const figure = (key: "recipes" | "countries", count: number) =>
      (count === 1 ? words[`${key}_one`] : words[`${key}_other`]).replace(
        "{{count}}",
        String(count),
      );
    const text = doc.querySelector("main")?.textContent ?? "";
    expect(text).toContain(figure("recipes", PUBLISHED.length));
    expect(text).toContain(figure("countries", countries.size));
  });

  it("lists the latest published recipes, each a link to its page, newest first", () => {
    const recipe = (id: string) => hrefOf({ screen: "recipe", id }, lang, SLUGS);
    const recipes = new Set(PUBLISHED.map(recipe));
    const linked = [...doc.querySelectorAll("main a[href]")]
      .map((a) => a.getAttribute("href")!)
      .filter((href) => recipes.has(href));
    expect([...new Set(linked)]).toEqual(LATEST.map(recipe));
  });

  it("searches from its hero with a GET form to the search page, the words its `q`", () => {
    const forms = [...doc.querySelectorAll("main form")];
    expect(forms).toHaveLength(1);
    const [form] = forms;
    expect(form.getAttribute("action")).toBe(hrefOf({ screen: "search" }, lang));
    expect(form.getAttribute("method")).toBe("get");
    expect([...form.querySelectorAll("input[name]")].map((i) => i.getAttribute("name"))).toEqual([
      "q",
    ]);
    expect(form.querySelector('button[type="submit"]')?.textContent).toBe(words.explore);
  });

  it("opens the map from its own, drawn from the shared outlines once hydrated", () => {
    const path = hrefOf({ screen: "home" }, lang);
    const map = [...doc.querySelectorAll("main a[href]")].filter(
      (a) => a.getAttribute("href") === hrefOf({ screen: "map" }, lang),
    );
    expect(map).toHaveLength(1);
    const [html, data] = [read(`${path.slice(1)}/index.html`), read(`${path.slice(1)}.data`)];
    const outlined = Object.values(WORLD_COUNTRIES).filter(
      (c) => html.includes(c.d) || data.includes(c.d),
    );
    expect(outlined).toEqual([]);
  });
});

describe.each(PUBLISHED.flatMap((id) => LANGS.map((lang) => ({ id, lang }))))(
  "the recipe $id in $lang",
  ({ id, lang }) => {
    const path = hrefOf({ screen: "recipe", id }, lang, SLUGS);
    const doc = htmlAt(path);
    const recipe = recipeData(id, lang, { published: isPublished });
    const url = `${SITE_URL}${path}`;
    const structured = [...doc.querySelectorAll('script[type="application/ld+json"]')].map(
      (s) => JSON.parse(s.textContent ?? "") as Record<string, unknown>,
    );

    it("carries what pouring it needs: its preparations' batches, the foodstuffs it names (M07)", async () => {
      const data = (await dataAt(path))[routeId("recipe", lang)]?.data?.data as
        { batches: Record<string, unknown>; pantry: Record<string, unknown> } | undefined;
      expect(Object.keys(data?.batches ?? {}).sort()).toEqual(Object.keys(recipe.batches).sort());
      // No pantry beyond what it, its sisters and its batches name.
      expect(Object.keys(data?.pantry ?? {}).sort()).toEqual(Object.keys(recipe.pantry).sort());
    });

    it("is titled with the dish's name, in the page's language", () => {
      expect(doc.title).toBe(`${recipe.card.title} · Atlas Gourmand`);
      expect(doc.querySelector("main h1")?.textContent).toBe(recipe.card.title);
    });

    it("tells a crawler the journal's recipe, at its own address and in its language", () => {
      expect(structured[0]).toMatchObject({
        "@type": "Recipe",
        url,
        name: recipe.card.title,
        inLanguage: lang,
        recipeYield: String(recipe.page.baseServings),
      });
      expect((structured[0].recipeInstructions as unknown[]).length).toBeGreaterThan(0);
    });

    it("tells it the trail shown: home, Explorer, its places that have a page, the dish", () => {
      // As a place page's own trail runs: no step names a place without a page of its own.
      const places = recipe.places.filter((p) => PLACES.includes(p.id));
      const steps: Array<[string, string]> = [
        [recipeCatalogs[lang].trail.home, `/${lang}`],
        [recipe.explore, hrefOf({ screen: "explore" }, lang)],
        ...places.map((p): [string, string] => [
          p.name,
          hrefOf({ screen: "place", id: p.id }, lang, SLUGS),
        ]),
      ];
      expect(structured[1]).toMatchObject({
        "@type": "BreadcrumbList",
        itemListElement: [
          ...steps.map(([name, href], i) => ({
            position: i + 1,
            name,
            item: `${SITE_URL}${href}`,
          })),
          { position: steps.length + 1, name: recipe.card.title, item: url },
        ],
      });
      // The breadcrumb, the page's first navigation.
      const crumbs = [...(doc.querySelector("main nav ol")?.children ?? [])];
      expect(crumbs.map((c) => c.textContent)).toEqual([
        ...steps.map(([name]) => name),
        recipe.card.title,
      ]);
      expect(crumbs.slice(0, -1).map((c) => c.querySelector("a")?.getAttribute("href"))).toEqual(
        steps.map(([, href]) => href),
      );
    });

    it("leads from its waypoint to the map framed on its place (#187)", () => {
      const map = hrefOf({ screen: "map" }, lang);
      const links = [...doc.querySelectorAll("main a[href]")]
        .map((a) => a.getAttribute("href")!)
        .filter((href) => href.split("?")[0] === map);
      expect(links).toHaveLength(1);
      const view = mapViewQuery(recipeMapView({ ...recipe.card, places: recipe.places }));
      expect(view).not.toBe("");
      expect(links[0]).toBe(`${map}${view}`);
      // The map opens on it: its department, its region, or its country.
      const read = readMapView(view, mapData(lang, { published: isPublished }).places);
      expect(read.level).not.toBe("world");
    });

    it("shows its pictures from /assets/, the dish's sketch first of all", () => {
      const sources = [...doc.querySelectorAll("img")].flatMap((img) => [
        img.getAttribute("src") ?? "",
        ...(img.getAttribute("srcset") ?? "")
          .split(",")
          .map((c) => c.trim().split(/\s+/)[0])
          .filter(Boolean),
      ]);
      for (const src of sources) {
        expect(src).toMatch(/^\/assets\/[^/]+$/);
        expect(existsSync(join(BUILD, src)), src).toBe(true);
      }
      // The sketch is the page's one priority picture — none while the dish isn't drawn — and
      // its structured data's image.
      const priority = [...doc.querySelectorAll('img[fetchpriority="high"]')];
      expect(priority.map((img) => img.getAttribute("alt"))).toEqual(
        recipe.sketch ? [recipe.sketch.alt] : [],
      );
      expect(structured[0].image).toEqual(
        recipe.sketch ? [`${SITE_URL}${priority[0].getAttribute("src")}`] : undefined,
      );
      if (recipe.page.postcard)
        expect(
          doc.querySelector(`img[alt="${CSS.escape(recipe.page.postcard.alt)}"]`),
        ).not.toBeNull();
    });

    it("carries its content in its HTML and its data, in its language only", () => {
      const story = recipe.page.story.text;
      expect(doc.querySelector("main")?.textContent).toContain(story);
      const data = read(`${path.slice(1)}.data`);
      expect(data).toContain(inData(story));
      expect(data).toContain(inData(recipeCatalogs[lang].cook));
      for (const other of LANGS.filter((l) => l !== lang)) {
        expect(data).not.toContain(inData(recipeData(id, other).page.story.text));
        expect(data).not.toContain(inData(recipeCatalogs[other].cook));
      }
      // Nothing of it reaches the browser's bundle: the page brought it.
      expect(bundle()).not.toContain(inData(story));
    });

    it("draws the countries its waypoint frames, from their outlines it carries alone", async () => {
      // The world's 229 outlines (234 since the overseas regions) once weighed 160 KB of every recipe page, and 75 KB gzipped of
      // its script: the vignette draws those across its frame (`MapCanvas`'s `still`), its own
      // country among them, from the outlines its loader picked (`waypointOutlines`). Counted,
      // not weighed: the count follows the geography, the bytes the content too.
      const map = doc.querySelector("main path[data-focus]")?.closest("svg");
      const shown = [...(map?.querySelectorAll(":scope > g > path[transform]") ?? [])].map((p) =>
        BY_OUTLINE.get(p.getAttribute("d") ?? ""),
      );
      expect(shown.length).toBeGreaterThan(1);
      // Culled across, never up and down: a wide country's band draws more — Brazil's, from
      // Greenland down to Tierra del Fuego, 49 — but never a quarter of the world.
      expect(shown.length).toBeLessThan(Object.keys(WORLD_COUNTRIES).length / 4);
      // What a client navigation reads: those outlines, in the world's order, and no other.
      const outlines = (await dataAt(path))[routeId("recipe", lang)]?.data?.outlines as object;
      expect(Object.keys(outlines)).toEqual(shown);
      expect(outlines).toEqual(Object.fromEntries(shown.map((cc) => [cc, WORLD_COUNTRIES[cc!]])));
      const [html, data] = [read(`${path.slice(1)}/index.html`), read(`${path.slice(1)}.data`)];
      const others = Object.entries(WORLD_COUNTRIES).filter(([cc]) => !shown.includes(cc));
      expect(others.filter(([, c]) => html.includes(c.d) || data.includes(c.d))).toEqual([]);
    });

    it("draws its country's inner boundaries, from the lines it carries alone", async () => {
      // In a detailed country (ADR 0016) the vignette draws its regions' and departments' boundaries
      // across its frame, carried by the page (`waypointBorders`, its terroir framed whole);
      // elsewhere none. Never in the bundle: no page's script imports a map.
      const borders = (await dataAt(path))[routeId("recipe", lang)]?.data?.borders as object;
      expect(borders).toEqual(
        waypointBorders({
          countryCode: recipe.card.countryCode,
          lat: recipe.page.place.lat,
          lon: recipe.page.place.lon,
          terroir: recipe.terroir,
        }),
      );
      const drawn = doc.querySelectorAll("main svg g[clip-path] path").length;
      expect(drawn > 0).toBe(SUBDIVISIONS[recipe.card.countryCode.toLowerCase()] !== undefined);
      // The terroir, when its place is an area, is washed in its ink.
      expect(doc.querySelectorAll("main svg g[filter] path").length).toBe(recipe.terroir ? 1 : 0);
      const lines = Object.values(SUBDIVISIONS).flatMap((c) => c.l.flat());
      expect(lines.filter((d) => bundle().includes(d))).toEqual([]);
    });

    it("opens the previews of what it cites, each leading to a page the site serves", async () => {
      const peeks = (await dataAt(path))[routeId("recipe", lang)]?.data?.data as {
        peeks: Record<string, { route: Route }>;
      };
      expect(Object.keys(peeks.peeks)).toEqual(Object.keys(recipe.peeks));
      const leads = Object.values(peeks.peeks).map((p) => hrefOf(p.route, lang, SLUGS));
      for (const href of leads)
        expect(existsSync(join(BUILD, href, "index.html")), href).toBe(true);
      // Every sheet the page links is one of them: a word that opens nothing links nowhere.
      const sheets = [...doc.querySelectorAll("main a[href]")]
        .map((a) => a.getAttribute("href")!)
        .filter((href) =>
          href.startsWith(`/${lang}/${lang === "fr" ? "encyclopedie" : "encyclopedia"}/`),
        );
      expect(sheets.length).toBeGreaterThan(0);
      for (const href of sheets) expect(leads, href).toContain(href);
    });

    it("leads to its published sisters alone", () => {
      const family = recipe.family.map((r) => r.id);
      for (const other of PUBLISHED.filter((o) => o !== id)) {
        const href = hrefOf({ screen: "recipe", id: other }, lang, SLUGS);
        expect(doc.querySelectorAll(`main a[href="${href}"]`).length > 0, other).toBe(
          family.includes(other),
        );
      }
    });
  },
);

describe.each(PUBLISHED.flatMap((id) => LANGS.map((lang) => ({ id, lang }))))(
  "the cooking mode of $id in $lang",
  ({ id, lang }) => {
    const path = hrefOf({ screen: "cook", id }, lang, SLUGS);
    const doc = htmlAt(path);
    const { card, page } = cookData(id, lang);
    const words = cookCatalogs[lang];

    it("is titled with the dish's name and the mode, in the page's language", () => {
      expect(doc.title).toBe(`${card.title} · ${words.band.mode} · Atlas Gourmand`);
      expect(doc.querySelector("main h1")?.textContent).toContain(card.title);
    });

    it("replaces the frame: the page is its main, without header, menu, footer or skip link", () => {
      expect(doc.body.firstElementChild?.tagName).toBe("MAIN");
      expect(doc.querySelectorAll("main")).toHaveLength(1);
      expect(doc.querySelectorAll("header, nav, footer")).toHaveLength(0);
      expect(doc.querySelector('a[href="#contenu"]')).toBeNull();
      // The band comes first: the dish's name is the page's first heading.
      expect(doc.querySelector("h1, h2, h3")?.tagName).toBe("H1");
    });

    it("never asks to be indexed, whatever the site says, and tells a crawler nothing", () => {
      expect(
        [...doc.querySelectorAll('meta[name="robots"]')].map((m) => m.getAttribute("content")),
      ).toEqual(["noindex"]);
      expect(doc.querySelectorAll('script[type="application/ld+json"]')).toHaveLength(0);
      expect(doc.querySelector('meta[name="description"]')).toBeNull();
    });

    it("stays plain: no preview on floury hands", () => {
      const encyclopedia = hrefOf({ screen: "encyclopedia" }, lang);
      const into = [...doc.querySelectorAll("main a[href]")].filter((a) =>
        a.getAttribute("href")!.startsWith(encyclopedia),
      );
      expect(into).toEqual([]);
    });

    it("leads back to the recipe's page, at its slug", () => {
      const recipe = hrefOf({ screen: "recipe", id }, lang, SLUGS);
      expect(recipe).not.toBe(`/${lang}/${id}`);
      expect(doc.querySelector(`main a[href="${recipe}"]`)).not.toBeNull();
    });

    it("carries its content and its words in its HTML and its data, in its language only", () => {
      // Drawn before the cook starts: the ingredients to get ready; the steps wait in its data.
      const [first] = page.steps;
      const shown = doc.querySelector("main")?.textContent;
      expect(shown).toContain(words.ingredients.intro);
      expect(shown).toContain(page.ingredients[0].title);
      const data = read(`${path.slice(1)}.data`);
      expect(data).toContain(inData(first.body));
      expect(data).toContain(inData(words.ingredients.intro));
      for (const other of LANGS.filter((l) => l !== lang)) {
        expect(data).not.toContain(inData(cookData(id, other).page.steps[0].body));
        expect(data).not.toContain(inData(cookCatalogs[other].ingredients.intro));
      }
      // Nothing of it reaches the browser's bundle: the page brought it.
      expect(bundle()).not.toContain(inData(first.body));
    });
  },
);

describe.each(LANGS.flatMap((lang) => TABS.map((tab) => ({ tab, lang }))))(
  "the encyclopedia's $tab tab in $lang",
  ({ tab, lang }: { tab: EncyclopediaTab; lang: Lang }) => {
    const doc = htmlAt(hrefOf({ screen: "encyclopedia", view: { tab } }, lang));
    const words = encyclopediaCatalogs[lang];

    it("is titled with the tab and the encyclopedia, in the page's language", () => {
      expect(doc.title).toBe(`${words.tabs[tab]} · ${words.index.title} · Atlas Gourmand`);
      expect(doc.querySelector("h1")?.textContent).toBe(words.index.title);
    });

    it("links each of its sheets, and every tab at its address", () => {
      const hrefs = new Set(
        [...doc.querySelectorAll("main a[href]")].map((a) => a.getAttribute("href")),
      );
      for (const item of sheetIds(tab))
        expect(hrefs, item).toContain(
          hrefOf({ screen: "encyclopedia", view: { tab, item } }, lang, SLUGS),
        );
      for (const other of TABS)
        expect(hrefs).toContain(hrefOf({ screen: "encyclopedia", view: { tab: other } }, lang));
      // The menu's entry too: the encyclopedia itself is no page.
      expect(
        doc.querySelector(`header a[href="${hrefOf({ screen: "encyclopedia" }, lang)}"]`),
      ).toBeNull();
    });

    it("tells a crawler its trail: home, the tab — the encyclopedia itself is no page", () => {
      const [trail] = [...doc.querySelectorAll('script[type="application/ld+json"]')].map(
        (s) => JSON.parse(s.textContent ?? "") as { itemListElement: object[] },
      );
      expect(trail.itemListElement).toEqual([
        expect.objectContaining({ position: 1, item: `${SITE_URL}/${lang}` }),
        expect.objectContaining({
          position: 2,
          name: words.tabs[tab],
          item: `${SITE_URL}${hrefOf({ screen: "encyclopedia", view: { tab } }, lang)}`,
        }),
      ]);
    });

    it("says what it holds in a description of its own, unlike its sister tabs", () => {
      const description = doc.querySelector('meta[name="description"]')?.getAttribute("content");
      expect(description).toBe(words.index.descriptions[tab]);
      expect(new Set(TABS.map((t) => words.index.descriptions[t])).size).toBe(TABS.length);
    });
  },
);

describe.each(LANGS.flatMap((lang) => SHEETS.map((view) => ({ ...view, lang }))))(
  "the sheet $tab/$item in $lang",
  ({ tab, item, lang }: { tab: EncyclopediaTab; item: string; lang: Lang }) => {
    const route: Route = { screen: "encyclopedia", view: { tab, item } };
    const path = hrefOf(route, lang, SLUGS);
    const doc = htmlAt(path);
    const sheet = sheetData(tab, item, lang, { published: isPublished })!;
    const structured = [...doc.querySelectorAll('script[type="application/ld+json"]')].map(
      (s) => JSON.parse(s.textContent ?? "") as Record<string, unknown>,
    );

    it("is titled with its name and the encyclopedia, in the page's language", () => {
      expect(doc.title).toBe(`${sheet.sheet.name} · ${sheet.encyclopedia} · Atlas Gourmand`);
      expect(doc.querySelector("h1")?.textContent).toBe(sheet.sheet.name);
    });

    it("tells a crawler the trail shown: home, the tab, the sheet", () => {
      const steps = [...doc.querySelectorAll("main nav ol li")].map((li) => li.textContent);
      expect(steps).toEqual([sheet.home, sheet.tabName, sheet.sheet.name]);
      expect((structured[0] as { itemListElement: unknown[] }).itemListElement).toEqual([
        expect.objectContaining({ position: 1, name: sheet.home }),
        expect.objectContaining({
          position: 2,
          name: sheet.tabName,
          item: `${SITE_URL}${hrefOf({ screen: "encyclopedia", view: { tab } }, lang)}`,
        }),
        expect.objectContaining({
          position: 3,
          name: sheet.sheet.name,
          item: `${SITE_URL}${path}`,
        }),
      ]);
    });

    it("names the published recipes alone in « Dans le carnet », and lists them for a crawler", () => {
      const recipes = sheet.mentions.map((m) =>
        hrefOf({ screen: "recipe", id: m.id }, lang, SLUGS),
      );
      for (const id of sheet.mentions.map((m) => m.id)) expect(PUBLISHED).toContain(id);
      const linked = [...doc.querySelectorAll("main a[href]")]
        .map((a) => a.getAttribute("href")!)
        .filter((href) => href.includes(`/${lang === "fr" ? "recettes" : "recipes"}/`));
      expect([...new Set(linked)]).toEqual(recipes);
      if (recipes.length > 0)
        expect(
          (structured[1] as { itemListElement: { url: string }[] }).itemListElement.map(
            (e) => e.url,
          ),
        ).toEqual(recipes.map((r) => `${SITE_URL}${r}`));
    });

    it("draws no partner, and the list's form on an ingredient alone (M07)", () => {
      const main = doc.querySelector("main")!;
      expect(main.innerHTML).not.toContain("example.com");
      const forms = [...main.querySelectorAll("form")];
      expect(forms).toHaveLength(tab === "ingredients" ? 1 : 0);
      // A button: the carousel's arrows, and the form's own — « Voir les N recettes » is a link.
      const { previous, next } = encyclopediaCatalogs[lang].usedIn;
      const buttons = [...main.querySelectorAll("button")]
        .filter((b) => !b.closest("form"))
        .map((b) => b.getAttribute("aria-label"));
      expect(buttons.filter((label) => label !== previous && label !== next)).toEqual([]);
      for (const form of forms)
        expect(form.querySelector('button[type="submit"]')?.textContent).toBe(
          encyclopediaCatalogs[lang].add.submit,
        );
    });

    it("leads « Voir les N recettes » to the search for its name, once « Dans le carnet » names a recipe", () => {
      const search = `${hrefOf({ screen: "search" }, lang)}?${new URLSearchParams({ q: sheet.seeAll })}`;
      const links = [...doc.querySelectorAll("main a[href]")].filter((a) =>
        a.getAttribute("href")!.startsWith(hrefOf({ screen: "search" }, lang)),
      );
      expect(links.map((a) => a.getAttribute("href"))).toEqual(
        sheet.mentions.length > 0 ? [search] : [],
      );
    });

    it("shows its pictures from /assets/, its own the page's one priority picture", () => {
      const sources = [...doc.querySelectorAll("img")].flatMap((img) => [
        img.getAttribute("src") ?? "",
        ...(img.getAttribute("srcset") ?? "")
          .split(",")
          .map((c) => c.trim().split(/\s+/)[0])
          .filter(Boolean),
      ]);
      for (const src of sources) {
        expect(src).toMatch(/^\/assets\/[^/]+$/);
        expect(existsSync(join(BUILD, src)), src).toBe(true);
      }
      const own =
        "drawing" in sheet.sheet
          ? sheet.sheet.drawing
          : "sketch" in sheet.sheet
            ? sheet.sheet.sketch
            : undefined;
      const priority = [...doc.querySelectorAll('img[fetchpriority="high"]')];
      expect(priority.map((img) => img.getAttribute("alt"))).toEqual(own?.src ? [own.alt] : []);
    });

    it("draws its geography from the outlines it carries alone — none when framed on the world", async () => {
      if (sheet.tab === "gestures") return;
      const outlines = (await dataAt(path))[routeId(`sheet-${tab}`, lang)]?.data?.outlines as
        object | undefined;
      // Framed on the world (the culantro), the map draws the shared outlines once hydrated
      // (ADR 0017): the page carries none, in its HTML or its data (#126) — its paper, its areas
      // and its legend are drawn all the same.
      const world = sheet.sheet.frame === "world";
      const expected = world ? {} : rangeMapOutlines(sheet.sheet);
      if (world) {
        expect(outlines).toBeUndefined();
        const legend = doc.querySelector("main")?.textContent ?? "";
        for (const area of sheet.sheet.areas) expect(legend).toContain(area.label);
      } else {
        expect(outlines).toEqual(expected);
        expect(Object.keys(expected).length).toBeGreaterThan(0);
      }
      const [html, data] = [read(`${path.slice(1)}/index.html`), read(`${path.slice(1)}.data`)];
      const others = Object.entries(WORLD_COUNTRIES).filter(([cc]) => !(cc in expected));
      expect(others.filter(([, c]) => html.includes(c.d) || data.includes(c.d))).toEqual([]);
    });

    it("carries its words in its HTML and its data, in its language only", () => {
      expect(doc.querySelector("main")?.textContent).toContain(sheet.sheet.lede);
      const data = read(`${path.slice(1)}.data`);
      expect(data).toContain(inData(sheet.sheet.lede));
      for (const other of LANGS.filter((l) => l !== lang)) {
        const there = sheetData(tab, item, other)!;
        if (there.sheet.lede !== sheet.sheet.lede)
          expect(data).not.toContain(inData(there.sheet.lede));
      }
    });
  },
);

describe.each(LANGS)("the shopping page, in %s (M07)", (lang) => {
  const path = hrefOf({ screen: "shopping" }, lang);
  const doc = htmlAt(path);

  it("is titled, never indexed, without structured data", () => {
    expect(doc.title).toBe(`${siteCatalogs[lang].titles.shopping} · Atlas Gourmand`);
    expect(doc.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("noindex");
    expect(doc.querySelector('meta[name="description"]')).toBeNull();
    expect(doc.querySelectorAll('script[type="application/ld+json"]')).toHaveLength(0);
  });

  it("carries the words a basket is dressed with — what the header's drawer reads", async () => {
    const data = (await dataAt(path))[routeId("shopping", lang)]?.data?.data as
      ShoppingData | undefined;
    expect(data?.locale).toBe(lang);
    expect(data?.stores.map((st) => st.layout.id)).toEqual([...STORE_IDS]);
    // The criteria of the published recipes alone.
    for (const key of Object.keys(data?.notes ?? {}))
      expect(PUBLISHED).toContain(key.split(":")[0]);
  });

  it("has « Tes préférences » offer the stores the list opens in", () => {
    const prefs = htmlAt(hrefOf({ screen: "preferences" }, lang));
    const legends = [...prefs.querySelectorAll("main legend")].map((l) => l.textContent);
    expect(legends).toContain(profileCatalogs[lang].prefs.shop.legend);
    const labels = [...prefs.querySelectorAll("main label")].map((l) => l.textContent ?? "");
    for (const st of shoppingData(lang).stores)
      expect(
        labels.some((l) => l.includes(st.layout.name)),
        st.layout.id,
      ).toBe(true);
  });

  it("is drawn with no basket: the reader's is read once hydrated", () => {
    expect(doc.querySelector("main h1")?.textContent).toBe(shoppingCatalogs[lang].head.title);
  });
});

describe.each(LANGS)("the conversions page, in %s", (lang) => {
  const path = hrefOf({ screen: "convert" }, lang);
  const doc = htmlAt(path);
  const data = conversionsData(lang);

  it("is titled and described, indexed once the site is, with no JSON-LD", () => {
    expect(doc.title).toBe(`${siteCatalogs[lang].titles.convert} · Atlas Gourmand`);
    expect(doc.querySelector('meta[name="description"]')?.getAttribute("content")).toBe(
      conversionsCatalogs[lang].head.description,
    );
    expect(doc.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe(
      INDEXABLE ? "index, follow" : "noindex",
    );
    expect(doc.querySelector('script[type="application/ld+json"]')).toBeNull();
  });

  it("is in the sitemap with its alternates, once the site is indexable", () => {
    if (!INDEXABLE) return;
    const sitemap = read("sitemap.xml");
    expect(sitemap).toContain(`<loc>${SITE_URL}${path}</loc>`);
    for (const other of LANGS)
      expect(sitemap).toContain(
        `hreflang="${other}" href="${SITE_URL}${hrefOf({ screen: "convert" }, other)}"`,
      );
  });

  it("carries its six tables in its HTML, computed at build time, and the converter", () => {
    const tables = [...doc.querySelectorAll("main table")];
    expect(tables).toHaveLength(Object.keys(data.tables).length);
    const text = doc.querySelector("main")!.textContent!.replace(/\s+/g, " ");
    for (const rows of Object.values(data.tables)) {
      expect(rows.length).toBeGreaterThan(0);
      for (const row of rows)
        for (const cell of row) expect(text).toContain(cell.replace(/\s+/g, " "));
    }
    // The converter, a form over the foodstuffs it weighs.
    expect(doc.querySelector("main select")).not.toBeNull();
  });

  it("is where a recipe's kit leads", () => {
    const recipe = htmlAt(hrefOf({ screen: "recipe", id: PUBLISHED[0] }, lang, SLUGS));
    expect(recipe.querySelector(`main a[href="${path}"]`)).not.toBeNull();
  });

  it("has « Tes préférences » offer the measures the converter reads first", () => {
    const prefs = htmlAt(hrefOf({ screen: "preferences" }, lang));
    const legends = [...prefs.querySelectorAll("main legend")].map((l) => l.textContent);
    expect(legends).toContain(profileCatalogs[lang].prefs.units.legend);
  });
});

describe.each(LANGS)("the search, in %s", (lang) => {
  const path = hrefOf({ screen: "search" }, lang);
  const doc = htmlAt(path);
  const search = searchData(lang, { published: isPublished });

  it("is titled, never indexed, its canonical its address, with no description and no JSON-LD", () => {
    expect(doc.title).toBe(`${siteCatalogs[lang].titles.search} · Atlas Gourmand`);
    expect(doc.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("noindex");
    expect(doc.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(
      `${SITE_URL}${path}`,
    );
    expect(doc.querySelector('meta[name="description"]')).toBeNull();
    expect(doc.querySelector('script[type="application/ld+json"]')).toBeNull();
  });

  it("is the unfiltered search: every published recipe, its families folded", () => {
    expect(search.recipes.map((r) => r.id).sort()).toEqual([...PUBLISHED].sort());
    const families = new Set(search.recipes.map((r) => r.mother ?? r.id));
    const cards = [...doc.querySelectorAll("main a[href]")]
      .map((a) => a.getAttribute("href")!)
      .filter((href) => href.includes(`/${lang === "fr" ? "recettes" : "recipes"}/`));
    for (const id of families)
      expect(cards).toContain(hrefOf({ screen: "recipe", id }, lang, SLUGS));
    // No sheet before words are typed.
    expect(doc.querySelector("#search-encyclopedia")).toBeNull();
  });

  it("carries its slice in its data, in its language: the published recipes and every sheet", async () => {
    const data = (await dataAt(path))[routeId("search", lang)]?.data as {
      data: typeof search;
    };
    expect(data.data.recipes.map((r) => r.id)).toEqual(search.recipes.map((r) => r.id));
    expect(data.data.sheets.map((s) => s.tile.id)).toEqual(search.sheets.map((s) => s.tile.id));
    for (const sheet of data.data.sheets)
      for (const id of sheet.recipes) expect(PUBLISHED).toContain(id);
  });

  it("carries no outline: its « Pays et région » map draws the shared file once hydrated", () => {
    const [html, data] = [read(`${path.slice(1)}/index.html`), read(`${path.slice(1)}.data`)];
    const outlined = Object.entries(WORLD_COUNTRIES)
      .filter(([, c]) => html.includes(c.d) || data.includes(c.d))
      .map(([cc]) => cc);
    expect(outlined).toEqual([]);
  });
});

describe("the other scripts' faces (#62)", () => {
  /** The faces a script's stylesheet declares — the Noto of the script. */
  const FACE: Record<Script, string> = {
    greek: "Noto Sans Variable",
    korean: "Noto Sans KR Variable",
    japanese: "Noto Sans JP Variable",
    chinese: "Noto Sans SC Variable",
    thai: "Noto Sans Thai Variable",
    lao: "Noto Sans Lao Variable",
    arabic: "Noto Sans Arabic Variable",
    ethiopic: "Noto Sans Ethiopic Variable",
    devanagari: "Noto Sans Devanagari Variable",
    georgian: "Noto Sans Georgian Variable",
  };
  const stylesheets = (doc: Document) =>
    [...doc.querySelectorAll('link[rel="stylesheet"]')].map((l) => l.getAttribute("href")!);
  /** The faces a built stylesheet declares. */
  const facesOf = (href: string) =>
    new Set(
      [...read(href.replace(/^\//, "")).matchAll(/font-family:\s*"?([^;"}]+)"?/g)].map((m) =>
        m[1]!.trim(),
      ),
    );

  it("leave the stylesheet every page waits for to the journal's own faces", () => {
    for (const { path } of SERVED) {
      const shared = stylesheets(htmlAt(path)).filter(
        (href) => !Object.values(FACE).some((f) => facesOf(href).has(f)),
      );
      expect(shared.length, path).toBeGreaterThan(0);
      for (const href of shared)
        for (const face of facesOf(href)) expect(face, `${path}: ${href}`).not.toMatch(/^Noto/);
    }
  });

  it.each(SERVED)(
    "are linked by $path exactly for the scripts it writes",
    ({ route, lang, path }) => {
      const written =
        route.screen === "recipe"
          ? scriptsOf(recipeData(route.id, lang, { published: isPublished }))
          : route.screen === "cook"
            ? scriptsOf(cookData(route.id, lang))
            : route.screen === "home"
              ? scriptsOf(homeData(lang, { published: isPublished, newest: PUBLISHED, latest: 6 }))
              : route.screen === "encyclopedia" && route.view?.item
                ? scriptsOf(
                    sheetData(route.view.tab, route.view.item, lang, { published: isPublished }),
                  )
                : route.screen === "encyclopedia" && route.view
                  ? scriptsOf(encyclopediaIndexData(route.view.tab, lang))
                  : route.screen === "map"
                    ? scriptsOf(mapData(lang, { published: isPublished }))
                    : route.screen === "explore"
                      ? scriptsOf(exploreData(lang, { published: isPublished, newest: PUBLISHED }))
                      : route.screen === "place"
                        ? scriptsOf(placeData(route.id, lang, { published: isPublished })!)
                        : route.screen === "search"
                          ? searchData(lang, { published: isPublished }).scripts
                          : route.screen === "shopping"
                            ? shoppingData(lang, { published: isPublished }).scripts
                            : route.screen === "profile" || route.screen === "labels"
                              ? // A shell filled once hydrated: the faces of what a stamp may write.
                                scriptsOf(journalPageData(lang, { published: isPublished }))
                              : route.screen === "label"
                                ? scriptsOf(labelData(route.id, lang, { published: isPublished }))
                                : [];
      const linked = stylesheets(htmlAt(path))
        .map((href) => SCRIPTS.find((script) => facesOf(href).has(FACE[script])))
        .filter(Boolean);
      expect(linked).toEqual(written);
    },
  );

  it("are written by the laab moo, in Lao, on its page and in its cooking mode", () => {
    // Its page writes Thai too: the krok's own name, on the card its utensil opens.
    expect(scriptsOf(recipeData("laab-moo", "fr", { published: isPublished }))).toEqual([
      "thai",
      "lao",
    ]);
    expect(scriptsOf(cookData("laab-moo", "fr"))).toEqual(["lao"]);
  });
});

describe("the map, explore and the places (M05)", () => {
  /** Whether a page's HTML or data holds any country's outline. */
  const outlined = (path: string) => {
    const [html, data] = [read(`${path.slice(1)}/index.html`), read(`${path.slice(1)}.data`)];
    return Object.entries(WORLD_COUNTRIES)
      .filter(([, c]) => html.includes(c.d) || data.includes(c.d))
      .map(([cc]) => cc);
  };
  /** The long boundaries between two subdivisions, which can't be in a page by chance. */
  const LINES = Object.values(SUBDIVISIONS)
    .flatMap((c) => c.l.flat())
    .filter((d) => d.length >= 40);
  /** The boundaries a page's HTML or data holds: none on a map drawing the shared file. */
  const bounded = (path: string) => {
    const [html, data] = [read(`${path.slice(1)}/index.html`), read(`${path.slice(1)}.data`)];
    return LINES.filter((d) => html.includes(d) || data.includes(d)).length;
  };

  it("carries no subdivision boundary on the map, nor on a place's page", () => {
    expect(LINES.length).toBeGreaterThan(100);
    for (const lang of LANGS) {
      expect(bounded(hrefOf({ screen: "map" }, lang)), lang).toBe(0);
      for (const id of PLACES) {
        const path = hrefOf({ screen: "place", id }, lang, SLUGS);
        expect(bounded(path), path).toBe(0);
      }
    }
  });

  describe.each(LANGS)("in %s", (lang) => {
    const recipeHref = (id: string) => hrefOf({ screen: "recipe", id }, lang, SLUGS);

    it("lists every published recipe on the map, each row a link, and carries no outline", () => {
      const path = hrefOf({ screen: "map" }, lang);
      const main = htmlAt(path).querySelector("main")!;
      const rows = [...main.querySelectorAll("ul a[href]")].map((a) => a.getAttribute("href"));
      expect(rows.sort()).toEqual(PUBLISHED.map(recipeHref).sort());
      // Its outlines come with the file every page shares, once hydrated (ADR 0017).
      expect(outlined(path)).toEqual([]);
    });

    it("holds one badge per country of the published recipes, and its detailed countries' links", () => {
      const path = hrefOf({ screen: "explore" }, lang);
      const data = exploreData(lang, { published: isPublished, newest: PUBLISHED });
      const countries = new Set(PUBLISHED.map((id) => recipeData(id, lang).card.countryCode));
      expect(data.badges.map((b) => b.countryCode).sort()).toEqual([...countries].sort());
      const main = htmlAt(path).querySelector("main")!;
      const places = [...main.querySelectorAll("a[href]")].map((a) => a.getAttribute("href"));
      expect(places).toEqual(
        data.detailed.map((c) => hrefOf({ screen: "place", id: c.id }, lang, SLUGS)),
      );
    });

    it.each(PLACES)("shows the place %s's trail, its rungs below and its recipes", (id) => {
      const path = hrefOf({ screen: "place", id }, lang, SLUGS);
      const place = placeData(id, lang, { published: isPublished })!;
      const doc = htmlAt(path);
      expect(doc.title).toBe(
        `${place.name} · ${siteCatalogs[lang].titles.explore} · Atlas Gourmand`,
      );
      const steps = [...doc.querySelectorAll("main nav ol li")].map((li) => li.textContent);
      const [trail, list] = [...doc.querySelectorAll('script[type="application/ld+json"]')].map(
        (s) =>
          JSON.parse(s.textContent ?? "") as { itemListElement: Array<Record<string, string>> },
      );
      expect(steps).toEqual(trail!.itemListElement.map((step) => step.name));
      expect(trail!.itemListElement.at(-1)?.item).toBe(`${SITE_URL}${path}`);
      expect(list!.itemListElement.map((item) => item.url)).toEqual(
        place.recipes.map((r) => `${SITE_URL}${recipeHref(r.id)}`),
      );
      const links = [...doc.querySelectorAll("main a[href]")].map((a) => a.getAttribute("href"));
      for (const r of place.recipes) expect(links).toContain(recipeHref(r.id));
      for (const below of place.below?.places ?? [])
        expect(links).toContain(hrefOf({ screen: "place", id: below.id }, lang, SLUGS));
      expect(outlined(path)).toEqual([]);
    });
  });

  it("gives an address to the places holding a published recipe, and to no other", () => {
    expect(PLACES.length).toBeGreaterThan(0);
    expect(SLUGS.place?.map((p) => p.id)).toEqual(PLACES);
    for (const id of PLACES)
      expect(
        placeData(id, DEFAULT_LANG, { published: isPublished })!.recipes.length,
      ).toBeGreaterThan(0);
  });
});

describe("the content", () => {
  it("has no page for the encyclopedia itself: the host answers it with its first tab", () => {
    for (const lang of LANGS)
      expect(existsSync(join(BUILD, hrefOf({ screen: "encyclopedia" }, lang), "index.html"))).toBe(
        false,
      );
  });

  it("has a page for each published recipe and each sheet in each language, and for nothing else", () => {
    const pages = readdirSync(BUILD, { recursive: true, encoding: "utf8" })
      .filter((f) => f.endsWith("index.html"))
      .map(
        (f) =>
          `/${f
            .split(sep)
            .join("/")
            .replace(/\/?index\.html$/, "")}`,
      )
      .sort();
    expect(pages).toEqual(["/", ...SERVED.map((p) => p.path), NOT_FOUND_PATH].sort());
  });

  it("shows no mark's brackets: every « [[ref|words]] » a page draws is read", () => {
    for (const { path } of SERVED) {
      const doc = htmlAt(path);
      for (const script of doc.querySelectorAll("script")) script.remove();
      const text = doc.body.textContent ?? "";
      expect(text.match(/.{0,40}(\[\[|\]\]).{0,40}/)?.[0], path).toBeUndefined();
    }
  });

  it("brings the pictures its pages show, and no other", () => {
    const named = readdirSync(BUILD, { recursive: true, encoding: "utf8" })
      .filter((f) => /\.(html|data)$/.test(f))
      .map(read)
      .join("\n");
    const pictures = readdirSync(join(BUILD, "assets")).filter((f) => PICTURE.test(f));
    expect(pictures.filter((f) => !named.includes(`/assets/${f}`))).toEqual([]);
  });
});

describe("the 404 page", () => {
  const doc = htmlAt(NOT_FOUND_PATH);

  it("has no magnifier: it runs no script", () => {
    expect(doc.querySelectorAll("header button")).toHaveLength(0);
  });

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

  it("carries its policy, which lets the display's script alone run", () => {
    expect(expectPolicy(doc, NOT_FOUND_PATH)).toHaveLength(1);
  });
});

describe("React Router's fallback page", () => {
  it("carries its policy like the others, though the host never serves it", () => {
    expectPolicy(parse(read("index.html")), "/");
  });
});

describe("the sitemap and robots.txt", () => {
  const SITEMAP_NS = "http://www.sitemaps.org/schemas/sitemap/0.9";
  const XHTML_NS = "http://www.w3.org/1999/xhtml";

  /**
   * Every built page that says `index, follow`, as its own head says it — the 404 page and
   * React Router's fallback included in the search —, in the sitemap's order.
   */
  const indexed = () =>
    readdirSync(BUILD, { recursive: true, encoding: "utf8" })
      .filter((f) => f.endsWith(".html"))
      .map((f) => parse(read(f)))
      .filter(
        (doc) =>
          doc.querySelector('meta[name="robots"]')?.getAttribute("content") === "index, follow",
      )
      .map((doc) => ({
        loc: doc.querySelector('link[rel="canonical"]')?.getAttribute("href"),
        alternates: [...doc.querySelectorAll('link[rel="alternate"][hreflang]')].map((l) => [
          l.getAttribute("hreflang"),
          l.getAttribute("href"),
        ]),
      }))
      .sort((a, b) => ((a.loc ?? "") < (b.loc ?? "") ? -1 : 1));

  it(`exist exactly when the build is indexable, which it ${INDEXABLE ? "is" : "isn't"}`, () => {
    for (const file of ["sitemap.xml", "robots.txt"])
      expect(existsSync(join(BUILD, file)), file).toBe(INDEXABLE);
    // Off, no page says index: a crawler reads each page's noindex, and nothing hides one.
    if (!INDEXABLE) expect(indexed()).toEqual([]);
  });

  it.runIf(INDEXABLE)(
    "list exactly the pages that say index, follow, each with its alternates",
    () => {
      const xml = new DOMParser().parseFromString(read("sitemap.xml"), "application/xml");
      expect(xml.getElementsByTagName("parsererror")).toHaveLength(0);
      expect([xml.documentElement.namespaceURI, xml.documentElement.localName]).toEqual([
        SITEMAP_NS,
        "urlset",
      ]);
      const urls = [...xml.getElementsByTagNameNS(SITEMAP_NS, "url")].map((url) => ({
        loc: url.getElementsByTagNameNS(SITEMAP_NS, "loc")[0]?.textContent,
        alternates: [...url.getElementsByTagNameNS(XHTML_NS, "link")].map((link) => {
          expect(link.getAttribute("rel")).toBe("alternate");
          return [link.getAttribute("hreflang"), link.getAttribute("href")];
        }),
      }));
      expect(urls).toEqual(indexed());
      // Every page but the waiting ones and the cooking modes — the published recipes
      // included —, in each language, each listing every language and French as the x-default.
      const open = SERVED.filter(({ route }) => !NEVER_INDEXED.has(route.screen));
      expect(urls.map((u) => u.loc).sort()).toEqual(
        open.map(({ path }) => `${SITE_URL}${path}`).sort(),
      );
      for (const { alternates } of urls)
        expect(alternates.map(([hreflang]) => hreflang)).toEqual([...LANGS, "x-default"]);
    },
  );

  it.runIf(INDEXABLE)("robots.txt disallows nothing and names the sitemap at the origin", () => {
    const robots = read("robots.txt");
    expect(robots).toMatch(/^User-agent: \*$/m);
    expect(robots).not.toMatch(/^Disallow:[ \t]*\S/im);
    expect([...robots.matchAll(/^Sitemap: (.*)$/gm)].map(([, url]) => url)).toEqual([
      `${SITE_URL}/sitemap.xml`,
    ]);
  });
});

describe("the host's rules", () => {
  const config = JSON.parse(read("staticwebapp.config.json")) as {
    trailingSlash: string;
    navigationFallback?: unknown;
    routes: {
      route: string;
      redirect?: string;
      statusCode?: number;
      headers?: Record<string, string>;
    }[];
    responseOverrides: Record<string, { rewrite: string }>;
    globalHeaders: Record<string, string>;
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

  it("answers the encyclopedia with a 301 to its ingredients' tab, in each language", () => {
    expect(config.routes).toEqual(
      expect.arrayContaining(
        LANGS.map((lang) => ({
          route: hrefOf({ screen: "encyclopedia" }, lang),
          redirect: hrefOf({ screen: "encyclopedia", view: { tab: "ingredients" } }, lang),
          statusCode: 301,
        })),
      ),
    );
  });

  it("answers an unknown address with the 404 page, and serves the pages' data as a script", () => {
    expect(config.responseOverrides["404"].rewrite).toBe(`${NOT_FOUND_PATH}/index.html`);
    expect(existsSync(join(BUILD, NOT_FOUND_PATH, "index.html"))).toBe(true);
    expect(config.mimeTypes[".data"]).toBe("text/x-script");
  });

  it("serves the sitemap and robots.txt as they are, as XML and as text", () => {
    // No route nor fallback rewrites them, and their types are written down rather than left to
    // the host, which serves an extension it doesn't know as `application/octet-stream`.
    expect(config.navigationFallback).toBeUndefined();
    const matches = (route: string, path: string) =>
      route.endsWith("*") ? path.startsWith(route.slice(0, -1)) : route === path;
    for (const path of ["/sitemap.xml", "/robots.txt"])
      expect(config.routes.filter((r) => matches(r.route, path))).toEqual([]);
    expect(config.mimeTypes[".xml"]).toMatch(/^(application|text)\/xml\b/);
    expect(config.mimeTypes[".txt"]).toMatch(/^text\/plain\b/);
  });

  it("serves the web app manifest as one", () => {
    // The host's default for `.webmanifest` is `application/octet-stream`.
    expect(config.mimeTypes[".webmanifest"]).toBe("application/manifest+json");
  });

  it("sends the security headers on every answer", () => {
    expect(config.globalHeaders).toEqual({
      // What a <meta> can't say, and nothing else: both policies apply, so a script-src here
      // would refuse the inline scripts each page lists.
      "Content-Security-Policy": "frame-ancestors 'none'",
      "X-Frame-Options": "DENY",
      "Permissions-Policy": expect.any(String),
      "Cross-Origin-Opener-Policy": "same-origin",
      "Referrer-Policy": "same-origin",
    });
    const features = Object.fromEntries(
      config.globalHeaders["Permissions-Policy"].split(/,\s*/).map((f) => f.split("=")),
    );
    // The cooking mode keeps the screen awake (M03); the journal uses none of the others.
    expect(features).toMatchObject({
      camera: "()",
      microphone: "()",
      geolocation: "()",
      payment: "()",
      usb: "()",
      "screen-wake-lock": "(self)",
    });
    expect(Object.entries(features).filter(([, allow]) => allow !== "()")).toEqual([
      ["screen-wake-lock", "(self)"],
    ]);
  });

  it("lets the bundles be cached for good, and nothing else", () => {
    expect(config.routes.filter((r) => r.headers)).toEqual([
      { route: "/assets/*", headers: { "Cache-Control": "public, max-age=31536000, immutable" } },
    ]);
    // Immutable holds only for a file named by its content.
    const unhashed = readdirSync(join(BUILD, "assets")).filter(
      (f) => !/-[\w-]{8}\.[a-z0-9]+$/.test(f),
    );
    expect(unhashed).toEqual([]);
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

  /** Every string a slice holds, however deep. */
  const strings = (data: unknown): string[] =>
    typeof data === "string"
      ? [data]
      : data && typeof data === "object"
        ? Object.values(data).flatMap(strings)
        : [];

  it("carries no catalog: a page brings its words in its HTML", () => {
    const scripts = bundle();
    const all = LANGS.flatMap((l) => [
      ...sentences(siteCatalogs[l]),
      ...sentences(uiResources[l]),
      ...sentences(legalCatalogs[l]),
      ...sentences(recipeCatalogs[l]),
      ...sentences(cookCatalogs[l]),
      ...sentences(homeCatalogs[l]),
      ...sentences(encyclopediaCatalogs[l]),
    ]);
    expect(all.length).toBeGreaterThan(100);
    const leaked = all.filter((s) => scripts.includes(s) || scripts.includes(inData(s)));
    expect(leaked).toEqual([]);
  });

  it("carries no map: a recipe page brings the outlines its waypoint draws", () => {
    const scripts = bundle();
    // No outline is a part of another, and the shortest is 45 characters: none is there by chance.
    const leaked = Object.entries(WORLD_COUNTRIES).filter(([, c]) => scripts.includes(c.d));
    expect(leaked.map(([cc]) => cc)).toEqual([]);
    // Nor a boundary between two subdivisions — the long ones, which can't be there by chance.
    const lines = Object.values(SUBDIVISIONS)
      .flatMap((c) => c.l.flat())
      .filter((d) => d.length >= 40);
    expect(lines.length).toBeGreaterThan(100);
    expect(lines.filter((d) => scripts.includes(d))).toEqual([]);
  });

  it("serves the maps' shared data as files under /assets/, by hash, which the script names", () => {
    const assets = readdirSync(join(BUILD, "assets"));
    const scripts = bundle();
    for (const [name, data] of [
      ["world-map", WORLD_COUNTRIES],
      ["subdivisions", SUBDIVISIONS],
    ] as const) {
      const files = assets.filter(
        (f) => f.startsWith(`${name}-`) && /^[\w-]{8}\.json$/.test(f.slice(name.length + 1)),
      );
      expect(files, name).toHaveLength(1);
      // The very data the entries register, which a map fetches by the address the root hands it.
      expect(JSON.parse(read(`assets/${files[0]}`))).toEqual(data);
      expect(scripts).toContain(`/assets/${files[0]}`);
    }
  });

  it("carries no content: a page brings its slice in its HTML", () => {
    const scripts = bundle();
    const all = PUBLISHED.flatMap((id) =>
      LANGS.flatMap((l) => {
        const { card, page } = recipeData(id, l);
        return [
          card.subtitle,
          page.lead,
          page.story.text,
          page.tip,
          ...(page.changes ?? []),
          ...page.steps.map((step) => step.body),
        ];
      }),
    ).filter((text) => text.length >= 24);
    expect(all.length).toBeGreaterThan(PUBLISHED.length * LANGS.length * 3);
    const leaked = all.filter((s) => scripts.includes(s) || scripts.includes(inData(s)));
    expect(leaked).toEqual([]);
  });

  it("carries no sheet: a sheet's page brings its slice and its previews in its HTML", () => {
    const scripts = bundle();
    const all = SHEETS.flatMap(({ tab, item }) =>
      LANGS.flatMap((l) => {
        const { sheet, peeks } = sheetData(tab, item, l)!;
        return strings({ sheet, peeks });
      }),
    ).filter((text) => text.length >= 24 && !/^(\/|data:)/.test(text));
    expect(all.length).toBeGreaterThan(SHEETS.length * LANGS.length * 10);
    const leaked = all.filter((s) => scripts.includes(s) || scripts.includes(inData(s)));
    expect(leaked).toEqual([]);
  });
});
