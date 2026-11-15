import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// No build: the app and Storybook consume the sources (`exports` point to `src/`).
// This file only configures the unit tests.
export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
  },
});
