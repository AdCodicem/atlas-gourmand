import type { Meta, StoryObj } from "@storybook/react-vite";
import { LuggageLabel } from "@atlas-gourmand/ui";
import { contentOf } from "@atlas-gourmand/site/content";

const meta: Meta<typeof LuggageLabel> = {
  title: "Stamps/LuggageLabel",
  component: LuggageLabel,
  parameters: {
    docs: {
      description: {
        component:
          "The journal's achievements — « étiquettes », luggage labels pasted on a trunk at every stop, like the " +
          "hotel and shipping-line labels of old. A label is computed from what the journal keeps (the " +
          "site's `labels.ts`), never stored, and this component only draws it.\n\n" +
          "**Earned**, it is a picture — an old printed label with nothing written on it, cut out in its " +
          "shape — pasted and tilted from its `seed`. Until the picture exists, the striped placeholder " +
          "« [étiquette : …] » stands in, circled in its visa ink with an inner printed rule. **Locked**, it is a " +
          "dashed slot of its shape, standing straight, with its condition and how far along it is (« 2 sur 5 »). " +
          "**Secret**, a « ? » alone: the page writes its hint beside it.\n\n" +
          "Four cuts: `round`, `oval`, `rect`, `tall`. The date and what earned it are written by hand *beside* " +
          "the label by the page, never on it — like a stamp's. A pasted object leans (`--tilt-scale`), so « Matières " +
          "retirées » straightens it; the stripes drop out under stronger contrast, the ink stays.",
      },
    },
  },
  args: { name: "pilon d'or", shape: "round", ink: "rust", seed: "golden-pestle", width: 180 },
};
export default meta;
type Story = StoryObj<typeof LuggageLabel>;

export const Earned: Story = {};
export const Pictures: Story = {
  name: "Earned, with its picture",
  render: () => (
    <div style={{ display: "flex", gap: 28, flexWrap: "wrap", alignItems: "center" }}>
      {contentOf("fr").labels.map((l) => (
        <LuggageLabel
          key={l.id}
          name={l.title}
          shape={l.shape}
          ink={l.ink}
          seed={l.id}
          image={l.picture}
          imageAlt=""
          width={l.shape === "tall" ? 120 : l.shape === "round" ? 140 : 180}
        />
      ))}
    </div>
  ),
};
export const Locked: Story = {
  args: {
    name: "Cinq escales",
    shape: "oval",
    state: "locked",
    condition: "Cuisine dans cinq pays.",
    progress: { n: 2, of: 5 },
    width: 200,
  },
};
export const Secret: Story = { args: { name: "Le grand tour", state: "secret", width: 140 } };
export const Trunk: Story = {
  name: "On the trunk",
  render: () => (
    <div style={{ display: "flex", gap: 28, flexWrap: "wrap", alignItems: "center" }}>
      <LuggageLabel
        name="premier départ"
        shape="round"
        ink="red"
        seed="first-departure"
        width={130}
      />
      <LuggageLabel name="cinq escales" shape="oval" ink="teal" seed="five-ports" width={170} />
      <LuggageLabel name="dix couverts" shape="rect" ink="bordeaux" seed="ten-covers" width={170} />
      <LuggageLabel name="patience" shape="tall" ink="purple" seed="patience" width={110} />
      <LuggageLabel
        name="Tour d'Asie du Sud-Est"
        shape="tall"
        state="locked"
        condition="Cuisine trois pays d'Asie du Sud-Est."
        progress={{ n: 2, of: 3 }}
        width={110}
      />
      <LuggageLabel name="Cinq gestes" shape="rect" state="secret" width={150} />
    </div>
  ),
};
