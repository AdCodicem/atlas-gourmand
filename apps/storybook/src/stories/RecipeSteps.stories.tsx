import type { Meta, StoryObj } from "@storybook/react-vite";
import { Polaroid, RecipeSteps, StoryCard, type RecipeStep } from "@atlas-gourmand/ui";
import { IconNotebook } from "@tabler/icons-react";
import { Icon } from "../icons";

const ROUTE: RecipeStep[] = [
  {
    title: "Le bouillon",
    duration: "3 h",
    body:
      "Faire frémir les os avec les oignons et le gingembre grillés, l'anis et la cannelle, sans " +
      "jamais bouillir.",
  },
  {
    title: "L'écume",
    body: "Écumer régulièrement : un bouillon de phở se juge à sa clarté.",
    note: "rue Bát Đàn, la patronne écumait toutes les vingt minutes sans jamais s'asseoir",
  },
  {
    title: "Les nouilles",
    duration: "30 s",
    body: "Plonger les bánh phở 30 s dans l'eau chaude, pas plus, puis les répartir dans les bols.",
  },
  {
    title: "Le dressage",
    body:
      "Poser les tranches de bœuf cru sur les nouilles : le bouillon brûlant les saisit. Servir " +
      "sans attendre.",
  },
];

const meta: Meta<typeof RecipeSteps> = {
  title: "Recipe/RecipeSteps",
  component: RecipeSteps,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "The route to follow: the recipe's steps drawn like an itinerary on a map " +
          "— numbered milestones circled in ink, linked by the journal's dotted line, which stops " +
          "at the last gesture.\n\n" +
          "**One step = one gesture.** `title` fits in two or three words and names the gesture " +
          "(« Le bouillon », « L'écume »); it doesn't summarize the sentence that follows, and it's optional " +
          "when the gesture speaks for itself. `body` is written in the infinitive, like a French recipe book " +
          "(« Faire dorer l'ail », « L'égoutter » — ADR 0015), concrete and sensory, never the neutral prose of a " +
          "technical data sheet: one action, a sentence; several, a list of one action a line (five at most), which " +
          "marks itself `data-route-marks` — each line's dot then sits on the dotted line, where the route says " +
          "(`--route-mark-x`, `--route-mark-clear`), and the last step's line runs down to its last dot. The site's " +
          "step text draws those lines (« Site/Mockup », a recipe page); the stories here keep plain sentences.\n\n" +
          "**Duration.** `duration` states how long the step takes (« 3 h », « une nuit au frais »); " +
          "it's an annotation read before getting started, not a timer: no countdown, " +
          "no icon. Only set it when it changes how you organize; don't repeat it in the " +
          "`body`.\n\n" +
          "**Aside.** `note` is the journal's handwritten line: what you learned on the spot, " +
          "a nuance or a memory, never one more instruction (that one belongs in the `body`). " +
          "One per recipe, or close to it — it's an aside, not a refrain.\n\n" +
          "**Pasted object.** `aside` holds what you pin onto the step: a `Polaroid` of the " +
          "gesture — the onion just before it blackens, the exact color of the broth —, or a " +
          "`StoryCard` when the anecdote deserves its own sheet. It sits below the instruction, outside its " +
          "measure: it carries its own width (`width` on the Polaroid). Those objects tilt " +
          "and get fastened; the route doesn't. One or two steps per recipe, never all of them — a journal " +
          "where every page is pinned no longer tells anything. Between `note` and `aside`, decide by " +
          "the weight of the aside: a handwritten line for a nuance, a sheet for a memory.\n\n" +
          "**Numbering.** `start` resumes the route partway along when it's split " +
          "into two stages (« La veille » / « Le jour même »): each leg stays an ordered " +
          "list, and the numbering doesn't restart at 1.\n\n" +
          "The component doesn't carry the section title — the screen sets its own « La route à " +
          "suivre » above it. The route doesn't tilt: it's recipe text, not an object " +
          "pasted into the journal.\n\n" +
          "**Language.** The route writes no word of its own — the numbers are drawn, the titles, bodies, " +
          "durations and asides are content, written in the page's language.",
      },
    },
  },
  args: { steps: ROUTE },
};
export default meta;
type Story = StoryObj<typeof RecipeSteps>;

export const Route: Story = { name: "The route to follow" };

export const NoAnnotations: Story = {
  name: "Gestures only",
  args: { steps: ROUTE.map(({ title, body }) => ({ title, body })) },
};

export const NoTitles: Story = {
  name: "No step titles",
  args: { steps: ROUTE.map(({ body }) => ({ body })) },
};

export const Resumed: Story = {
  name: "Resumed (on the day)",
  args: { steps: ROUTE.slice(2), start: 3 },
};

export const PastedObjects: Story = {
  name: "Gesture photo and journal note",
  parameters: {
    docs: {
      description: {
        story:
          "What you pinned along the way: the photo of the gesture at the moment it tips over, and the " +
          "torn-out sheet when the anecdote outgrows the handwritten line. Two steps out of four carry one " +
          "here — beyond that, the route disappears under the objects.",
      },
    },
  },
  args: {
    steps: [
      {
        ...ROUTE[0],
        aside: (
          <Polaroid
            width={230}
            tilt={-2}
            attach="tape"
            ink="sepia"
            caption="juste avant qu'ils noircissent"
            imageNote="oignons et gingembre sur la flamme"
          />
        ),
      },
      {
        ...ROUTE[1],
        note: undefined,
        aside: (
          <StoryCard
            title="Un bouillon clair"
            icon={<Icon icon={IconNotebook} size={22} />}
            place="Hà Nội"
            attach="pin"
            style={{ maxWidth: 440 }}
          >
            Un phở de Hanoï se juge d'abord à son bouillon, qui doit rester clair : l'écume s'ôte
            dès les premiers bouillons, puis le bouillon frémit sans jamais bouillir, ce qui
            remettrait le gras en suspension.
          </StoryCard>
        ),
      },
      ROUTE[2],
      ROUTE[3],
    ],
  },
};

export const NarrowColumn: Story = {
  name: "In a narrow column",
  parameters: {
    docs: {
      description: {
        story:
          "Below 480px of container — not viewport — the milestones shrink and the route " +
          "tightens: the same recipe in a side column of a wide screen compacts the same way.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 320 }}>
        <Story />
      </div>
    ),
  ],
};
