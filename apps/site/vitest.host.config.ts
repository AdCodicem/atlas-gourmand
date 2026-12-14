import { defineConfig } from "vitest/config";

// `pnpm test:host`: the deployed site over HTTP, one origin (HOST_ORIGIN, production otherwise).
export default defineConfig({
  test: {
    include: ["test/host.test.ts"],
    environment: "node",
    testTimeout: 30_000,
    hookTimeout: 30_000,
  },
});
