import type { Decorator, Preview } from "@storybook/react-vite";
import { createElement } from "react";
import { applyDisplayPrefs, DEFAULT_DISPLAY, type DisplayPrefs } from "@atlas-gourmand/ui";
import "@atlas-gourmand/tokens/index.css";
// World country silhouettes: any country without a drawn motif gets its map.
import "@atlas-gourmand/ui/country-maps";
// World map borders: without them, AtlasMap and Waypoint only have the grid.
import "@atlas-gourmand/ui/world-map";
import "./preview.css";

/** Set by each `pnpm test:stories` project: every story is checked in both displays. */
declare const __AG_DISPLAY__: "default" | "accessible" | undefined;
const testDisplay = typeof __AG_DISPLAY__ === "undefined" ? undefined : __AG_DISPLAY__;

const ACCESSIBLE: DisplayPrefs = {
  highContrast: true,
  plainPaper: true,
  reducedMotion: true,
  readableHand: true,
};

/**
 * Every story is French content inside English docs: the story says so with `lang="fr"` (a
 * wrapper that draws nothing), so a screen reader reads it in a French voice. The toolbar's
 * « Display » writes the accessible display's attributes on <html>.
 */
const withDisplayAndLanguage: Decorator = (Story, context) => {
  applyDisplayPrefs(context.globals.display === "accessible" ? ACCESSIBLE : DEFAULT_DISPLAY);
  return createElement("div", { lang: "fr", style: { display: "contents" } }, createElement(Story));
};

const preview: Preview = {
  decorators: [withDisplayAndLanguage],
  globalTypes: {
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
  initialGlobals: { display: testDisplay ?? "default" },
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
