import type { Meta, StoryObj } from "@storybook/react-vite";
import { ExplorerBadge } from "@atlas-gourmand/ui";

const meta: Meta<typeof ExplorerBadge> = {
  title: "Explorer/ExplorerBadge",
  component: ExplorerBadge,
  parameters: {
    docs: {
      description: {
        component:
          "Badge de gamification du carnet personnel : un tampon par pays exploré, cercle pointillé « ? » sinon.\n\n" +
          "Le badge occupe la largeur de sa cellule, plafonnée à 132px : dans une grille serrée (carnet de " +
          "tampons au téléphone) il se réduit avec le tampon, et les légendes se resserrent sous 104px.",
      },
    },
  },
  args: { country: "Việt Nam", region: "Hanoï", count: 4 },
};
export default meta;
type Story = StoryObj<typeof ExplorerBadge>;

export const Explore: Story = { name: "Exploré" };
export const AExplorer: Story = {
  name: "À explorer",
  args: { country: "Pérou", explored: false },
};
export const MurDeBadges: Story = {
  name: "Mur de badges",
  render: () => (
    <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
      <ExplorerBadge country="Việt Nam" region="Hanoï" count={4} />
      <ExplorerBadge country="Mexique" region="Puebla" count={2} ink="purple" shape="hex" />
      <ExplorerBadge country="Maroc" region="Fès" count={1} ink="green" shape="oval" />
      <ExplorerBadge country="Pérou" explored={false} />
    </div>
  ),
};
