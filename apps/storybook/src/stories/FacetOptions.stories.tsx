import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { FacetOptions } from "@atlas-gourmand/ui";
import { FACET_ICONS, repeat, SIGNS } from "@atlas-gourmand/site";
import { Icon } from "../icons";

const meta: Meta<typeof FacetOptions> = {
  title: "Explore/FacetOptions",
  component: FacetOptions,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "The values of one facet — checkboxes, or pills for a single choice or a ceiling (« < 45 min », « Au plus " +
          "relevé »).\n\n" +
          "**Counts.** Each value says how many recipes it would show with the other choices (`countValues`). " +
          "Inside a facet the values are ORed, so a value's count ignores its siblings; in a facet that ANDs (the " +
          "diet, the ingredients) it counts what is already ticked.\n\n" +
          "**A value leading nowhere folds away**, never greys out: its row shrinks and fades in 260 ms, and unfolds " +
          "the same way when it leads somewhere again. A ticked one stays ticked, hidden. Visibility depends on the " +
          "count alone. A group whose values all fold folds too; when nothing is left, « Rien d'autre ici avec tes " +
          "autres choix. »\n\n" +
          "**Stillness.** The box just clicked stays where it is on screen while rows above it fold (`holdStill`).\n\n" +
          "**Signs.** One Tabler sign per value at the pen line — or Lucide where the user picked it, or drawn where " +
          "neither has one (`facetIcons.tsx`). A « Sans … » strikes its sign through. Cost and ease repeat their sign " +
          "after the label; a short explanation goes behind a « (i) » (`hint`), never in a note under the facet.",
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
type Story = StoryObj<typeof FacetOptions>;

const PROTEINS = [
  ["poultry", "Volaille", 5],
  ["pork", "Porc", 6],
  ["beef", "Bœuf", 5],
  ["lamb", "Agneau", 3],
  ["fish", "Poisson", 0],
  ["seafood", "Fruits de mer", 2],
  ["cheese", "Fromage", 2],
  ["legumes", "Légumineuses et tofu", 4],
] as const;

export const Checks: Story = {
  render: function Checks() {
    const [sel, setSel] = useState<string[]>(["pork"]);
    return (
      <FacetOptions
        label="Protéine principale"
        options={PROTEINS.map(([value, label, count]) => ({
          value,
          label,
          count,
          icon: FACET_ICONS[`protein:${value}`],
        }))}
        selected={sel}
        onToggle={(v) => setSel((s) => (s.includes(v) ? s.filter((x) => x !== v) : [...s, v]))}
        sayCount={(n) => `${n} recette${n > 1 ? "s" : ""}`}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("checkbox", { name: /Bœuf/ }));
    await expect(c.getByRole("checkbox", { name: /Bœuf/ })).toBeChecked();
    // « Poisson » leads nowhere: folded, out of reach
    await expect(c.getByRole("checkbox", { name: /Poisson/, hidden: true })).toBeDisabled();
  },
};

const DIET = [
  ["vegetarian", "Végétarien", 9],
  ["vegan", "Végan", 6],
  ["no-gluten", "Sans gluten", 20],
  ["no-milk", "Sans lactose", 24],
] as const;
const ALLERGIES = [
  ["no-nuts", "Sans fruits à coque", 31],
  ["no-peanut", "Sans arachide", 33],
  ["no-sesame", "Sans sésame", 30],
  ["no-celery", "Sans céleri", 33],
] as const;

export const Groups: Story = {
  render: function Groups() {
    const [sel, setSel] = useState<string[]>([]);
    const opt = ([value, label, count]: readonly [string, string, number]) => ({
      value,
      label,
      count,
      icon: FACET_ICONS[`diet:${value}`],
    });
    return (
      <FacetOptions
        label="Régime et allergies"
        groups={[
          { id: "diet", title: "Régime", options: DIET.map(opt) },
          { id: "allergy", title: "Allergies", options: ALLERGIES.map(opt) },
        ]}
        selected={sel}
        onToggle={(v) => setSel((s) => (s.includes(v) ? s.filter((x) => x !== v) : [...s, v]))}
      />
    );
  },
};

export const Repeated: Story = {
  name: "Repeated signs",
  render: () => (
    <FacetOptions
      label="Facilité"
      options={[
        ["1", "Très facile", 8],
        ["2", "Facile", 13],
        ["3", "Moyen", 9],
        ["4", "Exigeant", 4],
      ].map(([value, label, count]) => ({
        value: String(value),
        label: String(label),
        count: Number(count),
        trailing: repeat(SIGNS.ease, Number(value)),
      }))}
      selected={["2"]}
      onToggle={() => {}}
    />
  ),
};

export const Pills: Story = {
  render: function Pills() {
    const [total, setTotal] = useState<string[]>(["45"]);
    const pills = (counts: number[]) =>
      ["20", "45", "90"].map((value, i) => ({
        value,
        label: ["< 20 min", "< 45 min", "< 1 h 30"][i],
        count: counts[i],
      }));
    return (
      <FacetOptions
        label="Temps"
        kind="pills"
        groups={[
          {
            id: "total",
            title: "Au total",
            options: pills([9, 17, 24]).map((o) => ({ ...o, icon: <Icon icon={SIGNS.total} /> })),
          },
        ]}
        selected={total}
        onToggle={(v) => setTotal((s) => (s.includes(v) ? [] : [v]))}
      />
    );
  },
};

export const Hint: Story = {
  render: () => (
    <FacetOptions
      label="Temps"
      kind="pills"
      groups={[
        {
          id: "active",
          title: "Aux fourneaux",
          hint: "Le temps où tu es à la tâche. Le reste, ça mijote, marine ou repose tout seul.",
          options: [
            { value: "20", label: "< 20 min", count: 12, icon: <Icon icon={SIGNS.active} /> },
            { value: "45", label: "< 45 min", count: 25, icon: <Icon icon={SIGNS.active} /> },
          ],
        },
      ]}
      selected={[]}
      onToggle={() => {}}
    />
  ),
};

export const NothingLeft: Story = {
  name: "Nothing left",
  args: {
    label: "Occasion",
    options: [
      { value: "picnic", label: "Pique-nique", count: 0, icon: FACET_ICONS["occasion:picnic"] },
      { value: "aperitif", label: "Apéro", count: 0, icon: FACET_ICONS["occasion:aperitif"] },
    ],
    selected: [],
    onToggle: () => {},
  },
};
