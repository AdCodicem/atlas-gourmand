import type { Meta, StoryObj } from "@storybook/react-vite";
import { App } from "./App";

const meta: Meta<typeof App> = {
  title: "Site/Maquette",
  component: App,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Maquette interactive du site — Accueil, Recette (Phở bò), Explorer, Recherche, Profil. " +
          "Navigation en mémoire via le Header partagé.",
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof App>;

export const Maquette: Story = {};
