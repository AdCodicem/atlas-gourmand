import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { FacetOptions, FacetPanel } from "@atlas-gourmand/ui";
import { repeat, SIGNS } from "@atlas-gourmand/site";

const meta: Meta<typeof FacetPanel> = {
  title: "Explore/FacetPanel",
  component: FacetPanel,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "One facet of the search column: its title in small capitals, folded or open, and what to tick inside " +
          "(`FacetOptions`, `FacetTree`, `TermFacet`, a `FacetMap`…).\n\n" +
          "**Effacer.** As soon as something is ticked, an « Effacer » link empties this facet alone — the « Tout " +
          "effacer » above the column empties them all. Folded, the panel shows how many values it holds in a small " +
          "ink badge, so a choice is never out of sight.\n\n" +
          "**Voice.** The title is the facet's name in sentence case, set in capitals by the component: « Au menu », " +
          "« Protéine principale », « Ton carnet » (the reader's own journal, in the tutoiement).",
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
type Story = StoryObj<typeof FacetPanel>;

const COST = [
  { value: "1", label: "Petit budget", count: 18 },
  { value: "2", label: "Raisonnable", count: 11 },
  { value: "3", label: "Grandes occasions", count: 4 },
].map((o) => ({ ...o, trailing: repeat(SIGNS.cost, Number(o.value)) }));

export const Column: Story = {
  render: function Column() {
    const [sel, setSel] = useState<string[]>(["1"]);
    const toggle = (v: string) =>
      setSel((s) => (s.includes(v) ? s.filter((x) => x !== v) : [...s, v]));
    return (
      <>
        <FacetPanel title="Coût" defaultOpen selected={sel.length} onClear={() => setSel([])}>
          <FacetOptions label="Coût" options={COST} selected={sel} onToggle={toggle} />
        </FacetPanel>
        <FacetPanel title="Facilité" selected={2} onClear={() => {}}>
          <p>…</p>
        </FacetPanel>
        <FacetPanel title="Ton carnet">
          <p>…</p>
        </FacetPanel>
      </>
    );
  },
};
