import type { StorybookConfig } from "@storybook/react-vite";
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
  // No alias: `@atlas-gourmand/ui` resolves to its sources through the package `exports`.
  framework: { name: "@storybook/react-vite", options: {} },
};

export default config;
