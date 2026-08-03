import type { Meta, StoryObj } from "@storybook/react-vite";
import { Tag } from "@atlas-gourmand/ui";

const meta: Meta<typeof Tag> = {
  title: "Core/Tag",
  component: Tag,
  parameters: {
    docs: {
      description: {
        component:
          "Étiquette pilule : métadonnées (pays, régime, difficulté) ou filtre cliquable (si `onClick`).",
      },
    },
  },
  args: { children: "Réconfort" },
};
export default meta;
type Story = StoryObj<typeof Tag>;

export const Neutre: Story = {};
export const Encres: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      <Tag ink="red">Épicé</Tag>
      <Tag ink="blue">Việt Nam · Hanoï</Tag>
      <Tag ink="green">Végétarien</Tag>
      <Tag ink="purple">Mexique</Tag>
      <Tag ink="sepia">Recette d'archive</Tag>
      <Tag ink="teal">Bord de mer</Tag>
      <Tag ink="rust">Plat mijoté</Tag>
      <Tag ink="black">Grand classique</Tag>
      <Tag ink="bordeaux">Se marie au vin</Tag>
    </div>
  ),
};
export const Cliquable: Story = {
  args: { onClick: () => {}, children: "Moins de 30 min" },
};
export const Selectionne: Story = {
  name: "Sélectionné",
  args: { selected: true, onClick: () => {}, children: "Moins de 30 min" },
};
