import type { Meta, StoryObj } from "@storybook/react-vite";
import { SearchSuggestions } from "@atlas-gourmand/ui";

const meta: Meta<typeof SearchSuggestions> = {
  title: "Explore/SearchSuggestions",
  component: SearchSuggestions,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "What the words typed in the search field could mean, as you type — each a filter in one click, with " +
          "what it would show: an ingredient (« avec », or « sans » in a small red pill), a protein (« poulet » " +
          "calls up Volaille), a place with where it belongs, a course, a recipe set in the display face. Picking " +
          "one ticks it and empties the field.\n\n" +
          "A line keeps the words as they are, to search the whole text — Enter does the same. `filters` closes the " +
          "list with « Recherche avancée », the way to the full faceted search: the header's field always " +
          "offers it, and it is the list's only line while nothing is typed (`NothingTyped`).",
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
};
export default meta;
type Story = StoryObj<typeof SearchSuggestions>;

const noop = () => {};

export const Typing: Story = {
  args: {
    query: "por",
    onFree: noop,
    filters: { onOpen: noop },
    groups: [
      {
        id: "ingredient",
        title: "Ingrédient",
        items: [
          {
            id: "pork",
            label: "porc",
            withPrefix: true,
            count: 3,
            onPick: noop,
            alt: { label: "sans", ariaLabel: "Exclure porc", onPick: noop },
          },
          {
            id: "pork-belly",
            label: "poitrine de porc",
            withPrefix: true,
            count: 1,
            onPick: noop,
            alt: { label: "sans", ariaLabel: "Exclure poitrine de porc", onPick: noop },
          },
        ],
      },
      {
        id: "protein",
        title: "Protéine principale",
        items: [{ id: "pork", label: "Porc", count: 6, onPick: noop }],
      },
      {
        id: "place",
        title: "Pays et région",
        items: [
          { id: "k:PT", label: "Portugal", sub: "Europe", count: 2, onPick: noop },
          { id: "k:PR", label: "Porto Rico", sub: "Amériques", count: 1, onPick: noop },
        ],
      },
      {
        id: "recipe",
        title: "Recette",
        items: [
          {
            id: "bun-cha",
            label: "Bún chả",
            lang: "vi",
            title: true,
            sub: "Việt Nam",
            onPick: noop,
          },
        ],
      },
    ],
  },
};

export const NothingTyped: Story = {
  name: "Nothing typed",
  args: { query: "", onFree: noop, groups: [], filters: { onOpen: noop } },
};
