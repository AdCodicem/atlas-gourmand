import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  homeData,
  homeStructuredData,
  recipeData,
  recipeStructuredData,
} from "@atlas-gourmand/site/content";
import { useLocale } from "../i18n";
import { ADDRESSES, alternates, recipeBetween } from "./seo";

/** A page the story writes the head data of. */
type Page = { screen: "recipe"; id: string } | { screen: "home" };

/**
 * What a page writes into its head, laid out for reading — in the language the toolbar's « Locale »
 * reads: its versions in the other languages, then its JSON-LD.
 */
function Show({ page }: { page: Page }) {
  const locale = useLocale();
  const recipe = page.screen === "recipe" ? recipeData(page.id, locale) : undefined;
  const jsonLd = recipe
    ? recipeStructuredData(recipe, ADDRESSES, recipeBetween(recipe))
    : homeStructuredData(homeData(locale), ADDRESSES);
  const links = alternates(page).map(
    ({ hreflang, href }) => `<link rel="alternate" hreflang="${hreflang}" href="${href}">`,
  );
  const script = `<script type="application/ld+json">\n${JSON.stringify(jsonLd, null, 2)}\n</script>`;
  return (
    <pre
      lang="en"
      // Code, not words: the same in every language — a translation tool (and the pseudo-locale's
      // test) leaves it alone.
      translate="no"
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
      {[...links, script].join("\n")}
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
          "What the mockup's pages tell a search engine, as the page writes it into its head: its versions " +
          'in the other languages (`<link rel="alternate" hreflang>`), then schema.org JSON-LD in a ' +
          '`<script type="application/ld+json">` — both written by `StructuredData` (`site/seo.tsx`). ' +
          "A recipe's and the home page's JSON-LD are written from the page's slice by " +
          "`@atlas-gourmand/site` (`recipeStructuredData`, `homeStructuredData`), which the site writes " +
          "into each page's head too; their shapes come from `@atlas-gourmand/ui` (`recipeJsonLd`, " +
          "`breadcrumbJsonLd`, `itemListJsonLd`, `websiteJsonLd`).\n\n" +
          "**In the page's language** — the toolbar's « Locale » here, the address on the site: names, " +
          "description and steps from the content, ingredient lines by that language's grammar " +
          "(« 1,5 kg os à moelle », “1.5 kg marrow bones”), cuisine, category and keywords from its " +
          "words, `inLanguage` its code, every URL in its language (« /fr/recettes/pho-bo », " +
          "“/en/recipes/pho-bo”), the trail starting at « Accueil » or “Home”. `alternates(route)` " +
          "names the page in every language — `fr`, `en`, and `x-default`, the French, the journal's " +
          "own language, for a reader whose language the site doesn't speak.\n\n" +
          "A recipe says **the journal's recipe as written**, never the reader's adaptation — a crawler " +
          "has no profile: its default choice, its ingredient lines scaled by `scaleQty`, its steps in " +
          "plain words (no « [[ref|…]] » left). Its trail is the `Breadcrumb` shown above it. Without a " +
          "photo there is no `image`, and Google shows no rich result: only the phở bò has one. The URLs " +
          "are absolute, on a placeholder origin until the site has its domain; the path carries the " +
          "language alone.",
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Show>;

export const Recipe: Story = { args: { page: { screen: "recipe", id: "pho-bo" } } };
export const Declination: Story = { args: { page: { screen: "recipe", id: "pho-ga" } } };
export const Home: Story = { args: { page: { screen: "home" } } };
