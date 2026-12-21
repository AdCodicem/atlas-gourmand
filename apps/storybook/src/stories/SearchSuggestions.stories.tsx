import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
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
          "offers it, and it is the list's only line while nothing is typed (`NothingTyped`)." +
          "\n\n**Links.** What leads to a page is a link a crawler and a new tab follow (`Links`): a line with " +
          "`href` — the search with that filter ticked, a recipe's page —, its « sans » pill (`alt.href`), the words " +
          "searched as they are (`freeHref`) and « Recherche avancée » (`filters.href`). `onPick` (`onFree`, " +
          "`onOpen`) runs first, so a host that follows links in memory still applies the pick; without `href` a " +
          "line is a button that only runs it. The keyboard route is the same, links and buttons alike " +
          "(`SUGGESTION_LINES` finds the first line for the host's ArrowDown)." +
          "\n\n**Accessibility.** The host's field sends ArrowDown to the first line; inside the list the arrows go from line to line, Home and End to either end, and ArrowUp from the first line (or Escape) gives the focus back through `onBack`. The host announces `summarizeSuggestions(groups, locale)` in a polite live region, in the page's locale (« 4 suggestions sous le champ, flèche bas pour les parcourir. », “4 suggestions below the field, down arrow to browse them.”). A « sans » pill's name begins with what it shows: « sans porc ».",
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
            alt: { label: "sans", ariaLabel: "sans porc", onPick: noop },
          },
          {
            id: "pork-belly",
            label: "poitrine de porc",
            withPrefix: true,
            count: 1,
            onPick: noop,
            alt: { label: "sans", ariaLabel: "sans poitrine de porc", onPick: noop },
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

export const Links: Story = {
  args: {
    query: "por",
    freeHref: "/fr/recherche?q=por",
    onBack: fn(),
    filters: { href: "/fr/recherche" },
    groups: [
      {
        id: "ingredient",
        title: "Ingrédient",
        items: [
          {
            id: "pork-belly",
            label: "poitrine de porc",
            withPrefix: true,
            count: 3,
            href: "/fr/recherche?with=pork-belly",
            alt: {
              label: "sans",
              ariaLabel: "sans poitrine de porc",
              href: "/fr/recherche?without=pork-belly",
            },
          },
        ],
      },
      {
        id: "place",
        title: "Pays et région",
        items: [
          {
            id: "k:PT",
            label: "Portugal",
            sub: "Europe",
            count: 2,
            href: "/fr/recherche?place=k%3APT",
          },
        ],
      },
    ],
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const line = canvas.getByRole("link", { name: /^avec poitrine de porc/ });
    await expect(line).toHaveAttribute("href", "/fr/recherche?with=pork-belly");
    await expect(canvas.getByRole("link", { name: "sans poitrine de porc" })).toHaveAttribute(
      "href",
      "/fr/recherche?without=pork-belly",
    );
    line.focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("link", { name: "sans poitrine de porc" })).toHaveFocus();
    await userEvent.keyboard("{End}");
    await expect(canvas.getByRole("link", { name: /Recherche avancée/ })).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect(line).toHaveFocus();
    await userEvent.keyboard("{ArrowUp}");
    await expect(args.onBack).toHaveBeenCalled();
  },
};
