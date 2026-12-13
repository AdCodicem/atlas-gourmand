import type { Meta, StoryObj } from "@storybook/react-vite";
import { BrandMark } from "@atlas-gourmand/ui";

const meta: Meta<typeof BrandMark> = {
  title: "Core/BrandMark",
  component: BrandMark,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "The journal's mark: a compass rose whose four points are a spoon (north, in vermilion — " +
          "the red north of a compass), a fork, a knife and chopsticks. It stands before the name, " +
          "set in Lora 600: the name carries the words, the mark is decorative (`aria-hidden`).\n\n" +
          "This is the **reduced** drawing, made to read from 16 to 64 px — the header: " +
          "of the dial only the outer circle is left, the star's points are filled and every line is " +
          "thickened. " +
          "The full logo, with its graduated dial, is `apps/site/brand/logo.svg`, read from 96 px up " +
          "(the touch icon, the manifest's icons); the favicon has its own drawing, the reduced one " +
          "not thickened (`apps/site/brand/favicon-mark.svg`). All were vectorized from the same " +
          "sketch.\n\n" +
          "`size` is a number of px or a CSS length, `1em` by default (the size of the text beside " +
          "it). Its two inks are the name's (`--text-body`) and the accent (`--accent`); never " +
          "recolor it, tilt it or set it on a stamp — it is not a pasted object.",
      },
    },
  },
  args: { size: 96 },
};
export default meta;
type Story = StoryObj<typeof BrandMark>;

export const Default: Story = {};

/** From 16 px to the header's 40 and beyond. */
export const Sizes: Story = {
  render: () => (
    <div style={{ display: "flex", alignItems: "end", gap: 24 }}>
      {[16, 24, 32, 40, 64, 96].map((size) => (
        <BrandMark key={size} size={size} />
      ))}
    </div>
  ),
};

/** Before the name, as the header sets it. */
export const WithName: Story = {
  render: () => (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <BrandMark size={40} />
      <span style={{ font: "600 22px var(--font-display)", color: "var(--text-body)" }}>
        Atlas Gourmand
      </span>
    </div>
  ),
};
