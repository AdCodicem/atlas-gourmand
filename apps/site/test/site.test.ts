import type { Server } from "node:http";
import { join } from "node:path";
import axe from "axe-core";
import { chromium, type Browser, type BrowserContextOptions, type Page } from "playwright";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { cookSessionKey } from "@atlas-gourmand/site";
import { hrefOf, LANGS } from "@atlas-gourmand/site/paths";
import { publishedSlugs, searchPage, sheetPage } from "../app/content.server";
import { DISPLAY_KEY } from "../app/display";
import { JOURNAL_KEY } from "../app/journal";
import {
  CHECKED_PATHS,
  labelHrefs,
  NOT_FOUND_PATH,
  PAGES,
  placeHrefs,
  recipeHrefs,
  sheetHrefs,
  TABS,
} from "../app/paths";
import { PUBLISHED } from "../app/published";
import { API_ORIGIN, outbox, SITE_PORT } from "./api";
import { serveBuild } from "./serve";

/*
 * `pnpm test:site` — the built site in Chromium, served as the host serves it (`serve.ts`, its
 * headers included), before pushing a change to the frame or the headers: every page hydrates
 * without an error or a React warning, its content security policy is broken nowhere (in both
 * displays, after client navigations, the 404 page included) and refuses a script the build didn't
 * hash, axe passes in both displays, the keyboard routes hold (skip link, burger menu, language
 * menu, display switch), a client navigation moves the focus and the title, the display is on
 * <html> before the next page paints, a recipe keeps the alternative picked and the stamp struck
 * on the device and follows them into its other language, its cooking mode cooks the choice and
 * the servings set on its page — from a bookmark too —, keeps its timers across a reload and
 * stamps the journal the recipe's page reads, a page opened before a release reloads when the
 * module it asks for is gone, and no request leaves the site — Google Fonts least of all.
 *
 * Playwright's Chromium (`pnpm --filter atlas-gourmand-site exec playwright install chromium`), or
 * another one named by CHROMIUM_PATH.
 */

const BUILD = join(import.meta.dirname, "../build/client");
const WIDE = { width: 1280, height: 800 };
const PHONE = { width: 375, height: 800 };
const ACCESSIBLE = JSON.stringify({
  highContrast: true,
  plainPaper: true,
  reducedMotion: true,
  readableHand: true,
});
const DISPLAY_ATTRS = ["data-contrast", "data-textures", "data-motion", "data-hand"];

/**
 * Every page the site serves: the frame's, the encyclopedia's tabs and sheets, the places holding a
 * published recipe, then the published recipes' and their cooking modes', in every language.
 */
const PATHS = [
  ...PAGES.flatMap(({ route }) => LANGS.map((lang) => hrefOf(route, lang))),
  ...TABS.flatMap((tab) =>
    LANGS.map((lang) => hrefOf({ screen: "encyclopedia", view: { tab } }, lang)),
  ),
  ...sheetHrefs(publishedSlugs()),
  ...placeHrefs(publishedSlugs()),
  ...labelHrefs(publishedSlugs()),
  ...recipeHrefs(publishedSlugs()),
  ...recipeHrefs(publishedSlugs(), "cook"),
];

let origin: string;
let server: Server;
let browser: Browser;
/** Every request that left the site, whatever the test. */
const away: string[] = [];
/** The pages that called the local API (`test/api.ts`), whatever the test. */
const api: string[] = [];
/** The pages that woke the API (`POST /wake`, a sign-in page's first gesture). */
const woken: string[] = [];
/** The pages that asked Cloudflare for its check (ADR 0022), whatever the test. */
const checks: string[] = [];
/**
 * Turnstile, played by the test: nothing leaves the machine, and Cloudflare would take a driven
 * browser for the robot it is. It gives a proof at once, or asks for a gesture first when the page
 * says so (`window.doubt`).
 */
const TURNSTILE = `
  let asked = 0;
  window.turnstile = {
    render(place, options) {
      const pass = () => options.callback(options.action + "-proof-" + ++asked);
      if (!window.doubt) setTimeout(pass);
      else {
        const box = document.createElement("input");
        box.type = "checkbox";
        box.setAttribute("aria-label", "Turnstile, " + options.language);
        box.onchange = pass;
        place.append(box);
        options["before-interactive-callback"]();
      }
      return "widget";
    },
    remove() {},
  };`;
/** Every request for the maps' shared files (ADR 0017), whatever the test: the page, the file. */
const mapFiles: Array<[string, string]> = [];

beforeAll(async () => {
  ({ origin, server } = await serveBuild(BUILD, SITE_PORT));
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
});

afterAll(async () => {
  await browser?.close();
  server?.close();
});

interface Opened {
  page: Page;
  /** Console errors and warnings, page errors */
  problems: string[];
  /** What the page's content security policy refused, from the first byte on */
  violations: string[];
  status: number | undefined;
  /** The maps' shared files this page asked for, from its first byte on (ADR 0017) */
  files: string[];
}

/** How a refusal of the policy reaches the console: `securitypolicyviolation`, said by the page. */
const VIOLATION = "CSP violation:";

/**
 * Opens a page in a fresh context — the accessible display already kept on the device when
 * asked — and waits for it to hydrate.
 */
async function open(
  path: string,
  {
    viewport = WIDE,
    accessible = false,
    touch = false,
    now,
    stored,
  }: {
    viewport?: BrowserContextOptions["viewport"];
    accessible?: boolean;
    /** A phone's finger: a touch screen, the phone's width */
    touch?: boolean;
    /** The day the page believes it is, when a test reads a date */
    now?: string;
    /** A journal already kept on the device (`JOURNAL_KEY`) */
    stored?: object;
  } = {},
): Promise<Opened> {
  const context = await browser.newContext({
    viewport: touch ? PHONE : viewport,
    reducedMotion: "reduce",
    ...(touch && { hasTouch: true, isMobile: true }),
  });
  if (now) await context.clock.setFixedTime(now);
  await context.addInitScript(
    ([key, value, attrs, violation, journalKey, journal]) => {
      if (!sessionStorage.getItem("seeded")) {
        if (value) localStorage.setItem(key, value);
        if (journal) localStorage.setItem(journalKey, journal);
        sessionStorage.setItem("seeded", "1");
      }
      // What <html> wears when <body> arrives: nothing is painted before it.
      new MutationObserver((_, observer) => {
        if (!document.body) return;
        (window as unknown as { atBody: (string | null)[] }).atBody = attrs.map((a) =>
          document.documentElement.getAttribute(a),
        );
        observer.disconnect();
      }).observe(document, { childList: true, subtree: true });
      // Anything the page's policy refuses, from its first script on.
      document.addEventListener("securitypolicyviolation", (e) =>
        console.error(`${violation} ${e.effectiveDirective} ${e.blockedURI} ${e.sample}`),
      );
    },
    [
      DISPLAY_KEY,
      accessible ? ACCESSIBLE : "",
      DISPLAY_ATTRS,
      VIOLATION,
      JOURNAL_KEY,
      stored ? JSON.stringify(stored) : "",
    ] as const,
  );
  await context.route("https://challenges.cloudflare.com/**", (route) =>
    route.fulfill({ contentType: "text/javascript", body: TURNSTILE }),
  );
  const page = await context.newPage();
  const problems: string[] = [];
  const violations: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning") problems.push(m.text());
    if (m.text().startsWith(VIOLATION)) violations.push(m.text());
  });
  page.on("pageerror", (e) => problems.push(e.message));
  const files: string[] = [];
  page.on("request", (r) => {
    if (r.url() === `${API_ORIGIN}/wake`) woken.push(new URL(page.url()).pathname);
    else if (r.url().startsWith(API_ORIGIN)) api.push(new URL(page.url()).pathname);
    else if (r.url().startsWith("https://challenges.cloudflare.com/"))
      checks.push(new URL(page.url()).pathname);
    else if (!r.url().startsWith(origin) && !r.url().startsWith("data:")) away.push(r.url());
    const file = /\/assets\/((world-map|subdivisions)-[\w-]+\.json)$/.exec(r.url())?.[1];
    if (file) {
      mapFiles.push([new URL(page.url()).pathname, file]);
      files.push(file);
    }
  });
  const response = await page.goto(origin + path, { waitUntil: "networkidle" });
  await settled(page);
  return { page, problems, violations, status: response?.status(), files };
}

/** Two frames later: hydration and its effects are done. */
const settled = (page: Page) =>
  page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  );

/** The element that has the focus, by its tag and its text. */
const focused = (page: Page) =>
  page.evaluate(() => {
    const el = document.activeElement;
    return `${el?.tagName.toLowerCase()}:${el?.textContent?.trim() ?? ""}`;
  });

/** The journal the device keeps, as the page wrote it. */
const journal = (page: Page) =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? "null"), JOURNAL_KEY);

/** What the page's `main` says. */
const main = (page: Page) => page.locator("main").innerText();

const displayAttrs = (page: Page) =>
  page.evaluate(
    (attrs) => attrs.map((a) => document.documentElement.getAttribute(a)),
    DISPLAY_ATTRS,
  );

/** axe's violations on the page, the stories' rules: contrast fails only in the accessible display. */
async function axeViolations(page: Page, accessible: boolean) {
  // Evaluated, not added as a <script>: the page's policy refuses an inline script it didn't hash.
  await page.evaluate(axe.source);
  return page.evaluate(async (accessible) => {
    // A counter's digits (« +5 ») are not a label: the name gives the count in words.
    window.axe.configure({
      rules: [{ id: "label-content-name-mismatch", selector: "*:not([data-a11y-counter])" }],
    });
    const { violations } = await window.axe.run(document, {
      rules: accessible
        ? { "color-contrast-enhanced": { enabled: true } }
        : { "color-contrast": { enabled: false } },
    });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  }, accessible);
}

declare global {
  interface Window {
    axe: typeof axe;
  }
}

describe.each(PATHS)("%s", (path) => {
  it("hydrates without an error or a React warning", async () => {
    const { page, problems, status } = await open(path);
    expect(status).toBe(200);
    expect(problems).toEqual([]);
    await page.context().close();
  });

  it.each([false, true])(
    "keeps its policy and passes axe, accessible display %s",
    async (accessible) => {
      const { page, violations } = await open(path, { accessible });
      expect(await axeViolations(page, accessible)).toEqual([]);
      expect(violations).toEqual([]);
      await page.context().close();
    },
  );
});

describe("the 404 page", () => {
  it("answers an unknown address, runs no bundle and passes axe in both displays", async () => {
    for (const accessible of [false, true]) {
      const { page, problems, violations, status } = await open("/nulle-part", { accessible });
      expect(status).toBe(404);
      // The only message: the browser's own, for the page's 404 status.
      expect(problems.filter((p) => !p.includes("404"))).toEqual([]);
      expect(violations).toEqual([]);
      expect(await page.locator("script[src]").count()).toBe(0);
      expect(await displayAttrs(page)).toEqual(
        accessible ? ["more", "off", "reduce", "off"] : [null, null, null, null],
      );
      expect(await axeViolations(page, accessible)).toEqual([]);
      await page.context().close();
    }
  });

  it("is also what the host serves at its own address", async () => {
    const { page, status } = await open(NOT_FOUND_PATH);
    expect(status).toBe(200);
    await page.context().close();
  });
});

