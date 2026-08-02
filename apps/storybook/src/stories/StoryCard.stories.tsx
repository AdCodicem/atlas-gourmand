import type { Meta, StoryObj } from "@storybook/react-vite";
import { StoryCard } from "@atlas-gourmand/ui";
import { Pencil } from "lucide-react";
import { Icon } from "../icons";

const meta: Meta<typeof StoryCard> = {
  title: "Recette/StoryCard",
  component: StoryCard,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Encadré pointillé racontant l'histoire du plat — Lora italique, titre manuscrit, à poser à côté de la recette. " +
          "Récit à la 1re personne, anecdotes sensorielles.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 560 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    icon: <Icon icon={Pencil} size={22} />,
    place: "Hà Nội, mars 2026",
    children:
      "J'ai goûté ce phở un matin de brume, rue Bát Đàn. La patronne servait depuis 4 h du matin, " +
      "le bouillon fumait plus que le trottoir — et personne ne parlait : on écoutait la soupe.",
  },
};
export default meta;
type Story = StoryObj<typeof StoryCard>;

export const CarnetDeRoute: Story = { name: "Carnet de route" };
export const SansSignature: Story = { name: "Sans signature", args: { place: undefined } };
