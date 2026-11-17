/**
 * Every story rendered to HTML in Node, as a static build renders the pages — no window, no
 * document, no layout —, then hydrated in a browser-like document, as the visitor's browser takes
 * the page over.
 *
 * A story fails on the server on any throw or React warning (useLayoutEffect on the server, a key
 * missing…) and on HTML that changes from one render to the next; in the browser, on any
 * hydration mismatch — what the server wrote must be what the client's first render draws.
 */
import type { ComponentType } from "react";
import { act } from "react-dom/test-utils";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { composeStories, setProjectAnnotations } from "@storybook/react-vite";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { builtinEnvironments } from "vitest/runtime";
import { isPseudo, PSEUDO, type Locale } from "@atlas-gourmand/ui";
import preview from "../.storybook/preview";

setProjectAnnotations(preview);

/** The locale this pass renders in — one project per locale (vitest.config.ts). */
declare const __AG_LOCALE__: Locale | undefined;
const locale = typeof __AG_LOCALE__ === "undefined" ? "fr" : __AG_LOCALE__;

const modules = import.meta.glob<Record<string, unknown>>(
  ["./stories/*.stories.tsx", "./site/*.stories.tsx"],
  { eager: true },
);

const stories = Object.entries(modules)
  // The pseudo-locale pass reads the site only: a component story's args are French by design.
  .filter(([file]) => locale !== PSEUDO || file.startsWith("./site/"))
  .flatMap(([file, mod]) =>
    Object.entries(composeStories(mod as Parameters<typeof composeStories>[0])).map(
      ([name, Story]) => ({
        id: `${file.replace(/^.*\//, "").replace(".stories.tsx", "")} › ${name}`,
        Story: Story as ComponentType,
      }),
    ),
  );
const html = new Map<string, string>();

let errors: string[] = [];
beforeEach(() => {
  errors = [];
  vi.spyOn(console, "error").mockImplementation((...args) => void errors.push(String(args[0])));
});
afterEach(() => vi.restoreAllMocks());

describe("server", () => {
  for (const { id, Story } of stories)
    it(id, () => {
      const out = renderToString(<Story />);
      expect(errors).toEqual([]);
      expect(out.length).toBeGreaterThan(0);
      expect(renderToString(<Story />)).toBe(out);
      html.set(id, out);
    });
});

/**
 * Words that are the same in every language: the brand, each language's own name, its code.
 * Everything else a page writes comes from a catalog or a text module, so in the pseudo-locale
 * it is mirrored — accented, bracketed — and never shows two plain Latin letters in a row.
 */
const SAME_IN_EVERY_LANGUAGE =
  /Atlas Gourmand|Français|English|\b(FR|EN)\b|\b(min|kg|ml|cl|dl|mm|cm|th)\b/g;

/**
 * What a page shows a reader in its HTML: text between tags, and the attributes said aloud. What
 * isn't words of a language is left out: scripts, styles, and what the page marks
 * `translate="no"` (code laid out for reading — the JSON-LD a page writes).
 */
function shownWords(markup: string): string[] {
  const body = markup
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/g, "")
    .replace(/<(\w+)[^>]*\stranslate="no"[^>]*>[\s\S]*?<\/\1>/g, "");
  const texts = [...body.matchAll(/>([^<]+)</g)].map((m) => m[1]);
  const attrs = [...body.matchAll(/\s(?:aria-label|title|alt|placeholder)="([^"]*)"/g)].map(
    (m) => m[1],
  );
  return [...texts, ...attrs]
    .map((t) => t.replace(/&#x27;|&quot;|&amp;|&lt;|&gt;|&nbsp;/g, " ").trim())
    .filter(Boolean);
}

describe.runIf(locale === PSEUDO)("pseudo-locale", () => {
  for (const { id } of stories)
    it(`${id} shows no word left out of the catalogs`, () => {
      const server = html.get(id);
      if (server === undefined) return;
      const plain = shownWords(server).filter(
        (t) => !isPseudo(t) && /[A-Za-z]{2,}/.test(t.replace(SAME_IN_EVERY_LANGUAGE, "")),
      );
      expect(plain).toEqual([]);
    });
});

/** What a mismatch says, in React 18's words — the only errors this pass is about. */
const MISMATCH = /did not match|hydrat|server rendered HTML/i;

describe("hydration", () => {
  let teardown: (() => unknown) | undefined;
  beforeAll(async () => {
    const env = await builtinEnvironments.jsdom.setup(globalThis, {
      jsdom: { url: "http://localhost/fr/", pretendToBeVisual: true },
    });
    teardown = () => env.teardown(globalThis);
    // What jsdom lacks and the components reach for in their effects — never during a render.
    const g = globalThis as Record<string, unknown>;
    class Observer {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    g.ResizeObserver ??= Observer;
    g.IntersectionObserver ??= Observer;
    g.matchMedia ??= (query: string) => ({
      matches: false,
      media: query,
      addEventListener() {},
      removeEventListener() {},
      addListener() {},
      removeListener() {},
    });
    window.scrollTo = () => {};
    g.IS_REACT_ACT_ENVIRONMENT = true;
  });
  afterAll(() => teardown?.());

  for (const { id, Story } of stories)
    it(id, async () => {
      const server = html.get(id);
      if (server === undefined) return; // its server render already failed
      const container = document.createElement("div");
      container.innerHTML = server;
      document.body.append(container);
      const recovered: string[] = [];
      let root: ReturnType<typeof hydrateRoot> | undefined;
      await act(async () => {
        root = hydrateRoot(container, <Story />, {
          onRecoverableError: (e) => void recovered.push(String((e as Error).message ?? e)),
        });
      });
      // Unmounted before the next story: no timer of this one outlives the document.
      await act(async () => root?.unmount());
      container.remove();
      expect([...recovered, ...errors.filter((e) => MISMATCH.test(e))]).toEqual([]);
    });
});