describe("the keyboard", () => {
  it("skips to the page's heading first", async () => {
    const { page } = await open("/fr/carte");
    await page.keyboard.press("Tab");
    expect(await focused(page)).toBe("a:Aller au contenu");
    await page.keyboard.press("Enter");
    expect(await focused(page)).toBe("h1:La carte du carnet");
    await page.context().close();
  });

  it("opens the burger menu, folds it with Escape, and follows its languages", async () => {
    const { page } = await open("/fr/explorer", { viewport: PHONE });
    const burger = page.getByRole("button", { name: "Ouvrir le menu" });
    await burger.focus();
    await page.keyboard.press("Enter");
    await expect.poll(() => page.locator("#ag-nav-drawer").isVisible()).toBe(true);
    await page.keyboard.press("Escape");
    expect(await page.locator("#ag-nav-drawer").count()).toBe(0);
    // Folded from inside, it hands the focus back to the burger, not to the page's top.
    await page.keyboard.press("Enter");
    await page.locator("#ag-nav-drawer").getByRole("link", { name: "Carte" }).focus();
    await page.keyboard.press("Escape");
    expect(await page.locator("#ag-nav-drawer").count()).toBe(0);
    expect(await focused(page)).toBe("button:");
    expect(await page.evaluate(() => document.activeElement?.getAttribute("aria-label"))).toBe(
      "Ouvrir le menu",
    );
    // A press outside the header (on the page's text) folds it too.
    await page.keyboard.press("Enter");
    await page.locator("main p").click();
    expect(await page.locator("#ag-nav-drawer").count()).toBe(0);
    expect(page.url()).toBe(`${origin}/fr/explorer`);
    await burger.focus();
    await page.keyboard.press("Enter");
    await page
      .locator("#ag-nav-drawer")
      .getByRole("button", { name: /^Langue/ })
      .focus();
    await page.keyboard.press("Enter");
    await page.locator("#ag-nav-drawer").getByRole("link", { name: "English" }).focus();
    await page.keyboard.press("Enter");
    await page.waitForURL(`${origin}/en/explore`);
    await expect.poll(() => focused(page)).toBe("h1:Your stamp book");
    expect(await page.title()).toBe("Explore · Atlas Gourmand");
    expect(await page.locator("#ag-nav-drawer").count()).toBe(0);
    await page.context().close();
  });

  it("opens the language menu, folds it with Escape back on its button, and follows it", async () => {
    const { page } = await open("/fr/carte");
    const toggle = page.getByRole("button", { name: /^FR, langue/ });
    await toggle.focus();
    await page.keyboard.press("Enter");
    const english = page.getByRole("link", { name: "English" });
    await expect.poll(() => english.isVisible()).toBe(true);
    await page.keyboard.press("Escape");
    expect(await english.isVisible()).toBe(false);
    expect(await focused(page)).toBe("button:FR");
    await page.keyboard.press("Enter");
    await english.focus();
    await page.keyboard.press("Enter");
    await page.waitForURL(`${origin}/en/map`);
    await expect.poll(() => focused(page)).toBe("h1:The journal’s map");
    expect(await page.evaluate(() => document.documentElement.lang)).toBe("en");
    expect(await page.title()).toBe("The map · Atlas Gourmand");
    await page.context().close();
  });

  it("turns the accessible display on and off, and the device keeps it", async () => {
    const { page } = await open("/fr");
    const toggle = page.locator("header button[aria-pressed]");
    await toggle.focus();
    await page.keyboard.press("Enter");
    expect(await toggle.getAttribute("aria-pressed")).toBe("true");
    expect(await displayAttrs(page)).toEqual(["more", "off", "reduce", "off"]);
    expect(
      JSON.parse((await page.evaluate((k) => localStorage.getItem(k), DISPLAY_KEY)) ?? ""),
    ).toEqual(JSON.parse(ACCESSIBLE));
    await page.keyboard.press("Space");
    expect(await toggle.getAttribute("aria-pressed")).toBe("false");
    expect(await displayAttrs(page)).toEqual([null, null, null, null]);
    await page.context().close();
  });
});

describe("a client navigation", () => {
  it("moves the focus to the new page's heading and says its title", async () => {
    const { page, problems } = await open("/fr");
    await page
      .getByRole("navigation", { name: "Menu principal" })
      .getByRole("link", { name: "Carte" })
      .click();
    await page.waitForURL(`${origin}/fr/carte`);
    await expect.poll(() => focused(page)).toBe("h1:La carte du carnet");
    expect(await page.title()).toBe("La carte · Atlas Gourmand");
    await page.getByRole("link", { name: "Mentions légales" }).click();
    await page.waitForURL(`${origin}/fr/mentions-legales`);
    await expect.poll(() => focused(page)).toBe("h1:Mentions légales");
    expect(await page.title()).toBe("Mentions légales · Atlas Gourmand");
    expect(problems).toEqual([]);
    await page.context().close();
  });

  it("changes language from a language's home, and the new page speaks it whole", async () => {
    const { page, problems } = await open("/fr");
    await page.getByRole("button", { name: /^FR, langue/ }).click();
    await page.getByRole("link", { name: "English" }).click();
    await page.waitForURL(`${origin}/en`);
    await expect.poll(() => page.title()).toBe("A journal of world recipes · Atlas Gourmand");
    expect(await page.evaluate(() => document.documentElement.lang)).toBe("en");
    const menu = page.getByRole("navigation", { name: "Main menu" });
    expect(await menu.getByRole("link", { name: "Map" }).count()).toBe(1);
    expect(await page.getByRole("link", { name: "Legal notice" }).count()).toBe(1);
    expect(problems).toEqual([]);
    await page.context().close();
  });

  it("shows an address the site doesn't serve inside the frame, in the page's language", async () => {
    const { page } = await open("/en/map");
    await page.evaluate(() =>
      (
        window as unknown as { __reactRouterDataRouter: { navigate: (to: string) => void } }
      ).__reactRouterDataRouter.navigate("/en/nowhere"),
    );
    await expect.poll(() => focused(page)).toBe("h1:Page not found");
    expect(await page.title()).toBe("Page not found · Atlas Gourmand");
    expect(await page.locator("header nav").count()).toBe(1);
    // The error page is no page of the menu: nothing says « current page ».
    expect(await page.locator('[aria-current="page"]').count()).toBe(0);
    await page.context().close();
  });

  it("downloads a page's data once, however long the pointer rested on its link", async () => {
    const { page } = await open("/fr");
    const data: string[] = [];
    page.on("request", (r) => {
      if (new URL(r.url()).pathname.endsWith(".data")) data.push(r.url().replace(origin, ""));
    });
    const legal = page.getByRole("link", { name: "Mentions légales" });
    await legal.hover();
    await page.waitForTimeout(300);
    await legal.click();
    await page.waitForURL(`${origin}/fr/mentions-legales`);
    await expect.poll(() => focused(page)).toBe("h1:Mentions légales");
    expect(data).toEqual(["/fr/mentions-legales.data"]);
    await page.context().close();
  });
});

/** The sheet framed on the world (#126), whose « Dans le carnet » names a published recipe. */
const CULANTRO = {
  fr: "/fr/encyclopedie/ingredients/coriandre-longue",
  en: "/en/encyclopedia/ingredients/culantro",
};

describe("the encyclopedia", () => {
  it("draws a sheet framed on the world from the shared outlines, fetched once hydrated", async () => {
    const { page, problems, violations } = await open(CULANTRO.fr);
    const asked: string[] = [];
    page.on("request", (r) => {
      if (r.url().includes("/assets/world-map-")) asked.push(r.url());
    });
    // The page carried none (`pnpm test:build`): the countries come with the file.
    await expect
      .poll(() => page.locator("main figure svg path[transform]").count())
      .toBeGreaterThan(100);
    // A client navigation to the other language draws them at once, and asks for nothing more.
    await page.getByRole("button", { name: /^FR, langue/ }).click();
    await page.getByRole("link", { name: "English" }).click();
    await page.waitForURL(`${origin}${CULANTRO.en}`);
    await expect
      .poll(() => page.locator("main figure svg path[transform]").count())
      .toBeGreaterThan(100);
    expect(asked).toEqual([]);
    expect(problems).toEqual([]);
    expect(violations).toEqual([]);
    await page.context().close();
  });

  it("keeps « Dans le carnet »'s layout through hydration at 1280 px", async () => {
    const mentions = (page: Page) =>
      page.locator('section[aria-labelledby="used-in"] a[href]').evaluateAll((links) =>
        links
          .map((a) => a.getBoundingClientRect())
          .filter((box) => box.width > 0)
          .map((box) => [box.x, box.y, box.width, box.height].map(Math.round)),
      );
    // As the prerender wrote it: no script.
    const bare = await browser.newContext({ viewport: WIDE, javaScriptEnabled: false });
    const before = await bare.newPage();
    await before.goto(origin + CULANTRO.fr, { waitUntil: "networkidle" });
    const drawn = await mentions(before);
    // The column at this width, not the strip: the region in view is no carousel.
    expect(drawn.length).toBeGreaterThan(0);
    const shown = await before
      .locator('section[aria-labelledby="used-in"] [role="region"]')
      .evaluateAll((regions) =>
        regions
          .filter((el) => el.getBoundingClientRect().width > 0)
          .map((el) => el.getAttribute("aria-roledescription")),
      );
    expect(shown).toEqual([null]);
    await bare.close();
    const { page, problems } = await open(CULANTRO.fr);
    expect(await mentions(page)).toEqual(drawn);
    expect(problems).toEqual([]);
    await page.context().close();
  });

  it("is answered with its ingredients' tab, which the menu leads to", async () => {
    const { page, problems } = await open("/fr/encyclopedie");
    expect(page.url()).toBe(`${origin}/fr/encyclopedie/ingredients`);
    await page.goto(`${origin}/fr`, { waitUntil: "networkidle" });
    await settled(page);
    await page
      .getByRole("navigation", { name: "Menu principal" })
      .getByRole("link", { name: "L'encyclopédie" })
      .click();
    await page.waitForURL(`${origin}/fr/encyclopedie/ingredients`);
    await expect.poll(() => focused(page)).toBe("h1:L'encyclopédie");
    expect(await page.title()).toBe("Ingrédients · L'encyclopédie · Atlas Gourmand");
    expect(problems).toEqual([]);
    await page.context().close();
  });

  it("leads from a tab to a sheet, the focus on its heading, and to it in the other language", async () => {
    const { page, problems, violations } = await open("/fr/encyclopedie/ustensiles");
    await page
      .locator("main")
      .getByRole("link", { name: /\bKrok\b/ })
      .click();
    await page.waitForURL(`${origin}/fr/encyclopedie/ustensiles/krok`);
    await expect.poll(() => focused(page)).toBe("h1:Krok");
    expect(await page.title()).toBe("Krok · L'encyclopédie · Atlas Gourmand");
    // The geography drew its countries from the outlines the page carried.
    expect(await page.locator("main figure svg path[transform]").count()).toBeGreaterThan(1);
    await page.getByRole("button", { name: /^FR, langue/ }).click();
    await page.getByRole("link", { name: "English" }).click();
    await page.waitForURL(`${origin}/en/encyclopedia/utensils/krok`);
    await expect.poll(() => focused(page)).toBe("h1:Krok");
    expect(problems).toEqual([]);
    expect(violations).toEqual([]);
    await page.context().close();
  });

  it("scrolls the gestures' tab to the section an anchor names, the anchor in ink", async () => {
    const { page, problems } = await open("/fr/encyclopedie/gestes");
    const anchors = page.getByRole("navigation", { name: "Aller à une action" });
    // The second action's: the page runs on long enough under it for its section to reach the top.
    const anchor = anchors.getByRole("link").nth(1);
    const name = (await anchor.innerText()).trim();
    await anchor.click();
    const section = page.getByRole("region", { name: new RegExp(`^${name}`) });
    await expect
      .poll(() => section.evaluate((el) => Math.round(el.getBoundingClientRect().top)))
      .toBeLessThan(300);
    await expect.poll(() => anchor.getAttribute("aria-current")).toBe("location");
    expect(problems).toEqual([]);
    await page.context().close();
  });
});

