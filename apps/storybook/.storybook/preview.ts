import type { Decorator, Preview } from "@storybook/react-vite";
import { createElement } from "react";
import { I18nextProvider } from "react-i18next";
import type { i18n as I18n } from "i18next";
import {
  applyDisplayPrefs,
  DEFAULT_DISPLAY,
  PSEUDO,
  type DisplayPrefs,
  type Locale,
} from "@atlas-gourmand/ui";
import { createSiteI18n } from "../src/i18n";
import "@atlas-gourmand/tokens/index.css";
// Every other script's face: a story may write any of them (the site links them page by page).
import "@atlas-gourmand/tokens/scripts.css";
// World country silhouettes: any country without a drawn motif gets its map.
import "@atlas-gourmand/ui/country-maps";
// World map borders: without them, AtlasMap and Waypoint only have the grid.
import "@atlas-gourmand/ui/world-map";
// Inner boundaries of the detailed countries: France's regions and departments.
import "@atlas-gourmand/ui/subdivisions";
import "./preview.css";

/** Set by each `pnpm test:stories` project: every story is checked in both displays. */
declare const __AG_DISPLAY__: "default" | "accessible" | undefined;
const testDisplay = typeof __AG_DISPLAY__ === "undefined" ? undefined : __AG_DISPLAY__;

/** Set by the `pnpm test:stories` projects that render the stories in another locale. */
declare const __AG_LOCALE__: Locale | undefined;
const testLocale = typeof __AG_LOCALE__ === "undefined" ? undefined : __AG_LOCALE__;

/** One instance per locale, made once: the toolbar switches between them. */
const instances = new Map<string, I18n>();
const i18nFor = (locale: Locale) => {
  if (!instances.has(locale)) instances.set(locale, createSiteI18n(locale));
  return instances.get(locale)!;
};

const ACCESSIBLE: DisplayPrefs = {
  highContrast: true,
  plainPaper: true,
  reducedMotion: true,
  readableHand: true,
};

/**
 * Every story is content in the reader's language inside English docs: the story says so with
 * `lang` (a wrapper that draws nothing), so a screen reader reads it in the right voice. The
 * toolbar's « Locale » hands the components an i18next instance in that locale — their own words
 * follow it; the content a story passes in its args stays French. The toolbar's « Display » writes
 * the accessible display's attributes on <html>.
 */
const withDisplayAndLanguage: Decorator = (Story, context) => {
  applyDisplayPrefs(context.globals.display === "accessible" ? ACCESSIBLE : DEFAULT_DISPLAY);
  const locale = (context.globals.locale as Locale | undefined) ?? "fr";
  return createElement(
    I18nextProvider,
    { i18n: i18nFor(locale) },
    createElement("div", { lang: locale, style: { display: "contents" } }, createElement(Story)),
  );
};

const preview: Preview = {
  decorators: [withDisplayAndLanguage],
  globalTypes: {
    locale: {
      description: "The language the components speak in — their own words; story args stay French",
      toolbar: {
        title: "Locale",
        icon: "globe",
        items: [
          { value: "fr", title: "Français" },
          { value: "en", title: "English" },
          { value: PSEUDO, title: "Pseudo-locale" },
        ],
        dynamicTitle: true,
      },
    },
    display: {
      description: "The accessible display (« Affichage accessible »): all four settings on",
      toolbar: {
        title: "Display",
        icon: "accessibility",
        items: [
          { value: "default", title: "Journal (default)" },
          { value: "accessible", title: "Affichage accessible" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { display: testDisplay ?? "default", locale: testLocale ?? "fr" },
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    backgrounds: { disabled: true },
    // axe on every story, in the panel and in pnpm test:stories.
    a11y: {
      test: "error",
      config: {
        rules: [
          // A counter's digits (« +5 », « 9+ ») are not a label: the name gives the count in words.
          { id: "label-content-name-mismatch", selector: "*:not([data-a11y-counter])" },
          // Default display: contrast shows in the panel but fails no test — the kraft keeps gaps
          // the accessible display closes. Under the accessible display it fails like the rest.
          ...(testDisplay === "default" ? [{ id: "color-contrast", enabled: false }] : []),
          // The accessible display promises text at 7:1 (WCAG AAA), not only 4.5:1.
          ...(testDisplay === "accessible"
            ? [{ id: "color-contrast-enhanced", enabled: true }]
            : []),
        ],
      },
    },
    docs: { toc: true },
    options: {
      storySort: {
        order: [
          "Introduction",
          "Accessibility",
          "Internationalization",
          "Tokens",
          ["Colors", "Typography", "Spacing & radii", "Effects & motion", "Icons"],
          "Core",
          "Stamps",
          "Recipe",
          "Map",
          "Explore",
          "Site",
        ],
      },
    },
  },
};

export default preview;
