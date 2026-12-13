import { defineConfig } from "vitest/config";

// The built HTML's test (`pnpm test:build`), after `pnpm build`: CI runs it after its Build step.
export default defineConfig({
  test: {
    include: ["test/build.test.ts"],
  },
});