describe("the header's search (M05)", () => {
  /** Whether a face of this family has been loaded for the page's text. */
  const loaded = (page: Page, family: string) =>
    page.evaluate(
      (f) =>
        [...document.fonts].some((face) => face.family.includes(f) && face.status === "loaded"),
      family,
    );

  it("reads the search page's data on its first focus, suggests, and a pick opens the search filtered", async () => {
    const { page, problems, violations } = await open("/fr/mentions-legales");
    const asked: string[] = [];
    page.on("request", (r) => {
      if (r.url().endsWith("/fr/recherche.data")) asked.push(r.url());
    });
    // Nothing is asked for until the field is.
    await page.waitForTimeout(300);
    expect(asked).toEqual([]);
    expect(await loaded(page, "Noto Sans Lao")).toBe(false);
    await page.getByRole("button", { name: "Rechercher" }).click();
    // The field opened is a GET form to the search page, its words its `q`.
    const form = page.locator('header [role="search"] form');
    expect(await form.getAttribute("action")).toBe("/fr/recherche");
    expect((await form.getAttribute("method"))?.toLowerCase()).toBe("get");
    const field = page.locator('header [role="search"] input');
    await field.fill("laab");
    // Named once it holds words: an empty field opens the search as it is.
    await expect.poll(() => field.getAttribute("name")).toBe("q");
    const recipe = page.locator('header [role="search"] a[href="/fr/recettes/laab-moo"]');
    await expect.poll(() => recipe.count()).toBe(1);
    // A dish's own name, drawn with its script's face, which came with the suggestions.
    await expect.poll(() => loaded(page, "Noto Sans Lao")).toBe(true);
    expect(asked).toHaveLength(1);
    // A filter's suggestion is a link to the search with that filter ticked.
    await field.fill("porc");
    await page.locator('header [role="search"] a[href="/fr/recherche?with=pork"]').click();
    await page.waitForURL(`${origin}/fr/recherche?with=pork`);
    await expect.poll(() => focused(page)).toMatch(/^h1:/);
    expect(asked).toHaveLength(1);
    expect(problems).toEqual([]);
    expect(violations).toEqual([]);
    await page.context().close();
  });

  it("opens the search with the words typed on Enter", async () => {
    const { page, problems } = await open("/fr/carte");
    await page.getByRole("button", { name: "Rechercher" }).click();
    const field = page.locator('header [role="search"] input');
    await field.fill("fromage");
    await field.press("Enter");
    await page.waitForURL(`${origin}/fr/recherche?q=fromage`);
    expect(problems).toEqual([]);
    await page.context().close();
  });

  it("keeps the search page's sort, grouping and words from the header's field", async () => {
    // Written as `searchQuery` writes it: the facets, then the words, the sort and the grouping.
    const at = "/fr/recherche?course=main&q=laab&sort=quick&grouped=no";
    const { page, problems } = await open(at);
    // The page has read its address.
    await expect.poll(() => page.locator("main input[type=search]").inputValue()).toBe("laab");
    const before = await page.evaluate(() => history.length);
    await page.getByRole("button", { name: "Rechercher" }).click();
    const field = page.locator('header [role="search"] input');
    // Enter on an empty field opens the search as it is, the address replaced in place.
    await field.press("Enter");
    await page.waitForTimeout(300);
    expect(page.url()).toBe(`${origin}${at}`);
    expect(await page.evaluate(() => history.length)).toBe(before);
    await expect.poll(() => page.locator("main input[type=search]").inputValue()).toBe("laab");
    // A pick adds its filter, keeping the sort and the grouping; the field's words go.
    await page.getByRole("button", { name: "Rechercher" }).click();
    await field.fill("porc");
    const pick = page.locator('header [role="search"] a[href*="with=pork"]').first();
    const href = new URL((await pick.getAttribute("href"))!, origin);
    expect(href.searchParams.getAll("course")).toEqual(["main"]);
    expect(href.searchParams.get("sort")).toBe("quick");
    expect(href.searchParams.get("grouped")).toBe("no");
    expect(href.searchParams.get("q")).toBeNull();
    // The words searched as they are keep the selection, as Enter does.
    const free = new URL(
      (await page.locator('header [role="search"] a[href*="q=porc"]').last().getAttribute("href"))!,
      origin,
    );
    expect(free.searchParams.getAll("course")).toEqual(["main"]);
    expect(free.searchParams.get("sort")).toBe("quick");
    expect(problems).toEqual([]);
    await page.context().close();
  });

  it("has no magnifier on the cooking mode, nor on the 404 page", async () => {
    for (const path of ["/fr/recettes/laab-moo/en-cuisine", "/fr/nulle-part"]) {
      const { page } = await open(path);
      expect(await page.getByRole("button", { name: "Rechercher" }).count(), path).toBe(0);
      await page.context().close();
    }
  });
});

describe("the home's and a recipe's links (M05)", () => {
  it("searches from the home's field, and opens the map drawn there", async () => {
    const { page, problems, violations } = await open("/fr");
    // Its map draws the shared outlines once hydrated.
    await expect.poll(() => page.locator("main svg path[transform]").count()).toBeGreaterThan(100);
    await page.getByRole("searchbox", { name: "Rechercher une recette" }).fill("laab");
    await page.getByRole("button", { name: "Explorer" }).click();
    await page.waitForURL(`${origin}/fr/recherche?q=laab`);
    await page.goBack();
    await page.waitForURL(`${origin}/fr`);
    await page.locator('main a[href="/fr/carte"]').click();
    await page.waitForURL(`${origin}/fr/carte`);
    expect(problems).toEqual([]);
    expect(violations).toEqual([]);
    await page.context().close();
  });

  it("leads from a recipe's trail to its places, and from its waypoint to the map", async () => {
    const { page, problems } = await open("/fr/recettes/flamiche-au-maroilles");
    const crumbs = page.locator("main nav ol a");
    // Their words, not their small capitals.
    expect(await crumbs.allTextContents()).toEqual([
      "Accueil",
      "Explorer",
      "France",
      "Hauts-de-France",
      "Nord",
    ]);
    await crumbs.filter({ hasText: "Nord" }).click();
    await page.waitForURL(`${origin}/fr/explorer/france/hauts-de-france/nord`);
    await expect.poll(() => focused(page)).toBe("h1:Nord");
    await page.goBack();
    await page.waitForURL(`${origin}/fr/recettes/flamiche-au-maroilles`);
    // The waypoint opens the map on the department: its list holds the flamiche alone, and the
    // map's canonical stays the bare address.
    await page.locator('main a[href="/fr/carte?view=s%3AFR-59"]').click();
    await page.waitForURL(`${origin}/fr/carte?view=s%3AFR-59`);
    const rows = page.locator("main ul a[href^='/fr/recettes/']");
    await expect.poll(() => rows.count()).toBe(1);
    expect(await rows.first().getAttribute("href")).toBe("/fr/recettes/flamiche-au-maroilles");
    expect(await page.locator('link[rel="canonical"]').getAttribute("href")).toMatch(
      /\/fr\/carte$/,
    );
    // Opened at that address, after a reload, the same.
    await page.reload({ waitUntil: "networkidle" });
    await expect.poll(() => rows.count()).toBe(1);
    // The language menus keep the view: the keys are the same in both languages.
    await expect
      .poll(() => page.locator('header a[hreflang="en"]').first().getAttribute("href"))
      .toBe("/en/map?view=s%3AFR-59");
    // Back to the world in place: the address bare again, no entry in the history.
    const entries = await page.evaluate(() => window.history.length);
    await page.getByRole("button", { name: "Revenir au monde" }).click();
    await page.waitForURL(`${origin}/fr/carte`);
    await expect.poll(() => rows.count()).toBeGreaterThan(1);
    expect(await page.evaluate(() => window.history.length)).toBe(entries);
    expect(problems).toEqual([]);
    await page.context().close();
  });
});

describe("the search", () => {
  /** The cards' links: one per family shown. */
  const cards = (page: Page) =>
    page.locator('main a[href^="/fr/recettes/"], main a[href^="/en/recipes/"]').count();

  it("writes a filter in its address in place, keeps it through a reload and into English", async () => {
    const { page, problems, violations } = await open("/fr/recherche");
    const before = await cards(page);
    const entries = await page.evaluate(() => window.history.length);
    await page.getByRole("checkbox", { name: /^Plat\b/ }).check();
    await page.waitForURL(`${origin}/fr/recherche?course=main`);
    expect(await page.evaluate(() => window.history.length)).toBe(entries);
    expect(await cards(page)).toBeLessThanOrEqual(before);
    await page.reload({ waitUntil: "networkidle" });
    await settled(page);
    await expect.poll(() => page.getByRole("checkbox", { name: /^Plat\b/ }).isChecked()).toBe(true);
    await page.getByRole("button", { name: /^FR, langue/ }).click();
    await page.getByRole("link", { name: "English" }).click();
    await page.waitForURL(`${origin}/en/search?course=main`);
    await expect
      .poll(() => page.getByRole("checkbox", { name: /^Main course\b/ }).isChecked())
      .toBe(true);
    expect(problems).toEqual([]);
    expect(violations).toEqual([]);
    await page.context().close();
  });

  it("opens an address filtered: the words bring up a sheet and the recipes it cites", async () => {
    const culantro = searchPage("fr").data.sheets.find((s) => s.tile.id === "culantro")!;
    const { page, problems } = await open(
      `/fr/recherche?q=${encodeURIComponent(culantro.tile.name)}`,
    );
    const sheet = publishedSlugs().ingredients!.find((s) => s.id === "culantro")!;
    await expect
      .poll(() =>
        page.locator(`main a[href="/fr/encyclopedie/ingredients/${sheet.slugs.fr}"]`).count(),
      )
      .toBe(1);
    expect(await cards(page)).toBeGreaterThan(0);
    expect(await page.getByRole("searchbox", { name: "Rechercher" }).inputValue()).toBe(
      culantro.tile.name,
    );
    expect(problems).toEqual([]);
    await page.context().close();
  });

  it("is led to by a sheet's « Voir les N recettes », and lists them", async () => {
    const sheet = publishedSlugs().ingredients!.find((s) => s.id === "culantro")!;
    const data = sheetPage("ingredients", "fr", sheet.slugs.fr)!;
    const { page, problems } = await open(`/fr/encyclopedie/ingredients/${sheet.slugs.fr}`);
    await page.locator(`main a[href="${data.seeAll}"]`).click();
    await page.waitForURL(`${origin}${data.seeAll}`);
    await expect
      .poll(() => main(page))
      .toMatch(
        new RegExp(
          `(^|\\n)(${data.data.mentionCount} recettes? trouvées?|\\d+ plats? · ${data.data.mentionCount} recettes?)(\\n|$)`,
        ),
      );
    expect(problems).toEqual([]);
    await page.context().close();
  });

  it("reads « Ton carnet » from the device once hydrated: a stamped recipe's card says so", async () => {
    const { page, problems } = await open("/fr/recherche");
    expect(await main(page)).not.toContain("fait !");
    await page.evaluate(
      ([key, ids]) =>
        localStorage.setItem(
          key,
          JSON.stringify({
            cooked: ids.map((id) => ({ id, date: "2026-03-08" })),
            cookedTimes: {},
          }),
        ),
      [JOURNAL_KEY, PUBLISHED] as const,
    );
    await page.reload({ waitUntil: "networkidle" });
    await settled(page);
    await expect.poll(() => main(page)).toContain("fait !");
    expect(problems).toEqual([]);
    await page.context().close();
  });
});

