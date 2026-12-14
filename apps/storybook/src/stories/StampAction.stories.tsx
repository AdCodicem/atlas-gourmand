import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { StampAction } from "@atlas-gourmand/ui";
import { IconRubberStamp } from "@tabler/icons-react";
import { Icon } from "../icons";

const meta: Meta<typeof StampAction> = {
  title: "Recipe/StampAction",
  component: StampAction,
  parameters: {
    docs: {
      description: {
        component:
          "**The stamp is earned.** It's the last block of a recipe page: until the dish has been " +
          "cooked, the journal's slot stays empty — a dotted rectangle — and the prompt takes the " +
          "space beside it. On click, the country's stamp slams down into the slot (`heavy` wear, ghost double " +
          "strike) while the sheet absorbs the blow, then the date is written by hand.\n\n" +
          "**Page rule**: a recipe that carries this block shows no other stamp — not in its " +
          "header, nor anywhere else. A stamp already sitting at the top of the page would empty the gesture of its meaning; the " +
          "country stamp stays on the listing cards, where it situates the recipe instead of validating it.\n\n" +
          "**The gesture can't be undone**: a journal doesn't get un-stamped. The button never comes back, and " +
          "reopening an already-stamped recipe shows the stamp in place without replaying the strike. The strike " +
          "plays only after a click on the block: a stamp the screen learns of once the block is drawn (a journal " +
          "read from the device after the page hydrated) shows in place too.\n\n" +
          "**Secondary button, always.** The recipe page keeps its only primary for the shopping " +
          "list; the empty slot is enough to carry the invitation.\n\n" +
          "**Nothing frames it.** The block sits directly on the page — a frame would make it one more card, " +
          "and the slot's dotted outline already says something is missing. In a two-" +
          "column page, it closes the reading column: laid full width below a taller side " +
          "column, it would slip behind it.\n\n" +
          "**Voice**: *tutoiement* (informal *tu*) and a short question (« Tu l'as faite ? »), never an order or a promise of " +
          "reward. The annotation is handwritten, in the past tense and an implicit first person: " +
          "« goûtée le 4 septembre 2026 ». It lives beside the stamp, never on it — a stamp carries neither a " +
          "date nor a mention, only the country's motif.\n\n" +
          "**Controlled or not**: without `stamped`, the component keeps its own state — handy for an " +
          "isolated demo. With `stamped`, the screen decides, and the same stamp can then feed the " +
          "profile and mark the listings' `RecipeCard`s (`cooked`).\n\n" +
          "**Responsive**: the block follows its container. Below 420px wide, the slot moves above " +
          "the prompt instead of sitting beside it.\n\n" +
          "**Words and the date.** The prompt, the button and the annotation come from the `ui` catalog " +
          "(`stampAction.*`), in the reader's language — “Did you make it?”, “Stamp my journal”, “tasted on " +
          'September 4, 2026” in English. Pass the day as `note`: a `Date`, or an ISO day (`"2026-09-04"`), is ' +
          "written by that language's `Intl` format (an ISO day in UTC, so no time zone moves it); any other string " +
          "is an annotation already worded, written as is. Without `note`, the day the block was first shown.\n\n" +
          "**Seed.** `seed` (the recipe's id) is forwarded to the `Stamp`: given, it is the only input of the " +
          "wear and the « N° », so the stamp lands identical in every language; absent, they come from the printed " +
          "country and region.",
      },
    },
  },
  args: {
    countryCode: "VN",
    country: "Việt Nam",
    region: "Hanoï",
    icon: <Icon icon={IconRubberStamp} />,
  },
};
export default meta;
type Story = StoryObj<typeof StampAction>;

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story: "Click: the stamp comes down. Reload the story to get the blank journal back.",
      },
    },
  },
  render: (args) => (
    <div style={{ maxWidth: 620 }}>
      <StampAction {...args} />
    </div>
  ),
};

export const AlreadyStamped: Story = {
  name: "Already stamped",
  parameters: {
    docs: {
      description: {
        story:
          "The end state, as you find it when reopening the recipe: the stamp is in place, the date " +
          "is written, and nothing invites a click anymore. No animation replays.",
      },
    },
  },
  args: { stamped: true, note: "goûtée le 4 septembre 2026" },
  render: (args) => (
    <div style={{ maxWidth: 620 }}>
      <StampAction {...args} />
    </div>
  ),
};

export const NarrowColumn: Story = {
  name: "In a narrow column",
  parameters: {
    docs: {
      description: {
        story:
          "In a 320px column, the slot moves above the prompt and the stamp sits " +
          "smaller. Same component, same code — the container's width decides.",
      },
    },
  },
  args: { size: 120 },
  render: (args) => (
    <div style={{ width: 320 }}>
      <StampAction {...args} />
    </div>
  ),
};

export const Controlled: Story = {
  name: "Controlled by the screen",
  parameters: {
    docs: {
      description: {
        story:
          "`stamped` + `onStamp`: the screen holds the state, the component only flips when told to. " +
          "This wiring is what lets the same gesture increment the profile's journal.",
      },
    },
  },
  render: (args) => {
    const [stamped, setStamped] = useState(false);
    return (
      <div style={{ maxWidth: 620 }}>
        <StampAction {...args} stamped={stamped} onStamp={() => setStamped(true)} />
        <p style={{ marginTop: 16, font: "15px var(--font-body)", color: "var(--text-muted)" }}>
          screen state: {stamped ? "stamped" : "waiting"}
        </p>
      </div>
    );
  },
};
