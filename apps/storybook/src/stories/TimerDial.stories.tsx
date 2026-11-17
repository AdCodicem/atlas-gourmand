import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { formatClock, TimerDial } from "@atlas-gourmand/ui";

const meta: Meta<typeof TimerDial> = {
  title: "Recipe/TimerDial",
  component: TimerDial,
  parameters: {
    docs: {
      description: {
        component:
          "**Setting a kitchen timer by hand** — what opens when the cook taps a running " +
          "countdown (`CookTimer`'s `onAdjust`).\n\n" +
          "**A kitchen dial**: one turn is one hour. The handle sits under the finger — its " +
          "absolute angle, never a sum of small moves, so it doesn't drift from the finger over " +
          "the turns; crossing twelve o'clock adds or takes an hour, and winding back past zero " +
          "rests at 0:00 until the finger comes forward over twelve again, like a real one. Two " +
          "ink hands read it like a clock: the long one the minutes, the short one the hours on a " +
          "twelve-hour turn. From the keyboard, the dial is a slider: an arrow is a minute, a page " +
          "key a quarter of an hour.\n\n" +
          "**The shaded ring** — a deliberate exception to the no-gradient rule, chosen on the " +
          "mockup: passport blue mixed from the tokens, pale at zero and deeper with every hour " +
          "wound on; the ring underneath shows the hour already full. Drawn as small arcs, each " +
          "its own shade, because SVG has no gradient along a circle.\n\n" +
          "**Below the dial**: « −15 −1 [time] +1 +15 » minutes, the field in the middle reading " +
          "« 1:05:00 », « 45:00 », « 25 » (minutes), « 1h30 » — or as English writes it, “1h 30m”, " +
          "“45 min”; « 2:40 » is 2 minutes 40, as the " +
          "countdown writes it. The minus buttons stop at zero.\n\n" +
          "**« Annuler » / « Valider »** (“Cancel” / “Set” in English), in ink: the step's « C'est fait » stays the page's one " +
          "vermilion button. The draft stays inside until « Valider »; the parent applies it " +
          "(`setTimerRemaining`) and lays the panel in its dialog — a sheet from the bottom on a " +
          "phone, a card on a tablet, no scrim. The face scales with the panel up to 260 px; a " +
          "short screen hands it less through `--dial-size`." +
          "\n\n**Accessibility.** The dial is a slider (`aria-valuetext` reads the time as the clock writes it, « 2:25:00 »). The step buttons are named as they read, « −15 min », « +1 min », so voice control finds them." +
          "\n\n**Words.** From the `ui` catalog (`timerDial.*`), in the language of the app's i18next instance; `step` is content, in the page's language.",
      },
    },
  },
  args: { value: 8700, step: "Le bouillon" },
};
export default meta;
type Story = StoryObj<typeof TimerDial>;

export const Default: Story = {
  render: function Default(args) {
    const [applied, setApplied] = useState<number>();
    return (
      <div style={{ maxWidth: 390 }}>
        <TimerDial {...args} onApply={setApplied} onCancel={() => setApplied(undefined)} />
        <p style={{ fontFamily: "var(--font-hand)", fontSize: 18 }}>
          {applied == null ? "Rien de validé" : `Validé : ${formatClock(applied)}`}
        </p>
      </div>
    );
  },
  // Keyboard: the dial is a slider — an arrow is a minute; the steps are named as they read.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const dial = canvas.getByRole("slider");
    const now = () => Number(dial.getAttribute("aria-valuenow"));
    const start = now();
    dial.focus();
    await userEvent.keyboard("{ArrowUp}");
    await expect(now()).toBe(start + 60);
    await userEvent.click(canvas.getByRole("button", { name: "−1 min" }));
    await expect(now()).toBe(start);
  },
};

export const UnderAnHour: Story = {
  args: { value: 30, step: "Les nouilles" },
  render: (args) => (
    <div style={{ maxWidth: 390 }}>
      <TimerDial {...args} onApply={() => {}} onCancel={() => {}} />
    </div>
  ),
};