describe("a preview", () => {
  /** A gesture a step of the laab moo cites: its word links its sheet and opens its card. */
  const SHEET = "/fr/encyclopedie/gestes/piler-au-mortier";
  const word = (page: Page) => page.locator(`main li a[href="${SHEET}"]`).first();
  const card = (page: Page) => page.getByRole("dialog", { name: "Aperçu : Piler au mortier" });

  it("opens on focus, takes Tab into its card, and goes back with Escape", async () => {
    const { page, problems, violations } = await open("/fr/recettes/laab-moo");
    await word(page).focus();
    await expect.poll(() => card(page).isVisible()).toBe(true);
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'))).toBe(
      true,
    );
    await page.keyboard.press("Escape");
    await expect.poll(() => card(page).isVisible()).toBe(false);
    expect(await word(page).evaluate((el) => el === document.activeElement)).toBe(true);
    expect(problems).toEqual([]);
    expect(violations).toEqual([]);
    await page.context().close();
  });

  it("opens on a tap, and leads to its sheet from the card, the focus on its heading", async () => {
    const { page, problems } = await open("/fr/recettes/laab-moo", { touch: true });
    await word(page).tap();
    await expect.poll(() => card(page).isVisible()).toBe(true);
    expect(page.url()).toBe(`${origin}/fr/recettes/laab-moo`);
    await card(page).getByRole("link").tap();
    await page.waitForURL(`${origin}${SHEET}`);
    await expect.poll(() => focused(page)).toBe("h1:Piler au mortier");
    expect(await page.title()).toBe("Piler au mortier · L'encyclopédie · Atlas Gourmand");
    expect(problems).toEqual([]);
    await page.context().close();
  });
});

describe("the accessible display", () => {
  it("is on <html> before the next page paints, and survives the navigations", async () => {
    const { page } = await open("/fr", { accessible: true });
    const atBody = () => page.evaluate(() => (window as unknown as { atBody: unknown }).atBody);
    expect(await atBody()).toEqual(["more", "off", "reduce", "off"]);
    expect(await page.locator("header button[aria-pressed]").getAttribute("aria-pressed")).toBe(
      "true",
    );
    await page.goto(`${origin}/en/explore`, { waitUntil: "networkidle" });
    expect(await atBody()).toEqual(["more", "off", "reduce", "off"]);
    await page
      .getByRole("navigation", { name: "Main menu" })
      .getByRole("link", { name: "Map" })
      .click();
    await page.waitForURL(`${origin}/en/map`);
    expect(await displayAttrs(page)).toEqual(["more", "off", "reduce", "off"]);
    await page.context().close();
  });
});

describe("a recipe", () => {
  it("follows the alternative picked into its steps, and the device keeps it", async () => {
    const { page, problems } = await open("/fr/recettes/laab-moo");
    expect(await main(page)).toContain("rectifier d'un trait de padaek");
    await page
      .getByRole("button", { name: /^Sans poisson :/ })
      .first()
      .click();
    await expect.poll(() => main(page)).toContain("Ajouter la sauce soja claire");
    expect(await main(page)).not.toContain("rectifier d'un trait de padaek");
    expect((await journal(page)).choices["laab-moo"]).toBeDefined();
    await page.reload({ waitUntil: "networkidle" });
    await settled(page);
    await expect.poll(() => main(page)).toContain("Ajouter la sauce soja claire");
    expect(problems).toEqual([]);
    await page.context().close();
  });

  it("strikes the stamp once, and the device keeps it with its date", async () => {
    const { page, problems } = await open("/fr/recettes/laab-moo", { now: "2026-03-08T12:00:00" });
    await page.getByRole("button", { name: "Tamponner mon carnet" }).click();
    await expect.poll(() => main(page)).toContain("goûtée le 8 mars 2026");
    expect(await page.getByRole("button", { name: "Tamponner mon carnet" }).count()).toBe(0);
    const kept = await journal(page);
    expect(kept.cooked).toEqual([{ id: "laab-moo", date: "2026-03-08" }]);
    expect(kept.cookedTimes).toEqual({ "laab-moo": 1 });
    await page.reload({ waitUntil: "networkidle" });
    await settled(page);
    await expect.poll(() => main(page)).toContain("goûtée le 8 mars 2026");
    expect(await page.getByRole("button", { name: "Tamponner mon carnet" }).count()).toBe(0);
    // Its sister has her own stamp to earn.
    await page.goto(`${origin}/fr/recettes/laab-kai`, { waitUntil: "networkidle" });
    await settled(page);
    expect(await page.getByRole("button", { name: "Tamponner mon carnet" }).count()).toBe(1);
    expect(problems).toEqual([]);
    await page.context().close();
  });

  it("leads to the same recipe in the other language, the choice and the stamp following", async () => {
    const { page, problems } = await open("/fr/recettes/laab-moo", { now: "2026-03-08T12:00:00" });
    await page
      .getByRole("button", { name: /^Sans poisson :/ })
      .first()
      .click();
    await page.getByRole("button", { name: "Tamponner mon carnet" }).click();
    await page.getByRole("button", { name: /^FR, langue/ }).click();
    await page.getByRole("link", { name: "English" }).click();
    await page.waitForURL(`${origin}/en/recipes/laab-moo`);
    // The dish's name is the same in both languages: the page's language says it has changed.
    await expect.poll(() => page.evaluate(() => document.documentElement.lang)).toBe("en");
    expect(await page.title()).toBe("Laab moo · Atlas Gourmand");
    await expect.poll(() => main(page)).toContain("adjust with a splash of soy sauce, until");
    // Once the prompt has left (a fifth of a second), in the page's language.
    await expect.poll(() => main(page)).toContain("tasted on March 8, 2026");
    expect(problems).toEqual([]);
    await page.context().close();
  });

  it("is marked cooked on the home once its stamp is struck", async () => {
    const { page, problems } = await open("/fr");
    const card = page.locator('main a[href="/fr/recettes/laab-moo"]');
    expect(await card.innerText()).not.toContain("fait !");
    await card.click();
    await page.waitForURL(`${origin}/fr/recettes/laab-moo`);
    await page.getByRole("button", { name: "Tamponner mon carnet" }).click();
    await page.getByRole("link", { name: "Atlas Gourmand" }).first().click();
    await page.waitForURL(`${origin}/fr`);
    await expect.poll(() => card.innerText()).toContain("fait !");
    await page.reload({ waitUntil: "networkidle" });
    await settled(page);
    await expect.poll(() => card.innerText()).toContain("fait !");
    expect(problems).toEqual([]);
    await page.context().close();
  });

  it("draws its own script with that script's face, opened or reached (#62)", async () => {
    /** Whether a face of this family has been loaded for the page's text. */
    const loaded = (page: Page, family: string) =>
      page.evaluate(
        (f) =>
          [...document.fonts].some((face) => face.family.includes(f) && face.status === "loaded"),
        family,
      );
    const opened = await open("/fr/recettes/laab-moo");
    await expect.poll(() => loaded(opened.page, "Noto Sans Lao")).toBe(true);
    expect(opened.problems).toEqual([]);
    await opened.page.context().close();
    // Reached by a client navigation from a page that writes no Lao: the home, which names the
    // laab moo in its own script under its card, brings its stylesheet along.
    const { page, problems } = await open("/fr/mentions-legales");
    expect(await loaded(page, "Noto Sans Lao")).toBe(false);
    await page.getByRole("link", { name: "Atlas Gourmand" }).first().click();
    await page.waitForURL(`${origin}/fr`);
    await expect.poll(() => loaded(page, "Noto Sans Lao")).toBe(true);
    expect(problems).toEqual([]);
    await page.context().close();
  });

  it("has no address while it isn't published, nor has its cooking mode", async () => {
    for (const path of ["/fr/recettes/tajine-mrouzia", "/fr/recettes/tajine-mrouzia/en-cuisine"]) {
      const { page, status } = await open(path);
      expect(status, path).toBe(404);
      await page.context().close();
    }
  });
});

