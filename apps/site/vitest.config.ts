import { defineConfig } from "vitest/config";

// Kept apart from vite.config.ts: React Router's plugin builds the app, the tests don't need it.
export default defineConfig({
  test: {
    environment: "node",
    include: ["app/**/*.test.{ts,tsx}"],
  },
});
