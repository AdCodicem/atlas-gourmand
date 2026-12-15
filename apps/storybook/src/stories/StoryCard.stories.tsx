import type { Meta, StoryObj } from "@storybook/react-vite";
import { StoryCard } from "@atlas-gourmand/ui";
import { IconNotebook } from "@tabler/icons-react";
import { Icon } from "../icons";

const STORY =
  "Le phở est né dans le nord du Viêt Nam au début du XXe siècle, entre Nam Định et Hanoï. " +
  "À Hanoï, il se mange surtout le matin, dans la rue, un bouillon clair relevé à table.";

const meta: Meta<typeof StoryCard> = {
  title: "Recipe/StoryCard",
  component: StoryCard,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "A sheet torn from the journal, laid beside the recipe: torn edges, lightly " +
          "crumpled paper, ruled lines under a handwritten story. The story reports the dish's facts — " +
          "history, recognition, how it is eaten, what it is today —, impersonal, never in the first person " +
          "(ADR 0014), each fact checked in the recipe's research record. Its `place` signs it: the place " +
          "alone, in its local spelling, no date. Four to six sentences: beyond that, pass `hand={false}` to switch back to Lora italic, " +
          "more comfortable over length.\n\n" +
          'An object "pasted into the journal" just like the Polaroid: it tilts (`tilt`, ' +
          "deterministic by default) and accepts a fastener (`attach`) — tape, staple, pushpin, " +
          "or a paperclip gripping the sheet's edge and sticking out a third of its length. The tear, the creases and " +
          "the tilt derive from a seed — `seed` when given, else the title and the place — the same note always " +
          "crumples the same way, never random from one render to the next. Give it a stable `seed` (the " +
          "recipe's id): it is then the only input of the tear, the creases, the tilt and the fastener's angle, " +
          "so the sheet is identical in every language. Without one, the default title seeds as « Carnet de " +
          "route » in every language, so an untitled note tears alike in French and in English.\n\n" +
          "The default title, « Carnet de route », comes from the `ui` catalog (`storyCard.title`): “Travel " +
          "journal” in English. The story and the place are content, in the page's language.\n\n" +
          "The crumple, like the fasteners, falls under the pasted-objects rule: only the " +
          'photoreal material of an object pasted into the journal escapes "no gradients, no ' +
          'transparency" — here, SVG lighting multiplied over the paper. It never extends ' +
          "to a UI surface, and disappears under `prefers-contrast: more`; the tear, however, stays.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 560, padding: "20px 0" }}>
        <Story />
      </div>
    ),
  ],
  args: {
    icon: <Icon icon={IconNotebook} size={22} />,
    place: "Hà Nội",
    children: STORY,
  },
};
export default meta;
type Story = StoryObj<typeof StoryCard>;

export const TravelJournal: Story = { name: "Travel journal" };

export const Taped: Story = {
  name: "Taped into the page",
  args: { attach: "tape", tilt: -1.5 },
};

export const Paperclipped: Story = {
  name: "Held by a paperclip",
  args: { attach: "paperclip", tilt: 1 },
};

export const Crumpled: Story = {
  name: "Handled many times",
  args: { crumple: "heavy", attach: "staple", attachAt: "corners" },
};

export const LongStory: Story = {
  name: "Long story (Lora italic)",
  args: {
    hand: false,
    title: "Le tajine",
    place: "Fès",
    children:
      "Le tajine nomme à la fois le plat et la terrine de terre cuite à couvercle conique où il " +
      "mijote. Le couvercle renvoie la vapeur vers la viande, si bien qu'il faut très peu d'eau. " +
      "Au Maroc, il cuit traditionnellement à feu doux, sur un brasero de charbon de bois. Il se " +
      "pose au milieu de la table et se mange à la main, avec du pain qui sert de cuillère.",
  },
};

export const NoSignature: Story = { name: "No signature", args: { place: undefined } };

export const SmoothPaper: Story = {
  name: "Smooth paper",
  args: { crumple: false, tilt: 0 },
};

export const NarrowColumn: Story = {
  name: "In a narrow column (300px)",
  parameters: {
    docs: {
      description: {
        story:
          "The component follows its container, not the viewport: below 380px it tightens the title and " +
          "the ruled lines. The tear's teeth stretch with the width, never their bite.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 300, padding: "20px 0" }}>
        <Story />
      </div>
    ),
  ],
};
