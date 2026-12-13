import { defineConfig } from "vitest/config";

// `pnpm test:site`: the built site in Chromium, one file, its pages one after the other.
export default defineConfig({
  test: {
    include: ["test/site.test.ts"],
    environment: "node",
    testTimeout: 30_000,
    hookTimeout: 30_000,
    fileParallelism: false,
  },
});
