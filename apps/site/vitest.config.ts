import { defineConfig } from "vitest/config";

// Kept apart from vite.config.ts: React Router's plugin builds the app, the tests don't need it.
export default defineConfig({
  test: {
    environment: "node",
    include: ["app/**/*.test.{ts,tsx}"],
    // The published list's test reads the content, whose `responsiveImage` finds the pictures with
    // an import.meta.glob, resolved when the file is transformed: a cached transform would never
    // see a picture added since.
    fsModuleCache: false,
  },
});
