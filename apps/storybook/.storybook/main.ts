import type { StorybookConfig } from "@storybook/react-vite";
import { fileURLToPath } from "node:url";
import remarkGfm from "remark-gfm";

const config: StorybookConfig = {
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(ts|tsx)"],
  addons: [
    // MDX 3 no longer parses GFM on its own: without it the token tables render as raw pipes.
    {
      name: "@storybook/addon-docs",
      options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } },
    },
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
  ],
  framework: { name: "@storybook/react-vite", options: {} },
  viteFinal: async (viteConfig) => {
    viteConfig.resolve ??= {};
    // Points to the packages/ui sources for hot reload without a build step.
    viteConfig.resolve.alias = {
      ...(viteConfig.resolve.alias as Record<string, string>),
      // Most specific aliases first: the opt-in subpaths.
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
