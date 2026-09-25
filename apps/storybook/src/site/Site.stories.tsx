import type { Meta, StoryObj } from "@storybook/react-vite";
import { App } from "./App";

const meta: Meta<typeof App> = {
  title: "Site/Maquette",
  component: App,
  parameters: {
    layout: "fullscreen",
    // Un préréglage par palier de --bp-xs/sm/md/lg, pour relire la maquette
    // exactement là où les grilles basculent.
    viewport: {
      options: {
        mobile: { name: "Téléphone (375)", styles: { width: "375px", height: "812px" } },
        mobileLg: { name: "Grand téléphone (480)", styles: { width: "480px", height: "900px" } },
        tablet: { name: "Tablette (768)", styles: { width: "768px", height: "1024px" } },
        laptop: { name: "Laptop (1024)", styles: { width: "1024px", height: "820px" } },
        desktop: { name: "Desktop (1280)", styles: { width: "1280px", height: "900px" } },
      },
    },
    docs: {
      description: {
        component:
          "Maquette interactive du site — Accueil, Recette (Phở bò), Carte, Explorer, Recherche, Profil. " +
          "Navigation en mémoire via le Header partagé (menu burger sous 1024px). " +
          "Mise en page dans `site.module.css` : mobile d'abord, bascules à 480 / 768 / 1024 / 1280. " +
          "L'écran Carte pilote `AtlasMap` (la liste sous la carte suit le niveau de zoom) ; l'Accueil en montre " +
          "un aperçu en lecture seule, et la page recette glisse à côté du carnet de route la vieille carte postale du lieu " +
          "(`Photo`, tenue au trombone), avec le `Waypoint` dessous.",
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof App>;

export const Maquette: Story = {};
