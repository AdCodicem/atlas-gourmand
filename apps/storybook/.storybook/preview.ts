import type { Preview } from "@storybook/react-vite";
import "@atlas-gourmand/tokens/index.css";
// Silhouettes des pays du monde : tout pays sans motif dessiné reçoit sa carte.
import "@atlas-gourmand/ui/country-maps";
// Frontières de la mappemonde : sans elles, AtlasMap et Waypoint n'ont que le quadrillage.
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
          ["Couleurs", "Typographie", "Espacement & rayons", "Effets & mouvement"],
          "Core",
          "Tampons",
          "Recette",
          "Carte",
          "Explorer",
          "Site",
        ],
      },
    },
  },
};

export default preview;
