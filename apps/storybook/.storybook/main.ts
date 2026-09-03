import type { StorybookConfig } from "@storybook/react-vite";
import { fileURLToPath } from "node:url";

const config: StorybookConfig = {
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-docs", "@storybook/addon-vitest"],
  framework: { name: "@storybook/react-vite", options: {} },
  viteFinal: async (viteConfig) => {
    viteConfig.resolve ??= {};
    // Pointe vers les sources de packages/ui pour du hot-reload sans étape de build.
    viteConfig.resolve.alias = {
      ...(viteConfig.resolve.alias as Record<string, string>),
      // Les alias les plus spécifiques d'abord : les sous-chemins opt-in.
      "@atlas-gourmand/ui/country-maps": fileURLToPath(
        new URL("../../../packages/ui/src/country-maps.ts", import.meta.url),
      ),
      "@atlas-gourmand/ui/world-map": fileURLToPath(
        new URL("../../../packages/ui/src/world-map.ts", import.meta.url),
      ),
      "@atlas-gourmand/ui": fileURLToPath(
        new URL("../../../packages/ui/src/index.ts", import.meta.url),
      ),
    };
    return viteConfig;
  },
};

export default config;
