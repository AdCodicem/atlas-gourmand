import path from "node:path";

import { defineConfig } from "vitest/config";

import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";

const dirname = import.meta.dirname;

/**
 * Every story runs twice: in the journal as drawn, then under the accessible display
 * (`__AG_DISPLAY__`, read by .storybook/preview.ts). axe fails a story on any violation, except
 * contrast in the default display — see preview.ts.
 */
const project = (name: string, display: "default" | "accessible") => ({
  extends: true as const,
  plugins: [
    // The plugin will run tests for the stories defined in your Storybook config
    // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
    storybookTest({ configDir: path.join(dirname, ".storybook") }),
  ],
  define: { __AG_DISPLAY__: JSON.stringify(display) },
  test: {
    name,
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: "chromium" as const }],
    },
  },
});

/**
 * Every story rendered to HTML in Node, as the static build renders the pages — see
 * src/static.test.tsx. Once per locale: French, English (the site's other language), and the
 * pseudo-locale, where the site must show no word that didn't come from a catalog.
 */
const staticRender = (name: string, locale: "fr" | "en" | "fr-XA") => ({
  extends: true as const,
  define: {
    __AG_DISPLAY__: JSON.stringify("default"),
    __AG_LOCALE__: JSON.stringify(locale),
  },
  test: {
    name,
    environment: "node",
    include: ["src/static.test.tsx"],
    // The stories are listed by an import.meta.glob, resolved when the file is transformed: a
    // cached transform would never see a story file added since.
    fsModuleCache: false,
  },
});

/**
 * The mockup's words, journal and addresses in Node: every catalog complete in every language, the
 * journal's rules and labels, the addresses read back. The content's own tests are
 * `@atlas-gourmand/site`'s (packages/site/src/content/).
 */
const content = {
  extends: true as const,
  test: {
    name: "content",
    environment: "node",
    include: ["src/**/*.test.ts"],
    // `responsiveImage` finds the labels' pictures with an import.meta.glob, resolved when the file
    // is transformed: a cached transform would never see a picture added since.
    fsModuleCache: false,
  },
};

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
  test: {
    projects: [
      project("storybook", "default"),
      project("storybook-accessible", "accessible"),
      staticRender("static", "fr"),
      staticRender("static-en", "en"),
      staticRender("static-pseudo", "fr-XA"),
      content,
    ],
  },
});
