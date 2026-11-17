import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconExternalLink } from "@tabler/icons-react";
import { AddressBook } from "@atlas-gourmand/ui";
import { Icon } from "../icons";

const meta: Meta<typeof AddressBook> = {
  title: "Explore/AddressBook",
  component: AddressBook,
  parameters: {
    docs: {
      description: {
        component:
          "**Where to buy it** — the partner offers of an encyclopedia sheet, laid out as the journal's address book, " +
          "bound with a wire spiral down its left edge.\n\n" +
          "**One entry per offer**: the shop (fictional partners in the demo — never a real brand), what it sells of the " +
          "thing, the delivery, the kind of offer as a small capital label in a stamp ink (« Frais », « Surgelé », " +
          "« À semer », « Kit »), the price **written by hand** in the page's language and the partner's " +
          "currency (« 2,40 € » — “€2.40” on an English page), and a link out.\n\n" +
          "**Never the primary button**: the link is a secondary button opening a new tab — the page's one vermilion " +
          "button belongs to the journal (« Ajouter à ta liste »), not to a shop.\n\n" +
          "**Paid links are said, not hidden.** A sponsored offer (the default) carries the « partenaire » label and " +
          '`rel="sponsored"`; as soon as one does, a sentence at the foot says what it means — French law (2023, ' +
          "commercial influence) asks for an explicit mention. Pass `sponsored: false` for a plain recommendation. " +
          "The label, the link and that sentence come from the `explore` catalog (`addressBook.*`), in the page's " +
          "language (“partner”, “See the offer”).\n\n" +
          "**The spiral** is drawn from token colors painted through mask tiles: the holes punched in the paper, the " +
          "wire behind the sheet (seen past its edge) and in front of it. **Responsive**: under 480px of container the " +
          "price and the link go on one line under the entry.",
      },
    },
  },
  args: {
    linkIcon: <Icon icon={IconExternalLink} size={17} />,
    offers: [
      {
        id: "fresh",
        partner: "L'Épicerie du Mékong",
        product: "Botte fraîche, environ 50 g",
        details: "Livraison en Île-de-France sous 24 h",
        kind: { label: "Frais", ink: "green" },
        price: 2.4,
        href: "https://example.com",
      },
      {
        id: "frozen",
        partner: "Comptoir Saïgon",
        product: "Feuilles hachées surgelées, 100 g",
        details: "Colis isotherme, expédié sous 48 h",
        kind: { label: "Surgelé", ink: "blue" },
        price: 3.9,
        href: "https://example.com",
      },
      {
        id: "seeds",
        partner: "Graineterie des Tropiques",
        product: "Sachet d'environ 200 graines",
        details: "Lettre suivie, 3 à 5 jours",
        note: "lève lentement, à l'ombre",
        kind: { label: "À semer", ink: "rust" },
        price: 3.2,
        href: "https://example.com",
      },
    ],
  },
};
export default meta;
type Story = StoryObj<typeof AddressBook>;

export const Default: Story = {
  render: (args) => (
    <div style={{ maxWidth: 620, paddingLeft: 16 }}>
      <AddressBook {...args} />
    </div>
  ),
};

export const Narrow: Story = {
  name: "In a narrow column",
  render: (args) => (
    <div style={{ maxWidth: 360, paddingLeft: 16 }}>
      <AddressBook {...args} />
    </div>
  ),
};
