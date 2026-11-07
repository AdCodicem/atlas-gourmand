import type { Meta, StoryObj } from "@storybook/react-vite";
import { RecipeCard } from "@atlas-gourmand/ui";
import { IconClock } from "@tabler/icons-react";
import { Icon } from "../icons";

const meta: Meta<typeof RecipeCard> = {
  title: "Recipe/RecipeCard",
  component: RecipeCard,
  parameters: {
    docs: {
      description: {
        component:
          "Recipe card (listing grids): sketch on top, a visa stamp overlapping the body, " +
          "**title in the original language** (diacritics preserved), French description below.\n\n" +
          "The card adapts to **its column**, not to the screen: below 300px wide the sketch flattens and the " +
          "title drops to 17px, below 240px the stamp sits smaller. A card slipped into a narrow " +
          "sidebar therefore compacts even on a large screen.\n\n" +
          "`cooked` marks a recipe already made: the handwritten « fait ! » note sits in the sketch's left " +
          "corner, the one the stamp leaves free. It's the listings' echo of the stamp " +
          "earned at the end of the recipe with `StampAction` — never a UI label.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 340 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    title: "Phở bò",
    subtitle: "Soupe de bœuf, bouillon d'épices du petit matin",
    countryCode: "VN",
    country: "Việt Nam",
    region: "Hanoï",
    time: "3 h 30",
    timeIcon: <Icon icon={IconClock} size={14} />,
    tags: [{ label: "Réconfort" }],
  },
};
export default meta;
type Story = StoryObj<typeof RecipeCard>;

export const Round: Story = {};
export const RectangleStamp: Story = {
  name: "Rectangle stamp",
  args: {
    title: "Bún chả",
    subtitle: "Porc grillé au charbon, vermicelles, herbes fraîches",
    ink: "blue",
    stampShape: "rect",
    time: "40 min",
    tags: [{ label: "Facile", ink: "green" }],
  },
};
export const HexStamp: Story = {
  name: "Hex stamp",
  args: {
    title: "Mole poblano",
    subtitle: "Dinde mijotée, sauce cacao et piments séchés",
    countryCode: "MX",
    country: "Mexique",
    region: "Puebla",
    ink: "purple",
    stampShape: "hex",
    time: "2 h",
    tags: [{ label: "Épicé", ink: "red" }],
  },
};
export const AlreadyCooked: Story = {
  name: "Already cooked",
  parameters: {
    docs: {
      description: {
        story:
          "The journal has been stamped: the card says so by hand, without a label. The stamp on the sketch " +
          "stays the country's — it situates the recipe, it doesn't say it has been made.",
      },
    },
  },
  args: { cooked: true },
};
