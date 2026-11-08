import type { Preview } from "@storybook/react-vite";
import "@atlas-gourmand/tokens/index.css";
// World country silhouettes: any country without a drawn motif gets its map.
import "@atlas-gourmand/ui/country-maps";
// World map borders: without them, AtlasMap and Waypoint only have the grid.
import "@atlas-gourmand/ui/world-map";
import "./preview.css";

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    backgrounds: { disabled: true },
    docs: { toc: true },
    options: {
      storySort: {
        order: [
          "Introduction",
          "Tokens",
          ["Colors", "Typography", "Spacing & radii", "Effects & motion", "Icons"],
          "Core",
          "Stamps",
          "Recipe",
          "Map",
          "Explore",
          "Site",
        ],
      },
    },
  },
};

export default preview;
