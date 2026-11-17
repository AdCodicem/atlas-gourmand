import type { Meta, StoryObj } from "@storybook/react-vite";
import { StoryCard } from "@atlas-gourmand/ui";
import { IconNotebook } from "@tabler/icons-react";
import { Icon } from "../icons";

const STORY =
  "J'ai goûté ce phở un matin de brume, rue Bát Đàn. La patronne servait depuis 4 h du matin, " +
  "le bouillon fumait plus que le trottoir — et personne ne parlait : on écoutait la soupe.";

const meta: Meta<typeof StoryCard> = {
  title: "Recipe/StoryCard",
  component: StoryCard,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "A sheet torn from the journal, laid beside the recipe: torn edges, lightly " +
          "crumpled paper, ruled lines under a handwritten story. A first-person story, " +
          "*tutoiement* (informal *tu*), sensory anecdotes — what you jot down on the spot, not a product sheet. " +
          "Two to four sentences: beyond that, pass `hand={false}` to switch back to Lora italic, " +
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
    place: "Hà Nội, mars 2026",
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
    title: "Ce que j'ai appris là-bas",
    place: "Fès, novembre 2025",
    children:
      "Le premier tajine que j'ai vu cuire ne mijotait pas sur un feu, mais sous un tas de braises " +
      "qu'un gamin remuait toutes les dix minutes avec une tige de fer. On m'a expliqué que la " +
      "chaleur devait venir du dessus autant que du dessous, sinon la viande sèche avant que les " +
      "coings ne fondent. J'ai noté la proportion d'eau — presque rien, deux verres — et surtout " +
      "cette manière de ne jamais soulever le couvercle avant la fin.",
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
