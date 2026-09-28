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
          "Cream paper card, the base surface. `dashed` for dotted callout boxes, `tilt` for the pasted effect (journal objects only).\n\n" +
          "The padding follows the card's width — 24px from 400px wide, tightening down to 14px on " +
          "small tiles. `className` is combined with the card's classes (it doesn't replace them).",
      },
    },
  },
  args: { children: "Le contenu se pose sur le papier crème." },
};
export default meta;
type Story = StoryObj<typeof Card>;

export const Simple: Story = {};
export const Hoverable: Story = {
  args: { hover: true, children: "Survole-moi : la carte se soulève." },
};
export const Dashed: Story = {
  args: { dashed: true, tilt: -1.5, children: "Note en marge, collée dans le carnet." },
};
export const NoPadding: Story = { args: { padded: false, children: "Contenu bord à bord." } };
