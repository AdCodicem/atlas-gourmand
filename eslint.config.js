// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import storybook from "eslint-plugin-storybook";

import js from "@eslint/js";
import tseslint from "typescript-eslint";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import jsxA11y from "eslint-plugin-jsx-a11y";
import prettier from "eslint-config-prettier";
import globals from "globals";

export default tseslint.config(
  {
    ignores: [
      "**/node_modules/",
      "**/dist/",
      "**/storybook-static/",
      ".design-sync/sb-reference/",
      ".design-sync/.cache/",
      ".ds-sync/",
      "ds-bundle/",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    plugins: { react, "react-hooks": reactHooks, "jsx-a11y": jsxA11y },
    languageOptions: { globals: { ...globals.browser } },
    // ESLint 10 dropped context.getFilename(), which eslint-plugin-react's "detect" still calls.
    settings: { react: { version: "18.3" } },
    rules: {
      ...react.configs.flat.recommended.rules,
      ...react.configs.flat["jsx-runtime"].rules,
      ...reactHooks.configs.recommended.rules,
      ...jsxA11y.flatConfigs.strict.rules,
      // `list-style: none` costs a list its semantics under Safari's VoiceOver: role="list" puts
      // them back, so it isn't redundant there.
      "jsx-a11y/no-redundant-roles": ["error", { ul: ["list"], ol: ["list"] }],
      // French content: typographic apostrophes in JSX text everywhere.
      "react/no-unescaped-entities": "off",
    },
  },
  {
    files: ["**/*.config.{js,ts}", "**/.storybook/**", "**/scripts/**/*.mjs"],
    languageOptions: { globals: { ...globals.node } },
  },
  prettier,
  storybook.configs["flat/recommended"],
);
