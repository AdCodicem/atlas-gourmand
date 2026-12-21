import type { Meta, StoryObj } from "@storybook/react-vite";
import { Tag } from "@atlas-gourmand/ui";
import { tagSign } from "@atlas-gourmand/site";

const meta: Meta<typeof Tag> = {
  title: "Core/Tag",
  component: Tag,
  parameters: {
    docs: {
      description: {
        component:
          "Pill label: metadata (country, diet, difficulty), a clickable filter (when `onClick` is set — " +
          "its `selected` state is said as well as drawn, `aria-pressed`), " +
          "or a link to the page of what it names (`href` — a country, a diet that has a page of its own; " +
          "drawn by the app's router through `LinkProvider`, so a crawler follows it).\n\n" +
          "**Every tag carries an icon** (`icon`), before its words: the sign of the notion it names. " +
          "On the site it is the sign the search gives that notion (`tagSign`, from its facet value, its " +
          "place in the « Pays et région » tree, or the heat and ease signs), so a notion keeps one sign " +
          "everywhere — « Réconfort » is the armchair on a card, a recipe page and in the search. The " +
          "icon follows the tag's text size. `icon` is typed optional, but a tag without one is a slip.",
      },
    },
  },
  args: { children: "Réconfort", icon: tagSign("occasion:comfort") },
};
export default meta;
type Story = StoryObj<typeof Tag>;

export const Neutral: Story = {};
export const Inks: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      <Tag ink="red" icon={tagSign("heat")}>
        Épicé
      </Tag>
      <Tag ink="blue" icon={tagSign("k:VN")}>
        Việt Nam · Hanoï
      </Tag>
      <Tag ink="green" icon={tagSign("diet:vegetarian")}>
        Végétarien
      </Tag>
      <Tag ink="purple" icon={tagSign("k:MX")}>
        Mexique
      </Tag>
      <Tag ink="sepia" icon={tagSign("spirit:traditional")}>
        Dans la tradition
      </Tag>
      <Tag ink="teal" icon={tagSign("cooking:steamed")}>
        À la vapeur
      </Tag>
      <Tag ink="rust" icon={tagSign("cooking:simmered")}>
        Mijoté
      </Tag>
      <Tag ink="black" icon={tagSign("spirit:street")}>
        Street food
      </Tag>
      <Tag ink="bordeaux" icon={tagSign("occasion:aperitif")}>
        Apéro
      </Tag>
    </div>
  ),
};
export const Clickable: Story = {
  args: { onClick: () => {}, children: "Moins de 30 min", icon: tagSign("total") },
};
/** The page of what the tag names: a real link. */
export const Link: Story = {
  args: { href: "#viet-nam", ink: "blue", children: "Việt Nam", icon: tagSign("k:VN") },
};
export const Selected: Story = {
  args: { selected: true, onClick: () => {}, children: "Moins de 30 min", icon: tagSign("total") },
};
