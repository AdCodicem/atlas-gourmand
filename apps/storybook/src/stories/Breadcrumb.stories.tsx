import type { Meta, StoryObj } from "@storybook/react-vite";
import { Breadcrumb } from "@atlas-gourmand/ui";

const meta: Meta<typeof Breadcrumb> = {
  title: "Core/Breadcrumb",
  component: Breadcrumb,
  parameters: {
    docs: {
      description: {
        component:
          "Where the page stands: from the widest to the page itself — home › country › dish, or " +
          "L'encyclopédie › Ingrédients › the sheet. Small capitals in faded ink, a pen-line chevron " +
          "between steps. Every step but the last is a link (drawn by the app's router through " +
          '`LinkProvider`); the last is the page itself, `aria-current="page"`, in the body\'s ink.\n\n' +
          "**The same steps feed `breadcrumbJsonLd`**, so what a search engine reads is what the reader " +
          "sees. A dish keeps its own language (`lang`) and its diacritics in capitals. On a phone the " +
          "links' hit area grows, the line doesn't.\n\n" +
          "**Its name** is « Fil d'Ariane », “Breadcrumb” on an English page (the catalog's " +
          "`breadcrumb.label`); `label` overrides it.",
      },
    },
  },
  args: {
    items: [
      { label: "Accueil", href: "#accueil" },
      { label: "Việt Nam", href: "#viet-nam" },
      { label: "Phở bò", lang: "vi" },
    ],
  },
};
export default meta;
type Story = StoryObj<typeof Breadcrumb>;

export const Recipe: Story = {};
export const Sheet: Story = {
  args: {
    items: [
      { label: "L'encyclopédie", href: "#encyclopedie" },
      { label: "Ingrédients", href: "#ingredients" },
      { label: "Ngò gai", lang: "vi" },
    ],
  },
};
/** A narrow column: the trail wraps between steps, never inside a link. */
export const Narrow: Story = {
  decorators: [
    (Story) => (
      <div style={{ width: 220 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    items: [
      { label: "Accueil", href: "#accueil" },
      { label: "Mexique et Amérique centrale", href: "#zone" },
      { label: "Mexique", href: "#mexique" },
      { label: "Mole poblano", lang: "es" },
    ],
  },
};