describe("the cooking mode", () => {
  const RECIPE = "/fr/recettes/laab-moo";
  const COOK = "/fr/recettes/laab-moo/en-cuisine";
  /** The servings a portion stepper shows — the recipe page's or the cooking mode's. */
  const servings = (page: Page) =>
    page
      .getByRole("button", { name: "Moins", exact: true })
      .locator("xpath=following-sibling::span[1]")
      .innerText();
  /** The cooking session the device keeps for the laab moo. */
  const session = (page: Page) =>
    page.evaluate(
      (key) => JSON.parse(localStorage.getItem(key) ?? "null"),
      cookSessionKey("laab-moo"),
    );
  /** The cooking mode cooks the laab moo for six, its padaek swapped for light soy sauce. */
  const cooksTheChoice = async (page: Page) => {
    await expect.poll(() => servings(page)).toBe("6");
    await expect.poll(() => main(page)).toContain("sauce soja claire");
    expect(await main(page)).not.toContain("padaek");
  };

  it("cooks the alternative and the servings set on the recipe's page, from a bookmark too", async () => {
    const { page, problems, violations } = await open(RECIPE);
    await page
      .getByRole("button", { name: /^Sans poisson :/ })
      .first()
      .click();
    const more = page.getByRole("button", { name: "Plus", exact: true });
    await more.click();
    await more.click();
    expect(await servings(page)).toBe("6");
    expect((await session(page)).servings).toBe(6);
    // « Je cuisine »: the frame gives way to the cooking mode, its heading the dish — with its
    // own name, which the band writes under it.
    await page.getByRole("link", { name: "Je cuisine" }).click();
    await page.waitForURL(origin + COOK);
    await expect.poll(() => focused(page)).toBe("h1:Laab mooລາບໝູ · lāp mū");
    expect(await page.title()).toBe("Laab moo · Mode cuisine · Atlas Gourmand");
    expect(await page.locator("header, nav, footer").count()).toBe(0);
    await cooksTheChoice(page);
    // Reloaded, then opened from a bookmark: the device still has both.
    await page.reload({ waitUntil: "networkidle" });
    await settled(page);
    await cooksTheChoice(page);
    await page.goto(`${origin}/fr`, { waitUntil: "networkidle" });
    await page.goto(origin + COOK, { waitUntil: "networkidle" });
    await settled(page);
    await cooksTheChoice(page);
    // The servings changed here are the recipe page's too: the latest set wins.
    await page.getByRole("button", { name: "Moins", exact: true }).click();
    expect(await servings(page)).toBe("5");
    // Left from its tools bar, back to the recipe's page.
    await page.getByRole("button", { name: "Afficher les réglages" }).click();
    await page.getByRole("link", { name: "Quitter le mode cuisine" }).click();
    await page.waitForURL(origin + RECIPE);
    await expect.poll(() => focused(page)).toBe("h1:Laab moo");
    expect(await page.title()).toBe("Laab moo · Atlas Gourmand");
    expect(await page.getByRole("navigation", { name: "Menu principal" }).count()).toBe(1);
    await expect.poll(() => servings(page)).toBe("5");
    expect(await main(page)).toContain("Ajouter la sauce soja claire");
    expect(problems).toEqual([]);
    expect(violations).toEqual([]);
    await page.context().close();
  });

  it("keeps a timer running across a reload, asks to notify, and adjusts it in a dialog", async () => {
    const { page, problems, violations } = await open(COOK);
    // Headless Chromium says notifications are denied before anything is asked: the page is told
    // it may ask, as a browser's would, and what it asks is recorded.
    await page.addInitScript(() => {
      const asked = window as unknown as { notifyAsked?: boolean };
      Object.defineProperty(Notification, "permission", {
        configurable: true,
        get: () => (asked.notifyAsked ? "granted" : "default"),
      });
      Notification.requestPermission = () => {
        asked.notifyAsked = true;
        return Promise.resolve("granted");
      };
    });
    await page.reload({ waitUntil: "networkidle" });
    await settled(page);
    await page.getByRole("button", { name: "C'est parti" }).click();
    await page
      .getByRole("button", { name: /^Lancer le minuteur/ })
      .first()
      .click();
    // The first timer started, the banner asks whether a ringing one may notify.
    const ask = page
      .getByRole("status")
      .filter({ hasText: "Être prévenu quand un minuteur sonne" });
    await expect.poll(() => ask.isVisible()).toBe(true);
    await ask.getByRole("button", { name: "Oui, préviens-moi" }).click();
    await expect.poll(() => ask.count()).toBe(0);
    expect(await page.evaluate(() => Notification.permission)).toBe("granted");
    expect(Object.keys((await session(page)).timers)).toEqual(["0"]);
    const countdown = page.getByRole("button", { name: /^Ajuster le minuteur, / }).first();
    await page.reload({ waitUntil: "networkidle" });
    await settled(page);
    // Still running after the reload, a little less of it left.
    expect(await page.getByRole("button", { name: "Mettre en pause" }).count()).toBeGreaterThan(0);
    await expect.poll(() => countdown.getAttribute("aria-label")).not.toMatch(/25:00$/);
    // A tap on the countdown opens the dial in a dialog; « Annuler » puts it away.
    await countdown.click();
    const dialog = page.getByRole("dialog", { name: "Ajuster le minuteur" });
    await expect.poll(() => dialog.isVisible()).toBe(true);
    await dialog.getByRole("button", { name: "Annuler" }).click();
    expect(await dialog.count()).toBe(0);
    // The host lets the page keep the screen awake: headless Chromium refuses the lock itself,
    // but no permissions policy stands in the way — a policy that did would refuse it first.
    expect(
      await page.evaluate(() =>
        navigator.wakeLock.request("screen").then(
          (lock) => lock.release().then(() => "held"),
          (e: Error) => e.message,
        ),
      ),
    ).not.toMatch(/permissions policy/i);
    expect(problems).toEqual([]);
    expect(violations).toEqual([]);
    await page.context().close();
  });

  it("stamps the journal once every step is done, and the recipe's page shows it", async () => {
    const { page, problems, violations } = await open(COOK, { now: "2026-03-08T12:00:00" });
    await page.getByRole("button", { name: "C'est parti" }).click();
    const finish = page.getByRole("button", { name: "C'est fait" });
    while ((await finish.count()) > 0) await finish.click();
    await page.getByRole("button", { name: "Tamponner mon carnet" }).click();
    await expect.poll(() => main(page)).toContain("goûtée le 8 mars 2026");
    expect((await journal(page)).cooked).toEqual([{ id: "laab-moo", date: "2026-03-08" }]);
    // The way out once stamped, back to the recipe's page, which shows the stamp.
    await page
      .locator("main section")
      .getByRole("link", { name: "Quitter le mode cuisine" })
      .click();
    await page.waitForURL(origin + RECIPE);
    await expect.poll(() => focused(page)).toBe("h1:Laab moo");
    await expect.poll(() => main(page)).toContain("goûtée le 8 mars 2026");
    expect(await page.getByRole("button", { name: "Tamponner mon carnet" }).count()).toBe(0);
    expect(problems).toEqual([]);
    expect(violations).toEqual([]);
    await page.context().close();
  });
});

describe("the journal on the device (M06)", () => {
  it("keeps a stamp, a favorite, a preference and a label through a reload, without an account", async () => {
    const { page, problems, violations } = await open("/fr/recettes/laab-moo", {
      now: "2026-03-08T12:00:00",
    });
    await page.getByRole("button", { name: "Garder en favori" }).first().click();
    await page.getByRole("button", { name: "Tamponner mon carnet" }).click();
    // The first stamp earns « Premier départ »: it sticks at the foot of the page.
    const toast = page.getByRole("status").filter({ hasText: "Nouvelle étiquette" });
    await expect.poll(() => toast.innerText()).toContain("Premier départ");
    // The header's icon says a label waits to be seen.
    expect(
      await page
        .locator("header")
        .getByRole("button", { name: /^Ton carnet, 1 nouvelle étiquette/ })
        .count(),
    ).toBe(1);
    const kept = await journal(page);
    expect(kept.favorites).toEqual(["laab-moo"]);
    expect(kept.cooked).toEqual([{ id: "laab-moo", date: "2026-03-08" }]);
    // « La voir » opens « Tes étiquettes », which marks it seen.
    await toast.getByRole("button", { name: "La voir" }).click();
    await page.waitForURL(`${origin}/fr/carnet/etiquettes`);
    await expect.poll(async () => (await journal(page)).seenLabels).toEqual(["first-departure"]);
    // A preference, saved as it is touched.
    await page.goto(`${origin}/fr/carnet/preferences`, { waitUntil: "networkidle" });
    await settled(page);
    // The card's label covers its radio: a press anywhere on it picks it.
    await page
      .locator("label")
      .filter({ hasText: /^Végétarien/ })
      .click();
    await expect.poll(async () => (await journal(page)).prefs.regime).toBe("vegetarian");
    await page.reload({ waitUntil: "networkidle" });
    await settled(page);
    await expect
      .poll(() => page.getByRole("radio", { name: /^Végétarien/ }).isChecked())
      .toBe(true);
    // The journal's page reads it all back.
    await page.goto(`${origin}/fr/carnet`, { waitUntil: "networkidle" });
    await settled(page);
    await expect.poll(() => main(page)).toContain("Premier départ");
    expect(await main(page)).toContain("goûtée le 8 mars 2026");
    expect(await page.locator('main a[href="/fr/recettes/laab-moo"]').count()).toBeGreaterThan(0);
    expect(problems).toEqual([]);
    expect(violations).toEqual([]);
    await page.context().close();
  });

  it("follows a preference into a recipe, a sheet and the search", async () => {
    const stored = { prefs: { avoid: ["no-fish"], allergies: ["no-fish"], oven: "fan" } };
    const { page, problems, violations } = await open("/fr/recettes/laab-moo", { stored });
    // Never chosen on: it opens with what suits the profile, and says so.
    await expect.poll(() => main(page)).toContain("Adaptée à ton profil");
    expect(await main(page)).toContain("sauce soja claire");
    expect(await main(page)).not.toContain("rectifier d'un trait de padaek");
    // The way back to the journal's recipe.
    await page.getByRole("button", { name: "Voir la recette du carnet, sans adaptation" }).click();
    await expect.poll(() => main(page)).toContain("padaek");
    // A fan oven reads the temperatures lower.
    await page.goto(`${origin}/fr/recettes/pao-de-queijo`, { waitUntil: "networkidle" });
    await settled(page);
    await expect.poll(() => main(page)).toContain("160 °C, chaleur tournante");
    // A sheet names the allergen first.
    await page.goto(`${origin}/fr/encyclopedie/ingredients/padaek`, { waitUntil: "networkidle" });
    await settled(page);
    await expect
      .poll(() => page.getByRole("note").first().innerText())
      .toContain("Contient un de tes allergènes : poisson.");
    // Opened: it counts in the journal, for the labels.
    expect((await journal(page)).history.sheets).toEqual([
      expect.objectContaining({ tab: "ingredients", id: "padaek" }),
    ]);
    // The search ticks the allergy as a filter, in its address.
    await page.goto(`${origin}/fr/recherche`, { waitUntil: "networkidle" });
    await settled(page);
    await expect.poll(() => new URL(page.url()).search).toContain("no-fish");
    expect(problems).toEqual([]);
    expect(violations).toEqual([]);
    await page.context().close();
  });

  it("counts a recipe cooked again in the cooking mode, and the journal's page says how many times", async () => {
    const stored = {
      cooked: [{ id: "laab-moo", date: "2026-03-01" }],
      cookedTimes: { "laab-moo": 1 },
    };
    const { page, problems } = await open("/fr/recettes/laab-moo/en-cuisine", { stored });
    await page.getByRole("button", { name: "C'est parti" }).click();
    const finish = page.getByRole("button", { name: "C'est fait" });
    while ((await finish.count()) > 0) await finish.click();
    await expect.poll(async () => (await journal(page)).cookedTimes["laab-moo"]).toBe(2);
    // Its first day kept; a reload of the finished session counts nothing more.
    expect((await journal(page)).cooked).toEqual([{ id: "laab-moo", date: "2026-03-01" }]);
    await page.reload({ waitUntil: "networkidle" });
    await settled(page);
    expect((await journal(page)).cookedTimes["laab-moo"]).toBe(2);
    await page.goto(`${origin}/fr/carnet`, { waitUntil: "networkidle" });
    await settled(page);
    await expect.poll(() => main(page)).toContain("cuisinée 2 fois");
    expect(problems).toEqual([]);
    await page.context().close();
  });

  it("saves the image of a label shown up close", async () => {
    const stored = {
      cooked: [{ id: "laab-moo", date: "2026-03-01" }],
      cookedTimes: { "laab-moo": 1 },
    };
    const { page, problems } = await open("/fr/carnet/etiquettes", { stored });
    // The label earned is shown up close: its image is saved, never uploaded.
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Enregistrer l'image" }).click();
    expect((await download).suggestedFilename()).toBe("atlas-gourmand-premier-depart.png");
    expect(problems).toEqual([]);
    await page.context().close();
  });
});

