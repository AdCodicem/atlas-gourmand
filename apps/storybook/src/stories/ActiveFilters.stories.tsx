import type { Meta, StoryObj } from "@storybook/react-vite";
import { ActiveFilters } from "@atlas-gourmand/ui";

const meta: Meta<typeof ActiveFilters> = {
  title: "Explore/ActiveFilters",
  component: ActiveFilters,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "What the search keeps, above the results: one tag per ticked value, grouped by facet, joined by the logic " +
          "that binds them — « OU » inside a facet that widens (two dishes, two countries), « ET » inside one that " +
          "narrows (the diet, the ingredients, the two times). Groups are set apart by a thin rule: across facets " +
          "it is always « ET », a rule says it without a word.\n\n" +
          "**Tags stand alone**, out of their facet: « < 45 min aux fourneaux », « Corée du Sud, sans région " +
          "précise », « Au plus relevé », « De saison (automne) ». Ingredients keep their colors: green « avec », " +
          "red « sans ».\n\n" +
          "**On a phone** the count of results closes the line (`end`), right of « Tout effacer ».",
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof ActiveFilters>;

const noop = () => {};

export const Grouped: Story = {
  args: {
    groups: [
      {
        id: "course",
        label: "Au menu",
        filters: [
          { id: "soup", label: "Soupe", onRemove: noop },
          { id: "main", label: "Plat", onRemove: noop },
        ],
      },
      {
        id: "time",
        label: "Temps",
        join: "and",
        filters: [{ id: "active", label: "< 45 min aux fourneaux", onRemove: noop }],
      },
      {
        id: "ingredients",
        label: "Ingrédients",
        join: "and",
        filters: [
          { id: "with:lime", label: "avec citron vert", tone: "with", onRemove: noop },
          { id: "without:pork", label: "sans porc", tone: "without", onRemove: noop },
        ],
      },
      {
        id: "place",
        label: "Pays et région",
        filters: [{ id: "n:KR", label: "Corée du Sud, sans région précise", onRemove: noop }],
      },
    ],
    onClearAll: noop,
  },
};

export const WithCount: Story = {
  name: "With the count (phone)",
  parameters: { viewport: { defaultViewport: "mobile1" } },
  args: {
    groups: [
      { id: "course", label: "Au menu", filters: [{ id: "soup", label: "Soupe", onRemove: noop }] },
    ],
    onClearAll: noop,
    end: (
      <span style={{ font: "13.5px var(--font-body)", color: "var(--text-secondary)" }}>
        5 recettes trouvées
      </span>
    ),
  },
};
