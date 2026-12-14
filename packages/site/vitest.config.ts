import { defineConfig } from "vitest/config";

// No build: the site and Storybook consume the sources (`exports` point to `src/`).
// This file only configures the unit tests — the addresses, the content, the pages' slices: pure
// logic, Node is enough.
export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    // `responsiveImage` finds the pictures with an import.meta.glob, resolved when the file is
    // transformed: a cached transform would never see a picture added since.
    fsModuleCache: false,
  },
});
