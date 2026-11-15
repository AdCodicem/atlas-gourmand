import type { Meta, StoryObj } from "@storybook/react-vite";
import type { JsonLd } from "@atlas-gourmand/ui";
import { homeStructuredData, recipeStructuredData } from "./seo";

/** The JSON-LD a page writes, laid out for reading. */
function Show({ data }: { data: JsonLd[] }) {
  return (
    <pre
      lang="en"
      style={{
        margin: 0,
        padding: 16,
        font: "12px/1.5 ui-monospace, monospace",
        whiteSpace: "pre-wrap",
        background: "var(--surface-inset)",
        color: "var(--text-body)",
        borderRadius: "var(--radius-md)",
      }}
    >
      {JSON.stringify(data, null, 2)}
    </pre>
  );
}

const meta: Meta<typeof Show> = {
  title: "Site/Structured data",
  component: Show,
  parameters: {
    docs: {
      description: {
        component:
          "What the mockup's pages tell a search engine, as schema.org JSON-LD — the same objects the " +
          'pages write into a `<script type="application/ld+json">` (`StructuredData`, `site/seo.tsx`). ' +
          "The shapes come from `@atlas-gourmand/ui` (`recipeJsonLd`, `breadcrumbJsonLd`, " +
          "`itemListJsonLd`, `websiteJsonLd`), the data from the site.\n\n" +
          "A recipe says **the journal's recipe as written**, never the reader's adaptation — a crawler " +
          "has no profile: its default choice, its ingredient lines scaled by `scaleQty`, its steps in " +
          "plain words (no « [[ref|…]] » left). Its trail is the `Breadcrumb` shown above it. Without a " +
          "photo there is no `image`, and Google shows no rich result: only the phở bò has one. The URLs " +
          "are absolute, on a placeholder origin until the site has its domain; the path carries the " +
          "language alone (« /fr/recettes/pho-bo »).",
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Show>;

export const Recipe: Story = { args: { data: recipeStructuredData("pho-bo") } };
export const Declination: Story = { args: { data: recipeStructuredData("pho-ga") } };
export const Home: Story = { args: { data: homeStructuredData() } };
