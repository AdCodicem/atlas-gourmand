import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { FacetMap, FacetTree, treeState, indexTree, type FacetTreeItem } from "@atlas-gourmand/ui";
import { PlaceOutline } from "../site/facetIcons";
import { contentOf } from "../site/content";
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
          "A facet whose values nest — zone › country › region, in « Pays et région ».\n\n" +
          "The zones are the aisles' culinary zones (`WORLD_ZONES`): the search and the shopping split the " +
          "world alike.\n\n" +
          "**Ticking.** A value covers what is under it; ticking every child of a value ticks the value instead; " +
          "unticking a region of a ticked country keeps the other regions (`toggleTreeValue`). A box reads ticked " +
          "through an ancestor and « partly » (a dash) through a descendant.\n\n" +
          "**Regions are optional.** A recipe may stop at its country (the jollof rice, the hummus). A country with " +
          "regions whose recipes don't all name one gets a last box, « Sans région précise » — its tag reads " +
          "« Corée du Sud, sans région précise ». Without it, ticking every region would tick the country and " +
          "silently take in the region-less recipes.\n\n" +
          "**Unfolding.** A chevron unfolds a row's children, shown only when one of them leads somewhere. A row " +
          "leading nowhere folds away like a `FacetOptions` value. Each zone and country carries its outline " +
          "(`ZONE_OUTLINES`, `COUNTRY_OUTLINES`: a zone's is its aisle's sign).\n\n" +
          "Under the tree, a `FacetMap` shows where the search goes — it reads, it doesn't click." +
          "\n\n**Accessibility.** A box partly ticked (a descendant is, not the value itself) uses the native `indeterminate` property: screen readers say « partiellement coché ». `aria-checked` on a native box would be ignored.",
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
    value: "z:southeast-asia",
    label: "Asie du Sud-Est",
    count: 11,
    icon: <PlaceOutline id="southeast-asia" />,
    children: [
      {
        value: "k:TH",
        label: "Thaïlande",
        count: 2,
        icon: <PlaceOutline id="TH" />,
        children: [
          { value: "r:TH|bangkok", label: "Bangkok", count: 1 },
          { value: "r:TH|isan", label: "Isan", count: 1 },
        ],
      },
      {
        value: "k:VN",
        label: "Việt Nam",
        lang: "vi",
        count: 3,
        icon: <PlaceOutline id="VN" />,
        children: [{ value: "r:VN|hanoi", label: "Hanoï", count: 3 }],
      },
    ],
  },
  {
    value: "z:east-asia",
    label: "Asie de l'Est",
    count: 2,
    icon: <PlaceOutline id="east-asia" />,
    children: [
      {
        value: "k:KR",
        label: "Corée du Sud",
        count: 2,
        icon: <PlaceOutline id="KR" />,
        children: [
          { value: "r:KR|seoul", label: "Séoul", count: 1 },
          { value: "n:KR", label: "Sans région précise", count: 1 },
        ],
      },
    ],
  },
  {
    value: "z:europe",
    label: "Europe",
    count: 7,
    icon: <PlaceOutline id="europe" />,
    children: [
      {
        value: "k:IT",
        label: "Italie",
        count: 1,
        icon: <PlaceOutline id="IT" />,
        children: [{ value: "r:IT|rome", label: "Rome", count: 1 }],
      },
    ],
  },
  {
    value: "z:middle-east",
    label: "Maghreb et Moyen-Orient",
    count: 0,
    icon: <PlaceOutline id="middle-east" />,
    children: [],
  },
];
const INDEX = indexTree(ITEMS);

export const PlacesAndMap: Story = {
  name: "Places, with the map",
  render: function PlacesAndMap() {
    const [sel, setSel] = useState<string[]>(["r:TH|isan"]);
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
          defaultExpanded={["z:southeast-asia", "z:east-asia", "k:KR", "k:TH"]}
          sayCount={(n) => `${n} recette${n > 1 ? "s" : ""}`}
        />
        <FacetMap
          countries={countries}
          pins={pins}
          label={
            sel.length
              ? `Carte : ${sel.map((k) => placeTag(k, contentOf("fr"))).join(", ")}`
              : "Carte : le monde entier"
          }
        />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    // a native box says « partly ticked » through its indeterminate property
    await expect(c.getByRole("checkbox", { name: /Thaïlande/ })).toBePartiallyChecked();
    await userEvent.click(c.getByRole("checkbox", { name: /Bangkok/ }));
    await expect(c.getByRole("checkbox", { name: /Thaïlande/ })).toBeChecked();
  },
};
