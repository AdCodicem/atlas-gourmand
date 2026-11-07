import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { TermFacet, type TermChoice } from "@atlas-gourmand/ui";

const meta: Meta<typeof TermFacet> = {
  title: "Explore/TermFacet",
  component: TermFacet,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "The ingredients to require or rule out. « Avec » / « Sans » say what the next term will do; the field " +
          "finds an ingredient as you type, case and accents aside (« boeuf » finds « bœuf »), each proposal with " +
          "what adding it would show; Enter takes the first. Chosen terms sit below as green tags (« avec citron " +
          "vert ») or red ones (« sans porc »).\n\n" +
          "**Dans ces recettes.** Under them, the ingredients the current results call for most, most often first " +
          "(the ten first, `tally`) — one click adds one, in the current mode.\n\n" +
          "**Logic.** Every term counts: all the « avec », none of the « sans » — the active filters join them with " +
          "« ET ». Terms are pantry refs: the label is the pantry's name, so the search speaks of the same " +
          "foodstuff as the basket and the encyclopedia.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 296 }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof TermFacet>;

const OPTIONS = [
  ["lime", "citron vert"],
  ["lemon", "citron"],
  ["cilantro", "coriandre"],
  ["garlic", "ail"],
  ["beef", "bœuf"],
  ["pork", "porc"],
  ["fish-sauce", "nuoc-mâm"],
  ["tomato", "tomate"],
].map(([value, label]) => ({ value, label }));
const COUNTS: Record<string, number> = {
  lime: 8,
  lemon: 2,
  cilantro: 6,
  garlic: 16,
  beef: 4,
  pork: 3,
  "fish-sauce": 6,
  tomato: 9,
};

export const Interactive: Story = {
  render: function Interactive() {
    const [chosen, setChosen] = useState<TermChoice[]>([{ value: "lime", mode: "with" }]);
    return (
      <TermFacet
        label="Ingrédients"
        options={OPTIONS}
        chosen={chosen}
        onChange={setChosen}
        countOf={(v, mode) => (mode === "with" ? COUNTS[v] : 34 - COUNTS[v])}
        suggestions={["garlic", "tomato", "cilantro", "fish-sauce", "beef"].map((v) => ({
          value: v,
          label: OPTIONS.find((o) => o.value === v)!.label,
          count: COUNTS[v],
        }))}
        sayCount={(n) => `${n} recette${n > 1 ? "s" : ""}`}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Sans" }));
    await userEvent.type(c.getByRole("textbox"), "PORC{Enter}");
    await expect(c.getByText("sans porc")).toBeInTheDocument();
  },
};