describe("the basket (M07)", () => {
  /** The header's basket button: its name counts the lines. */
  const basketButton = (page: Page) =>
    page.locator('header button[aria-controls="ag-basket-drawer"]');
  /** The drawer, a modal dialog. */
  const drawer = (page: Page) => page.locator("dialog#ag-basket-drawer");

  it("pours a recipe, counts it, reads the drawer's words once, and keeps a check through a reload and into English", async () => {
    const { page, problems, violations } = await open("/fr/recettes/laab-moo");
    const asked: string[] = [];
    page.on("request", (r) => {
      if (r.url().endsWith("/courses.data") || r.url().endsWith("/shopping.data"))
        asked.push(new URL(r.url()).pathname);
    });
    expect(await basketButton(page).getAttribute("aria-label")).toBe("Liste de courses, vide");
    await page.getByRole("button", { name: /^Mettre ces \d+ ingrédients dans la liste$/ }).click();
    await expect.poll(() => basketButton(page).getAttribute("aria-label")).toMatch(/lignes$/);
    await page.getByRole("button", { name: "Dans ta liste de courses" }).waitFor();
    // The journal keeps refs, amounts and keys — never a word (#196) — and the history the pour.
    const kept = await journal(page);
    expect(kept.basket.length).toBeGreaterThan(0);
    for (const line of kept.basket) {
      expect(Object.keys(line).sort()).toEqual(["amounts", "notes", "ref"]);
      for (const note of line.notes) expect(note).toMatch(/^laab-moo:[a-z0-9-]+:[a-z0-9-]+$/);
    }
    expect(kept.history.filled).toEqual([{ recipe: "laab-moo", date: expect.any(String) }]);
    // The drawer reads the shopping page's data on its first opening, and once.
    await basketButton(page).click();
    await drawer(page).getByRole("checkbox").first().waitFor({ state: "attached" });
    await page.getByRole("button", { name: "Fermer la liste" }).click();
    await basketButton(page).click();
    expect(asked).toEqual(["/fr/courses.data"]);
    await drawer(page).locator("li label").first().click();
    await expect.poll(async () => (await journal(page)).checked).toEqual([kept.basket[0].ref]);
    // « Faire les courses » leads to the shopping page, the drawer put away.
    await drawer(page)
      .getByRole("link", { name: /Faire les courses/ })
      .click();
    await page.waitForURL(`${origin}/fr/courses`);
    expect(await drawer(page).evaluate((d: HTMLDialogElement) => d.open)).toBe(false);
    // Through a reload, the check stays; in English, the same lines in English words.
    await page.goto(`${origin}/en/recipes/laab-moo`, { waitUntil: "networkidle" });
    await settled(page);
    await basketButton(page).click();
    const en = drawer(page).getByRole("checkbox").first();
    await en.waitFor({ state: "attached" });
    expect(await en.isChecked()).toBe(true);
    expect(await drawer(page).innerText()).toContain("Shopping list");
    // The drawer's read, the shopping page's own navigation, then the drawer's English read.
    expect(asked).toEqual(["/fr/courses.data", "/fr/courses.data", "/en/shopping.data"]);
    expect(problems).toEqual([]);
    expect(violations).toEqual([]);
    await page.context().close();
  });

  it("unchecks a line a recipe pours into again, holding only what that pour adds (#226)", async () => {
    const { page, problems } = await open("/fr/recettes/laab-moo", {
      stored: {
        basket: [
          { ref: "pork", amounts: [{ qty: 500, unit: "g" }], notes: [] },
          { ref: "shallot", amounts: [{ qty: 3, unit: "" }], notes: [] },
        ],
        checked: ["pork"],
      },
    });
    await page.getByRole("button", { name: /^Mettre ces \d+ ingrédients dans la liste$/ }).click();
    await expect.poll(async () => (await journal(page)).checked).toEqual([]);
    const line = async (ref: string) =>
      (await journal(page)).basket.find((l: { ref: string }) => l.ref === ref);
    // The pork bought holds this pour alone, its key with it; the shallots, unchecked, sum.
    expect(await line("pork")).toEqual({
      ref: "pork",
      amounts: [{ qty: 500, unit: "g" }],
      notes: expect.arrayContaining([expect.stringMatching(/^laab-moo:/)]),
    });
    expect((await line("shallot")).amounts).toEqual([{ qty: 6, unit: "" }]);
    expect(problems).toEqual([]);
    await page.context().close();
  });

  it("adds a foodstuff from a sheet's form, summed with what was there", async () => {
    const { page, problems } = await open(CULANTRO.fr);
    await page.getByRole("button", { name: "Ajouter à ta liste" }).click();
    await page.getByRole("button", { name: "Ajouter à ta liste" }).click();
    await expect
      .poll(async () =>
        (await journal(page))?.basket.find((l: { ref: string }) => l.ref === "culantro"),
      )
      .toBeTruthy();
    const line = (await journal(page)).basket.find((l: { ref: string }) => l.ref === "culantro");
    expect(line.amounts.length).toBe(1);
    // Two adds sum; the sheet records nothing in the history.
    const sheetQty = (await journal(page)).basket[0].amounts[0].qty;
    expect(sheetQty).toBeGreaterThan(1);
    expect((await journal(page)).history.filled).toEqual([]);
    expect(await basketButton(page).getAttribute("aria-label")).toBe("Liste de courses, 1 ligne");
    expect(problems).toEqual([]);
    await page.context().close();
  });
});

describe("the shopping page (M07)", () => {
  const BASKET = [
    { ref: "lime", amounts: [{ qty: 8, unit: "" }], notes: [] },
    { ref: "cilantro", amounts: [{ qty: 1, unit: "bunch" }], notes: [] },
  ];

  it("opens in the preferences' store, arranges a store through a reload, and checks the list to its end", async () => {
    const { page, problems, violations } = await open("/fr/courses", {
      stored: { basket: BASKET, prefs: { store: "market" } },
    });
    expect(await page.getByRole("radio", { name: "Le marché du samedi" }).isChecked()).toBe(true);
    // Arranging the supermarket: produce sent down once, kept through a reload.
    await page.getByRole("radio", { name: "Mon supermarché" }).check({ force: true });
    await page.getByRole("button", { name: "Ranger mes rayons" }).click();
    await page.getByRole("button", { name: "Descendre Fruits et légumes" }).click();
    await expect
      .poll(async () => (await journal(page))?.layouts?.supermarket?.order?.slice(0, 2))
      .toEqual(["bakery", "produce"]);
    expect((await journal(page)).history.arranged).toEqual(expect.any(String));
    await page.reload({ waitUntil: "networkidle" });
    await settled(page);
    // The picked store held for the visit only: the list opens in the preferences' again.
    expect(await page.getByRole("radio", { name: "Le marché du samedi" }).isChecked()).toBe(true);
    expect((await journal(page)).layouts.supermarket.order.slice(0, 2)).toEqual([
      "bakery",
      "produce",
    ]);
    // Every line checked: the list is done, and « Liste bouclée » comes.
    // A fully checked aisle folds away: each box left is checked in turn.
    const left = page.locator('main input[type="checkbox"]:not(:checked)');
    while ((await left.count()) > 0) await left.first().evaluate((el: HTMLElement) => el.click());
    await expect.poll(async () => (await journal(page)).history.listsDone.length).toBe(1);
    expect((await journal(page)).history.listsDone[0].store).toBe("market");
    await expect.poll(() => page.getByText("Liste bouclée").count()).toBeGreaterThan(0);
    expect(problems).toEqual([]);
    expect(violations).toEqual([]);
    await page.context().close();
  });

  it("keeps the store picked for the visit, through another page, the drawer's checks recorded under it (#225)", async () => {
    const { page, problems } = await open("/fr/courses", { stored: { basket: BASKET } });
    await page.getByRole("radio", { name: "Le marché du samedi" }).check({ force: true });
    // Another page, reached by a client navigation: the drawer checks the list to its end there.
    await page.locator('header a[href="/fr"]').first().click();
    await page.waitForURL(`${origin}/fr`);
    await page.locator('header button[aria-controls="ag-basket-drawer"]').click();
    const dialog = page.locator("dialog#ag-basket-drawer");
    await dialog.getByRole("checkbox").first().waitFor({ state: "attached" });
    const left = dialog.locator('input[type="checkbox"]:not(:checked)');
    while ((await left.count()) > 0) await left.first().evaluate((el: HTMLElement) => el.click());
    await expect.poll(async () => (await journal(page)).history.listsDone.length).toBe(1);
    expect((await journal(page)).history.listsDone[0].store).toBe("market");
    // Back on the shopping page, the list is still walked through the market.
    await dialog.getByRole("link", { name: /Faire les courses/ }).click();
    await page.waitForURL(`${origin}/fr/courses`);
    expect(await page.getByRole("radio", { name: "Le marché du samedi" }).isChecked()).toBe(true);
    expect((await journal(page)).prefs.store).not.toBe("market");
    expect(problems).toEqual([]);
    await page.context().close();
  });

  it("copies what is left where the page has no Web Share, in the store's words", async () => {
    const { page, problems } = await open("/fr/courses", {
      stored: { basket: BASKET, checked: ["cilantro"] },
    });
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"], { origin });
    await page.evaluate(() => {
      delete (Navigator.prototype as { share?: unknown }).share;
    });
    await page.getByRole("button", { name: "Partager la liste" }).click();
    await expect
      .poll(() => page.getByRole("status").filter({ hasText: "Liste copiée" }).count())
      .toBe(1);
    const text = await page.evaluate(() => navigator.clipboard.readText());
    expect(text.split("\n")[0]).toBe("Liste de courses · Mon supermarché");
    expect(text).toContain("8 citrons verts");
    // A checked line isn't left to buy.
    expect(text).not.toMatch(/coriandre/i);
    expect(problems).toEqual([]);
    await page.context().close();
  });
});

describe("the content security policy", () => {
  it("refuses a script the build didn't hash, and says so", async () => {
    const { page, violations } = await open("/fr");
    const ran = await page.evaluate(() => {
      const script = document.createElement("script");
      script.textContent = "window.injected = true";
      document.head.append(script);
      return (window as unknown as { injected?: boolean }).injected ?? false;
    });
    expect(ran).toBe(false);
    await expect.poll(() => violations).toEqual([expect.stringMatching(/script-src-elem/)]);
    await page.context().close();
  });
});

describe("a page opened before a release", () => {
  it("reloads when the module a client navigation asks for is gone", async () => {
    const { page } = await open("/fr");
    // What the host answers once a release has removed the map's route module: its 404 page.
    await page.route(
      /\/assets\/map-[^/]+\.js$/,
      (route) => route.fulfill({ status: 404, contentType: "text/html", body: "" }),
      { times: 1 },
    );
    await page.evaluate(() => ((window as unknown as { before: boolean }).before = true));
    const reloaded = page.waitForEvent("load");
    await page
      .getByRole("navigation", { name: "Menu principal" })
      .getByRole("link", { name: "Carte" })
      .click();
    await reloaded;
    // React Router reloads the page it was on, which now asks for the release's modules: the
    // next click goes through.
    expect(await page.evaluate(() => "before" in window)).toBe(false);
    expect(page.url()).toBe(`${origin}/fr`);
    await settled(page);
    await page
      .getByRole("navigation", { name: "Menu principal" })
      .getByRole("link", { name: "Carte" })
      .click();
    await page.waitForURL(`${origin}/fr/carte`);
    await expect.poll(() => focused(page)).toBe("h1:La carte du carnet");
    await page.context().close();
  });
});

