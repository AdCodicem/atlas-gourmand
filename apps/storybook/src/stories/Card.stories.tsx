import type { Meta, StoryObj } from "@storybook/react-vite";
import { Card } from "@atlas-gourmand/ui";

const meta: Meta<typeof Card> = {
  title: "Core/Card",
  component: Card,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Carte papier crème, la surface de base. `dashed` pour les encadrés pointillés, `tilt` pour l'effet collé (objets du carnet uniquement).\n\n" +
          "Le padding suit la largeur de la carte — 24px dès 400px de large, resserré jusqu'à 14px sur les " +
          "petites tuiles. `className` se combine avec les classes de la carte (elle ne les remplace pas).",
      },
    },
  },
  args: { children: "Le contenu se pose sur le papier crème." },
};
export default meta;
type Story = StoryObj<typeof Card>;

export const Simple: Story = {};
export const Survolable: Story = {
  args: { hover: true, children: "Survole-moi : la carte se soulève." },
};
export const Pointillee: Story = {
  name: "Pointillée",
  args: { dashed: true, tilt: -1.5, children: "Note en marge, collée dans le carnet." },
};
export const SansPadding: Story = { args: { padded: false, children: "Contenu bord à bord." } };
