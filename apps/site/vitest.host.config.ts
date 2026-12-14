import { defineConfig } from "vitest/config";

// `pnpm test:host`: the deployed site over HTTP, one origin (HOST_ORIGIN, production otherwise).
export default defineConfig({
  test: {
    include: ["test/host.test.ts"],
    environment: "node",
    testTimeout: 30_000,
    // The wait for a deployment to be served (`HOST_BUILD`), three minutes at most.
    hookTimeout: 200_000,
  },
});