describe("the conversions page (M07)", () => {
  it("converts, recording the system a conversion went through, and follows the reader's oven", async () => {
    const { page, problems, violations } = await open("/fr/conversions");
    // Its tables were prerendered: they are there before anything is typed.
    expect(await page.locator("main table").count()).toBe(6);
    expect((await journal(page))?.history?.conversions?.us).toBeUndefined();
    // Toward a US cup: the result shows, and the journal records the US, once, dated.
    await page.getByLabel("Vers", { exact: true }).selectOption("us-cup");
    await expect
      .poll(async () => (await journal(page))?.history?.conversions?.us)
      .toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect((await journal(page))?.history?.conversions?.uk).toBeUndefined();
    // A temperature: the reader's oven decides « chaleur tournante » — a fan oven by default,
    // a conventional one once the preferences say so.
    const fan = page.getByRole("checkbox", { name: /chaleur tournante/ });
    await page.getByLabel("De", { exact: true }).selectOption("celsius");
    await expect.poll(() => fan.isChecked()).toBe(true);
    await page.evaluate((key) => {
      const j = JSON.parse(localStorage.getItem(key) ?? "{}");
      localStorage.setItem(
        key,
        JSON.stringify({ ...j, prefs: { ...j.prefs, oven: "conventional" } }),
      );
    }, JOURNAL_KEY);
    await page.reload({ waitUntil: "networkidle" });
    await page.getByLabel("De", { exact: true }).selectOption("celsius");
    await expect.poll(() => fan.isChecked()).toBe(false);
    expect(problems).toEqual([]);
    expect(violations).toEqual([]);
    await page.context().close();
  });

  it("is where a recipe's kit leads", async () => {
    const { page, problems } = await open("/fr/recettes/laab-moo");
    await page.locator('main a[href="/fr/conversions"]').click();
    await page.waitForURL(`${origin}/fr/conversions`);
    await expect.poll(() => focused(page)).toMatch(/^h1:/);
    expect(problems).toEqual([]);
    await page.context().close();
  });
});

describe("the map and explore (M05)", () => {
  it("draws its outlines once hydrated, zooms on a pin, picks a recipe's row, and its row leads there", async () => {
    const { page, problems, violations, files } = await open("/fr/carte");
    // The page carried none (`pnpm test:build`): the countries come with the shared file.
    await expect.poll(() => page.locator("main svg path[transform]").count()).toBeGreaterThan(100);
    const heading = page.locator("main h2").first();
    expect(await heading.innerText()).toMatch(/recettes au carnet$/);
    // A country's pin goes one rung down: the list says what the view holds.
    await page.locator("main button[data-side]", { hasText: "Brésil" }).first().click();
    await expect.poll(() => heading.innerText()).toMatch(/par ici$/);
    // Down the rungs until a pin stands for one recipe: it picks its row. Two recipes of one
    // town lie under one another: the last pin drawn is the one on top.
    const picked = page.locator("main ul a[data-on]");
    for (let i = 0; i < 4 && (await picked.count()) === 0; i++)
      await page.locator("main button[data-side]").last().click();
    await expect.poll(() => picked.count()).toBe(1);
    const href = await picked.getAttribute("href");
    expect(href).toMatch(/^\/fr\/recettes\//);
    await picked.click();
    await page.waitForURL(origin + href);
    // Each file came once, from the first load on: the outlines, and the subdivisions the map
    // asks for once it is in a country, whichever.
    expect(files.filter((f) => f.startsWith("world-map-"))).toHaveLength(1);
    expect(files.filter((f) => f.startsWith("subdivisions-"))).toHaveLength(1);
    expect(problems).toEqual([]);
    expect(violations).toEqual([]);
    await page.context().close();
  });

  it("walks a detailed country down to its department, its boundaries from the shared file", async () => {
    const { page, problems, violations, files } = await open("/fr/carte");
    const pin = (label: string) =>
      page.locator("main button[data-side]", { hasText: label }).first();
    await expect.poll(() => page.locator("main svg path[transform]").count()).toBeGreaterThan(100);
    // The world, then Europe: France's pin goes down one rung each time — each click waits for
    // the rung it opens, so none lands on a pin the map has just taken away.
    const heading = page.locator("main h2").first();
    await pin("France").click();
    await expect.poll(() => heading.innerText()).toMatch(/par ici$/);
    await pin("France").click();
    await expect.poll(() => pin("Hauts-de-France").count()).toBe(1);
    // In the country, its regions' and departments' boundaries, from the subdivisions' file.
    const boundaries = page.locator("main svg g[clip-path] path");
    await expect.poll(() => boundaries.count()).toBeGreaterThan(0);
    await pin("Hauts-de-France").click();
    await expect.poll(() => pin("Nord").count()).toBe(1);
    await pin("Nord").click();
    await expect.poll(() => pin("Flamiche").count()).toBe(1);
    // The department's pin is the flamiche's: it picks its row.
    await pin("Flamiche").click();
    const picked = page.locator("main ul a[data-on]");
    await expect.poll(() => picked.getAttribute("href")).toBe("/fr/recettes/flamiche-au-maroilles");
    expect(files.filter((f) => f.startsWith("world-map-"))).toHaveLength(1);
    expect(files.filter((f) => f.startsWith("subdivisions-"))).toHaveLength(1);
    expect(problems).toEqual([]);
    expect(violations).toEqual([]);
    await page.context().close();
  });

  it("draws the search's « Pays et région » map at once after the map, asking for nothing more", async () => {
    const { page, problems, files } = await open("/fr/carte");
    await expect.poll(() => page.locator("main svg path[transform]").count()).toBeGreaterThan(100);
    // To the search by a client navigation: the header's field and its « Recherche avancée ».
    await page.getByRole("button", { name: "Rechercher" }).click();
    await page.locator('header [role="search"] input').focus();
    await page.locator('header [role="search"] a[href="/fr/recherche"]').click();
    await page.waitForURL(`${origin}/fr/recherche`);
    // Its vignette draws the world from the registry the map filled.
    await expect.poll(() => page.locator("main svg path[transform]").count()).toBeGreaterThan(100);
    expect(files.filter((f) => f.startsWith("world-map-"))).toHaveLength(1);
    expect(problems).toEqual([]);
    await page.context().close();
  });

  it("shows a country explored once one of its recipes is stamped", async () => {
    const { page, problems } = await open("/fr/explorer");
    // Its name, after its stamp once explored (the stamp is read as the country too).
    const laos = page.locator("main").getByText("Laos", { exact: true }).last().locator("..");
    await expect.poll(() => laos.innerText()).toContain("à explorer");
    await page.evaluate(
      (key) =>
        localStorage.setItem(
          key,
          JSON.stringify({ cooked: [{ id: "laab-moo", date: "2026-03-08" }] }),
        ),
      JOURNAL_KEY,
    );
    await page.reload({ waitUntil: "networkidle" });
    await settled(page);
    await expect.poll(() => laos.innerText()).toContain("1 recette goûtée");
    expect(problems).toEqual([]);
    await page.context().close();
  });
});

describe("accounts, against the local API (M06)", () => {
  const PASSWORD = "trois-graines-de-cumin";
  /** The copy of the account's journal the device keeps, signed in. */
  const copy = (page: Page) =>
    page.evaluate(() => JSON.parse(localStorage.getItem("atlas-gourmand:account") ?? "null"));
  /** The last link the API « mailed » to an address (`GET /dev/outbox`). */
  async function linkTo(email: string): Promise<string> {
    let link: string | undefined | null;
    await expect
      .poll(async () => (link = (await outbox()).filter((m) => m.to === email).pop()?.link))
      .toBeTruthy();
    return link!;
  }
  async function signIn(page: Page, email: string) {
    await page.getByLabel("Adresse e-mail").fill(email);
    await page.getByLabel("Mot de passe", { exact: true }).fill(PASSWORD);
    await page.getByRole("button", { name: "Se connecter" }).click();
  }

  it("signs up, follows the outbox's link, lands signed in with the device's journal merged, then signs out and in again", async () => {
    const email = `lou.${Date.now()}@example.test`;
    const { page, problems, violations } = await open("/fr/inscription", {
      stored: {
        cooked: [{ id: "laab-ngua", date: "2026-12-01" }],
        cookedTimes: { "laab-ngua": 1 },
        favorites: ["laab-moo"],
      },
    });
    await page.getByLabel("Ton prénom ou ton pseudo").fill("Lou");
    await page.getByLabel("Adresse e-mail").fill(email);
    await page.getByLabel("Mot de passe", { exact: true }).fill(PASSWORD);
    await page.getByRole("button", { name: "Créer ton carnet" }).click();
    await page.getByRole("heading", { name: "Regarde ta boîte" }).waitFor();
    // No session before the address is confirmed: the link waits in the outbox.
    const link = await linkTo(email);
    expect(link).toMatch(`${origin}/fr/connexion/confirmation?user=`);
    await page.goto(link, { waitUntil: "networkidle" });
    await page.waitForURL(`${origin}/fr/carnet`);
    // The device's stamp joined the account, the banner says so, the device keeps nothing of its own.
    await expect
      .poll(() => page.getByRole("status").filter({ hasText: "Bienvenue, Lou" }).innerText())
      .toContain("1 tampon");
    expect(await journal(page)).toBeNull();
    const kept = await copy(page);
    expect(kept.account.email).toBe(email);
    expect(kept.journal.cooked).toEqual([{ id: "laab-ngua", date: "2026-12-01" }]);
    expect(kept.journal.favorites).toEqual(["laab-moo"]);
    // The header's journal menu names the reader, and signs out.
    await page
      .locator("header")
      .getByRole("button", { name: /^Ton carnet, Lou/ })
      .click();
    await page.getByRole("button", { name: "Se déconnecter" }).click();
    await expect
      .poll(() => page.getByRole("status").filter({ hasText: "Session fermée" }).count())
      .toBe(1);
    expect(await copy(page)).toBeNull();
    // Signed out, the device starts an empty journal.
    await page.goto(`${origin}/fr/carnet`, { waitUntil: "networkidle" });
    await settled(page);
    expect(await main(page)).not.toContain("Laab ngua");
    // Signing in again brings the account's journal back, from the API.
    await page.goto(`${origin}/fr/connexion`, { waitUntil: "networkidle" });
    await settled(page);
    await signIn(page, email);
    await page.waitForURL(`${origin}/fr/carnet`);
    await expect.poll(async () => (await copy(page))?.journal.cooked.length).toBe(1);
    await expect.poll(() => main(page)).toContain("Laab ngua");
    expect(problems).toEqual([]);
    expect(violations).toEqual([]);
    await page.context().close();
  });

  it("checks a form that sends an email for robots, once it is sent: a proof a call, the box only in doubt (ADR 0022)", async () => {
    const { page, problems, violations } = await open("/fr/connexion");
    // The sign-up's policy alone allows Cloudflare: a link opens it as a new document.
    await page.getByRole("link", { name: "Crée le tien" }).click();
    await page.waitForURL(`${origin}/fr/inscription`);
    await settled(page);
    await page.getByLabel("Ton prénom ou ton pseudo").fill("Ana");
    await page.getByLabel("Adresse e-mail").fill(`ana.${Date.now()}@example.test`);
    await page.getByLabel("Mot de passe", { exact: true }).fill(PASSWORD);
    expect(await page.locator('script[src*="cloudflare"]').count()).toBe(0);
    const proofOf = async (path: string, act: () => Promise<void>) => {
      const [request] = await Promise.all([
        page.waitForRequest((r) => r.url().endsWith(path) && r.method() === "POST"),
        act(),
      ]);
      return request.headerValue("x-turnstile");
    };
    const signUp = () => page.getByRole("button", { name: "Créer ton carnet" }).click();
    expect(await proofOf("/auth/sign-up", signUp)).toBe("sign-up-proof-1");
    await page.getByRole("heading", { name: "Regarde ta boîte" }).waitFor();
    // In doubt, the page asks for a gesture and says so; the call follows on its own.
    await page.evaluate(() => ((window as unknown as { doubt: boolean }).doubt = true));
    const box = page.getByRole("checkbox", { name: "Turnstile, fr" });
    expect(
      await proofOf("/auth/resend-confirmation", async () => {
        await page.getByRole("button", { name: "Renvoyer le lien" }).click();
        await page.getByText("Coche la case pour confirmer que tu n'es pas un robot").waitFor();
        await box.check();
      }),
    ).toBe("resend-confirmation-proof-2");
    await expect.poll(() => page.getByText("Coche la case").count()).toBe(0);
    expect(problems).toEqual([]);
    expect(violations).toEqual([]);
    await page.context().close();
  });

  it("says why a form can't be sent when a blocker keeps the check from loading, and calls nothing but the API's wake-up", async () => {
    const { page } = await open("/en/sign-in/password");
    await page.route("https://challenges.cloudflare.com/**", (route) => route.abort());
    const called: string[] = [];
    page.on("request", (r) => {
      if (r.url().startsWith(API_ORIGIN)) called.push(r.url());
    });
    await page.getByLabel("Email address").fill("ana@example.test");
    await page.getByRole("button", { name: "Get the link" }).click();
    await page.getByText("The check against robots couldn’t load.").waitFor();
    expect(called).toEqual([`${API_ORIGIN}/wake`]);
    await page.context().close();
  });

  it("wakes the API once, at the reader's first gesture on a sign-in page, never at its display (ADR 0020)", async () => {
    const before = woken.length;
    const { page, problems } = await open("/fr/connexion");
    expect(woken).toHaveLength(before);
    await page.getByLabel("Adresse e-mail").focus();
    await expect.poll(() => woken.length).toBe(before + 1);
    await page.getByLabel("Mot de passe", { exact: true }).focus();
    await settled(page);
    expect(woken).toHaveLength(before + 1);
    expect(problems).toEqual([]);
    await page.context().close();
  });

  it("says why a sign-in with Google came back without a session, once, and takes it out of the address", async () => {
    const { page, problems } = await open("/fr/connexion?error=google&return=%2Ffr%2Fcarnet");
    const said = page.getByRole("main").getByText("Google n'a pas pu ouvrir ton carnet.");
    await expect.poll(() => said.count()).toBe(1);
    // The error leaves the address; where the sign-in goes back to stays.
    expect(new URL(page.url()).search).toBe("?return=%2Ffr%2Fcarnet");
    await page.reload({ waitUntil: "networkidle" });
    await settled(page);
    expect(await said.count()).toBe(0);
    // In English, Google not offered here; a value the API never writes says nothing.
    await page.goto(`${origin}/en/sign-in?error=google-unavailable`, { waitUntil: "networkidle" });
    await expect
      .poll(() =>
        page.getByRole("main").getByText("Signing in with Google isn’t possible right now").count(),
      )
      .toBe(1);
    expect(new URL(page.url()).search).toBe("");
    await page.goto(`${origin}/en/sign-in?error=whatever`, { waitUntil: "networkidle" });
    await settled(page);
    expect(await page.getByRole("main").getByRole("alert").count()).toBe(0);
    expect(problems).toEqual([]);
    await page.context().close();
  });

  it("writes to the account once signed in, and sends a session that ran out to sign in, then back", async () => {
    const email = `sam.${Date.now()}@example.test`;
    const { page, problems } = await open("/fr/inscription");
    await page.getByLabel("Ton prénom ou ton pseudo").fill("Sam");
    await page.getByLabel("Adresse e-mail").fill(email);
    await page.getByLabel("Mot de passe", { exact: true }).fill(PASSWORD);
    await page.getByRole("button", { name: "Créer ton carnet" }).click();
    await page.getByRole("heading", { name: "Regarde ta boîte" }).waitFor();
    await page.goto(await linkTo(email), { waitUntil: "networkidle" });
    await page.waitForURL(`${origin}/fr/carnet`);
    // A favorite kept signed in goes to the account: read back from the API after a reload.
    await page.goto(`${origin}/fr/recettes/laab-moo`, { waitUntil: "networkidle" });
    await settled(page);
    await page.getByRole("button", { name: "Garder en favori" }).first().click();
    await expect.poll(async () => (await copy(page)).journal.favorites).toEqual(["laab-moo"]);
    await page.evaluate(() => localStorage.removeItem("atlas-gourmand:account"));
    await page.goto(`${origin}/fr/connexion`, { waitUntil: "networkidle" });
    await settled(page);
    await signIn(page, email);
    await page.waitForURL(`${origin}/fr/carnet`);
    await expect.poll(async () => (await copy(page))?.journal.favorites).toEqual(["laab-moo"]);
    // Linking Google refused, the session too old (the API's return): signing in again, and back.
    await page.goto(`${origin}/fr/carnet/compte?error=reauthenticate`, {
      waitUntil: "networkidle",
    });
    await settled(page);
    await page.getByText("Pour lier Google, connecte-toi à nouveau").waitFor();
    expect(page.url()).toBe(`${origin}/fr/carnet/compte`);
    await page.getByRole("link", { name: "Se connecter à nouveau" }).click();
    await signIn(page, email);
    await page.waitForURL(`${origin}/fr/carnet/compte`);
    expect(await page.getByText("Pour lier Google").count()).toBe(0);
    // The session runs out (its cookie gone): the next page sends the reader to sign in…
    await page.context().clearCookies();
    await page.goto(`${origin}/fr/recettes/laab-moo`, { waitUntil: "networkidle" });
    await page.waitForURL(/\/fr\/connexion\?expired=1&return=/);
    await expect.poll(() => page.getByText("Ta session a pris fin.").count()).toBe(1);
    expect(await copy(page)).toBeNull();
    // …and back where they were.
    await signIn(page, email);
    await page.waitForURL(`${origin}/fr/recettes/laab-moo`);
    // The browser says the 401 that told the session ran out: the one problem expected.
    expect(problems.filter((p) => !p.includes("status of 401"))).toEqual([]);
    expect(problems.filter((p) => p.includes("status of 401"))).toHaveLength(1);
    await page.context().close();
  });

  it("writes the basket to the account once signed in, and reads it back from the API (M07)", async () => {
    const email = `noa.${Date.now()}@example.test`;
    const { page, problems } = await open("/fr/inscription");
    await page.getByLabel("Ton prénom ou ton pseudo").fill("Noa");
    await page.getByLabel("Adresse e-mail").fill(email);
    await page.getByLabel("Mot de passe", { exact: true }).fill(PASSWORD);
    await page.getByRole("button", { name: "Créer ton carnet" }).click();
    await page.getByRole("heading", { name: "Regarde ta boîte" }).waitFor();
    await page.goto(await linkTo(email), { waitUntil: "networkidle" });
    await page.waitForURL(`${origin}/fr/carnet`);
    await page.goto(`${origin}/fr/recettes/laab-moo`, { waitUntil: "networkidle" });
    await settled(page);
    await page.getByRole("button", { name: /^Mettre ces \d+ ingrédients dans la liste$/ }).click();
    await expect.poll(async () => (await copy(page))?.journal.basket.length).toBeGreaterThan(0);
    const poured = (await copy(page)).journal.basket;
    // Its copy gone, the account's basket comes back from the API, refs and keys as written.
    await page.evaluate(() => localStorage.removeItem("atlas-gourmand:account"));
    await page.goto(`${origin}/fr/connexion`, { waitUntil: "networkidle" });
    await settled(page);
    await signIn(page, email);
    await page.waitForURL(`${origin}/fr/carnet`);
    await expect.poll(async () => (await copy(page))?.journal.basket).toEqual(poured);
    // A store arranged and a line checked offline reach the account once back online.
    await page.goto(`${origin}/fr/courses`, { waitUntil: "networkidle" });
    await settled(page);
    await page.getByRole("button", { name: "Ranger mes rayons" }).click();
    await page.getByRole("button", { name: "Descendre Fruits et légumes" }).click();
    await page.getByRole("button", { name: "Terminé" }).click();
    await page.context().setOffline(true);
    await page
      .locator('main input[type="checkbox"]')
      .first()
      .evaluate((el: HTMLElement) => el.click());
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem("atlas-gourmand:outbox")))
      .toBeTruthy();
    await page.context().setOffline(false);
    await page.goto(`${origin}/fr/carnet`, { waitUntil: "networkidle" });
    await expect
      .poll(() =>
        page.evaluate(
          () => JSON.parse(localStorage.getItem("atlas-gourmand:outbox") ?? "[]").length,
        ),
      )
      .toBe(0);
    const checked = (await copy(page)).journal.checked;
    expect(checked).toHaveLength(1);
    await page.evaluate(() => localStorage.removeItem("atlas-gourmand:account"));
    await page.goto(`${origin}/fr/connexion`, { waitUntil: "networkidle" });
    await settled(page);
    await signIn(page, email);
    await page.waitForURL(`${origin}/fr/carnet`);
    await expect.poll(async () => (await copy(page))?.journal.checked).toEqual(checked);
    expect((await copy(page)).journal.layouts.supermarket.order.slice(0, 2)).toEqual([
      "bakery",
      "produce",
    ]);
    expect(problems.filter((p) => !p.includes("net::ERR_INTERNET_DISCONNECTED"))).toEqual([]);
    await page.context().close();
  });
});

