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

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
  test: {
    projects: [project("storybook", "default"), project("storybook-accessible", "accessible")],
  },
});
