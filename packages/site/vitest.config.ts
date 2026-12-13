import { defineConfig } from "vitest/config";

// No build: the site and Storybook consume the sources (`exports` point to `src/`).
// This file only configures the unit tests, which are pure logic: Node is enough.
export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
