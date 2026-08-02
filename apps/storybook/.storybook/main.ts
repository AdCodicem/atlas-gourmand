import type { StorybookConfig } from "@storybook/react-vite";
import { fileURLToPath } from "node:url";

const config: StorybookConfig = {
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-docs"],
  framework: { name: "@storybook/react-vite", options: {} },
  viteFinal: async (viteConfig) => {
    viteConfig.resolve ??= {};
    // Pointe vers les sources de packages/ui pour du hot-reload sans étape de build.
    viteConfig.resolve.alias = {
      ...(viteConfig.resolve.alias as Record<string, string>),
      "@atlas-gourmand/ui": fileURLToPath(
        new URL("../../../packages/ui/src/index.ts", import.meta.url),
      ),
    };
    return viteConfig;
  },
};

export default config;
