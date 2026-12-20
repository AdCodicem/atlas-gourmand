import type { Meta, StoryObj } from "@storybook/react-vite";
import { CatalogCard, Photo } from "@atlas-gourmand/ui";
import plate from "@atlas-gourmand/site/assets/drawings/culantro.jpg";
import sketch from "@atlas-gourmand/site/assets/sketches/sticky-rice-steamer.jpg";

const meta: Meta<typeof CatalogCard> = {
  title: "Core/CatalogCard",
  component: CatalogCard,
  parameters: {
    docs: {
      description: {
        component:
          "**The record of something catalogued** — a foodstuff, an object or a gesture of the encyclopedia. " +
          "Printed field names in small capitals, values **written by hand** (`--font-hand`, never under 17px); " +
          "a scientific name (`latin`) is set in italic serif instead, as a botanist would print it.\n\n" +
          '**Two papers.** `variant="label"` is the technical sheet set under a botanical drawing: a double ink rule, ' +
          "printed with the page, flat — the drawing above carries its own notes. " +
          '`variant="bristol"` is the inventory card of a cabinet of curiosities: a ruled index card, blue rules every ' +
          "28px under a red header rule, the handwriting locked onto the ruling. It is **pasted into the journal**: it takes " +
          "a tilt (`tilt`, or drawn from the seed — the same card always leans the same way) and a lifted shadow. " +
          "**The seed is an id** (`seed`: the pantry ref, the utensil's id) on a page that exists in several " +
          "languages — given, it is the only input of the tilt, so the English card leans like the French one; left " +
          "out, the title and the reference stand in. " +
          "Under `prefers-contrast: more` the blue ruling turns into the plain soft line.\n\n" +
          "**Content**: the values are facts — a family, a scientific name, a local name, what an object is made of, a " +
          "cut's measure —, never an invented provenance, a purchase date or a price paid (ADR 0014). `lang` marks a value that isn't French " +
          "(« ngò gai », `vi`). The reference is written as is: « n° 027 », « Objet n° 012 ». Without a `title`, " +
          "the header reads « Fiche technique » or « Inventaire du voyageur » — “Technical sheet”, “Traveler’s " +
          "inventory” on an English page (`catalogCard.titles`).\n\n" +
          "**Responsive**: under 300px of container the field name goes above its value.",
      },
    },
  },
  args: {
    reference: "n° 027",
    rows: [
      { label: "Famille", value: "Apiaceae" },
      { label: "Det.", value: "Eryngium foetidum L.", latin: true },
      { label: "Nom local", value: "ngò gai", lang: "vi" },
    ],
  },
};
export default meta;
type Story = StoryObj<typeof CatalogCard>;

export const Label: Story = {
  name: "Label (technical sheet)",
  render: (args) => (
    <div style={{ maxWidth: 360 }}>
      <CatalogCard {...args} />
    </div>
  ),
};

export const UnderADrawing: Story = {
  name: "Under a botanical drawing",
  parameters: {
    docs: {
      description: {
        story:
          "Its natural place: under the plate, which keeps its own printed legend — the sheet adds only " +
          "what the journal knows.",
      },
    },
  },
  render: (args) => (
    <div style={{ maxWidth: 400, display: "grid", gap: 18 }}>
      <Photo
        image={plate}
        width={400}
        alt="Gravure coloriée de la coriandre longue : une rosette de longues feuilles dentées d'épines et des capitules cerclés de bractées épineuses ; légende « Eryngium foetidum L. — Coriandre longue », pl. 27."
      />
      <CatalogCard {...args} />
    </div>
  ),
};

export const Bristol: Story = {
  name: "Bristol (inventory card)",
  args: {
    variant: "bristol",
    reference: "Objet n° 012",
    rows: [
      { label: "Objet", value: "panier et marmite à riz gluant" },
      { label: "Provenance", value: "marché Phosy, Luang Prabang" },
      { label: "Matériaux", value: "bambou tressé, aluminium" },
      { label: "Acquis le", value: "3 novembre 2024, 45 000 kips" },
      { label: "État", value: "noirci par la vapeur, sent le riz" },
    ],
  },
  render: (args) => (
    <div style={{ maxWidth: 420, padding: 16 }}>
      <CatalogCard {...args} />
    </div>
  ),
};

export const UnderASketch: Story = {
  name: "Under a taped sketch",
  parameters: {
    docs: {
      description: {
        story:
          "The utensil's sheet: a semi-technical sketch whose handwritten notes are part of the drawing, " +
          "held by kraft tape, and the inventory card overlapping its foot.",
      },
    },
  },
  render: () => (
    <div style={{ maxWidth: 440, display: "grid", padding: 16 }}>
      <Photo
        image={sketch}
        width={440}
        attach="tape"
        attachAt="corners"
        attachFinish="kraft"
        tilt={1}
        alt="Croquis rapide à la plume rehaussé de lavis : le huad calé dans le col de sa marmite."
      />
      <CatalogCard
        variant="bristol"
        reference="Objet n° 012"
        style={{ width: "min(100%, 25rem)", justifySelf: "end", marginTop: -28 }}
        rows={[
          { label: "Objet", value: "panier et marmite à riz gluant" },
          { label: "Provenance", value: "marché Phosy, Luang Prabang" },
          { label: "Acquis le", value: "3 novembre 2024, 45 000 kips" },
        ]}
      />
    </div>
  ),
};
