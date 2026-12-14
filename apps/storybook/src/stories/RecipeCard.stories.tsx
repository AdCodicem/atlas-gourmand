import type { Meta, StoryObj } from "@storybook/react-vite";
import { RecipeCard } from "@atlas-gourmand/ui";
import { IconClock } from "@tabler/icons-react";
import { Icon } from "../icons";
import { tagSign } from "@atlas-gourmand/site";
import phoBo from "../assets/photos/dishes/pho-bo.jpg";

const meta: Meta<typeof RecipeCard> = {
  title: "Recipe/RecipeCard",
  component: RecipeCard,
  parameters: {
    docs: {
      description: {
        component:
          "Recipe card (listing grids): sketch on top, a visa stamp overlapping the body, " +
          "**the dish's name** — its name in the page's language when that language has one (« Houmous », “Hummus”), " +
          "its own otherwise, diacritics preserved, and its own script below when that script isn't Latin (`native`) " +
          "— the description below, in the page's language.\n\n" +
          "The card adapts to **its column**, not to the screen: below 300px wide the sketch flattens and the " +
          "title drops to 17px, below 240px the stamp sits smaller. A card slipped into a narrow " +
          "sidebar therefore compacts even on a large screen.\n\n" +
          "`cooked` marks a recipe already made: the handwritten « fait ! » note sits in the sketch's left " +
          "corner, the one the stamp leaves free. It's the listings' echo of the stamp " +
          "earned at the end of the recipe with `StampAction` — never a UI label.\n\n" +
          "**A card that leads to a recipe is a link** (`href`, drawn by the app's router through " +
          "`LinkProvider`): a crawler follows it, and its title is a heading at the level its `Section` " +
          "hands down (h2 outside any). `onClick` alone makes it a button — for an action, never a page — " +
          "and a button can't hold a heading, so its title is then plain text. Its picture takes " +
          "`{ src, width, height }` so the grid keeps its room before it arrives, loads lazily (`priority` " +
          "for the page's main picture only), and `imageAlt` says what it shows — written by the content, " +
          "never the dish's name again; without it, a warning in development.\n\n" +
          "**Words.** The card's own — the « [croquis : …] » placeholder and the « fait ! » mark — come from the " +
          "`ui` catalog (`recipeCard.*`), in the reader's language: “[sketch: …]” and “done!” in English. " +
          "Everything else is content. `seed` (the recipe's id) is forwarded to the stamp: given, it alone decides " +
          "the stamp's wear and « N° », so the card's stamp is the same in every language.",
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
    tags: [{ label: "Réconfort", icon: tagSign("occasion:comfort") }],
    href: "#pho-bo",
  },
};
export default meta;
type Story = StoryObj<typeof RecipeCard>;

export const Round: Story = {};
/** A picture, with its size and what it shows — the site gives a card its dish sketch; any picture works. */
export const WithPhoto: Story = {
  args: {
    image: { src: phoBo, width: 1280, height: 885 },
    imageAlt: "Deux bols fumants sur une table en inox, citrons verts, piments et herbes à part",
  },
};
export const RectangleStamp: Story = {
  name: "Rectangle stamp",
  args: {
    title: "Bún chả",
    subtitle: "Porc grillé au charbon, vermicelles, herbes fraîches",
    ink: "blue",
    stampShape: "rect",
    time: "40 min",
    tags: [{ label: "Facile", ink: "green", icon: tagSign("ease") }],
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
    tags: [{ label: "Épicé", ink: "red", icon: tagSign("heat") }],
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
export const NativeScript: Story = {
  name: "Native script, search meta",
  parameters: {
    docs: {
      description: {
        story:
          "The title is the dish's French name when French has one, otherwise its own in Latin letters " +
          "(`lang` says which, « ko-Latn » here). When the dish's own script isn't Latin, `native` writes it " +
          "under the title — its own script, then its scholarly romanization in italics (« 비빔밥 · bibimbap »). The search writes its own `meta`: the total time, the time " +
          "at the stove, the cost in coins, the heat in flames, the ease.",
      },
    },
  },
  args: {
    title: "Bibimbap",
    lang: "ko-Latn",
    native: { name: "비빔밥", lang: "ko", romanized: "bibimbap" },
    subtitle: "Riz, légumes sautés un à un, bœuf mariné et œuf au plat",
    countryCode: "KR",
    country: "Corée du Sud",
    region: undefined,
    ink: "red",
    stampShape: "round",
    time: "1 h",
    tags: [],
    meta: (
      <span style={{ font: "12.5px var(--font-body)", color: "var(--text-secondary)" }}>
        45 min aux fourneaux · Moyen
      </span>
    ),
  },
};