describe("the requests", () => {
  it("never leave the site but for the local API and the check for robots: no Google Fonts, nothing else", () => {
    expect(away).toEqual([]);
  });

  it("ask Cloudflare for its check only where a form that sends an email is sent", () => {
    expect(checks.length).toBeGreaterThan(0);
    for (const path of checks) expect([...CHECKED_PATHS]).toContain(path);
  });

  it("call the API only where a reader signs up, in or out: a page signed out asks nothing of it", () => {
    const accountPages = [
      "/fr/inscription",
      "/fr/connexion",
      "/fr/connexion/confirmation",
      "/fr/carnet",
      "/fr/carnet/compte",
      // Signed in, the shopping page writes its checks and its stores to the account (M07).
      "/fr/courses",
    ];
    for (const path of api)
      expect(
        path.startsWith("/fr/") &&
          (accountPages.includes(path) || path.startsWith("/fr/recettes/")),
      ).toBe(true);
  });

  it("wake the API on the sign-in pages alone", () => {
    const signInPages = LANGS.flatMap((lang) =>
      (["signin", "signup", "forgot", "reset", "confirm"] as const).map((screen) =>
        hrefOf({ screen }, lang),
      ),
    );
    expect(woken.length).toBeGreaterThan(0);
    for (const path of woken) expect(signInPages).toContain(path);
  });

  it("ask for the maps' shared files only where a map draws from them: the map, a sheet framed on the world, the search", () => {
    expect(mapFiles.length).toBeGreaterThan(0);
    // The search's « Pays et région » draws its vignette from them too, once hydrated.
    const allowed = [
      ...LANGS.flatMap((lang) => [
        hrefOf({ screen: "home" }, lang),
        hrefOf({ screen: "map" }, lang),
        hrefOf({ screen: "search" }, lang),
      ]),
      CULANTRO.fr,
      CULANTRO.en,
    ];
    for (const [path] of mapFiles) expect(allowed).toContain(path);
  });
});
