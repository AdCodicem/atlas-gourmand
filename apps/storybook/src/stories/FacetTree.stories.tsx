import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { FacetMap, FacetTree, treeState, indexTree, type FacetTreeItem } from "@atlas-gourmand/ui";
import { PlaceOutline } from "../site/facetIcons";
import { regionCoords } from "../site/data";
import { placeTag } from "../site/searchModel";

const meta: Meta<typeof FacetTree> = {
  title: "Explore/FacetTree",
  component: FacetTree,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "A facet whose values nest — continent › country › region, in « Pays et région ».\n\n" +
          "**Ticking.** A value covers what is under it; ticking every child of a value ticks the value instead; " +
          "unticking a region of a ticked country keeps the other regions (`toggleTreeValue`). A box reads ticked " +
          "through an ancestor and « partly » (a dash) through a descendant.\n\n" +
          "**Regions are optional.** A recipe may stop at its country (the jollof rice, the hummus). A country with " +
          "regions whose recipes don't all name one gets a last box, « Sans région précise » — its tag reads " +
          "« Corée du Sud, sans région précise ». Without it, ticking every region would tick the country and " +
          "silently take in the region-less recipes.\n\n" +
          "**Unfolding.** A chevron unfolds a row's children, shown only when one of them leads somewhere. A row " +
          "leading nowhere folds away like a `FacetOptions` value. Each continent and country carries its outline " +
          "(drawn on the 24 grid).\n\n" +
          "Under the tree, a `FacetMap` shows where the search goes — it reads, it doesn't click.",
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
type Story = StoryObj<typeof FacetTree>;

const ITEMS: FacetTreeItem[] = [
  {
    value: "c:asia",
    label: "Asie",
    count: 13,
    icon: <PlaceOutline id="c:asia" />,
    children: [
      {
        value: "k:KR",
        label: "Corée du Sud",
        count: 2,
        icon: <PlaceOutline id="KR" />,
        children: [
          { value: "r:KR|Séoul", label: "Séoul", count: 1 },
          { value: "n:KR", label: "Sans région précise", count: 1 },
        ],
      },
      {
        value: "k:TH",
        label: "Thaïlande",
        count: 2,
        icon: <PlaceOutline id="TH" />,
        children: [
          { value: "r:TH|Bangkok", label: "Bangkok", count: 1 },
          { value: "r:TH|Isan", label: "Isan", count: 1 },
        ],
      },
      {
        value: "k:VN",
        label: "Việt Nam",
        lang: "vi",
        count: 3,
        icon: <PlaceOutline id="VN" />,
        children: [{ value: "r:VN|Hanoï", label: "Hanoï", count: 3 }],
      },
    ],
  },
  {
    value: "c:europe",
    label: "Europe",
    count: 7,
    icon: <PlaceOutline id="c:europe" />,
    children: [
      {
        value: "k:IT",
        label: "Italie",
        count: 1,
        icon: <PlaceOutline id="IT" />,
        children: [{ value: "r:IT|Rome", label: "Rome", count: 1 }],
      },
    ],
  },
  {
    value: "c:middle-east",
    label: "Moyen-Orient",
    count: 0,
    icon: <PlaceOutline id="c:mideast" />,
    children: [],
  },
];
const INDEX = indexTree(ITEMS);

export const PlacesAndMap: Story = {
  name: "Places, with the map",
  render: function PlacesAndMap() {
    const [sel, setSel] = useState<string[]>(["r:TH|Isan"]);
    const countries = ["KR", "TH", "VN", "IT"].filter(
      (cc) => treeState(INDEX, sel, `k:${cc}`) !== "off",
    );
    const pins = sel
      .filter((k) => k[0] === "r" && regionCoords[k.slice(2)])
      .map((k) => ({ id: k, ...regionCoords[k.slice(2)] }));
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <FacetTree
          label="Pays et région"
          items={ITEMS}
          selected={sel}
          onChange={setSel}
          defaultExpanded={["c:asia", "k:KR", "k:TH"]}
          sayCount={(n) => `${n} recette${n > 1 ? "s" : ""}`}
        />
        <FacetMap
          countries={countries}
          pins={pins}
          label={sel.length ? `Carte : ${sel.map(placeTag).join(", ")}` : "Carte : le monde entier"}
        />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("checkbox", { name: /Thaïlande/ })).toHaveAttribute(
      "aria-checked",
      "mixed",
    );
    await userEvent.click(c.getByRole("checkbox", { name: /Bangkok/ }));
    await expect(c.getByRole("checkbox", { name: /Thaïlande/ })).toBeChecked();
  },
};
