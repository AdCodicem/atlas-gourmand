import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";

// The built HTML's test (`pnpm test:build`), after `pnpm build`: CI runs it after its Build step.
export default defineConfig({
  test: {
    include: ["test/build.test.ts"],
    // The switches as `pnpm build` read them — `.env.production`, under the environment's own —,
    // where Vitest's `test` mode would skip the file: `INDEXABLE` and `SITE_URL` then say what
    // the build was asked for.
    env: loadEnv("production", import.meta.dirname, "VITE_"),
  },
});
