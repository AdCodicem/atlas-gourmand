import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { App } from "./App";
import type { AuthState } from "./auth";
import { storeArrangement } from "@atlas-gourmand/ui";
import { contentOf } from "@atlas-gourmand/site/content";
import { demoAuthState } from "./demoAccount";

/**
 * What the browser would keep, held in memory for a story: the demo account (Lou, since March, six
 * countries, eight labels), signed in until `expires` — or nobody signed in.
 */
function demoStorage(expires?: string): AuthState {
  const c = contentOf("fr");
  const layouts = Object.fromEntries(
    c.stores.map((st) => [st.layout.id, storeArrangement(st.layout)]),
  );
  const state = demoAuthState(c.startingBasket, layouts);
  return expires ? { ...state, session: { accountId: "demo-lou", expires } } : state;
}
const SIGNED_IN = "2099-01-01T00:00:00.000Z";
const RAN_OUT = "2000-01-01T00:00:00.000Z";

const meta: Meta<typeof App> = {
  title: "Site/Mockup",
  component: App,
  // The site opens in the toolbar's locale — the language its address would carry.
  render: (args, { globals }) => <App {...args} locale={args.locale ?? globals.locale} />,
  parameters: {
    layout: "fullscreen",
    // One preset per --bp-xs/sm/md/lg breakpoint, to review the mockup exactly
    // where the grids switch.
    viewport: {
      options: {
        mobile: { name: "Phone (375)", styles: { width: "375px", height: "812px" } },
        mobileLg: { name: "Large phone (480)", styles: { width: "480px", height: "900px" } },
        tablet: { name: "Tablet (768)", styles: { width: "768px", height: "1024px" } },
        laptop: { name: "Laptop (1024)", styles: { width: "1024px", height: "820px" } },
        desktop: { name: "Desktop (1280)", styles: { width: "1280px", height: "900px" } },
      },
    },
    docs: {
      description: {
        component:
          "Interactive mockup of the site — Home, Recipe (Phở bò), Map, Explore, Search, Conversions, the journal " +
          "(its page, its labels, the preferences, the account) and the sign-in pages. " +
          "The journal's icon sits beside the basket at every width: without an account everything works on the " +
          "device; the fake account service (`auth.ts`, memory and `localStorage`) opens the demo account — « Remplir " +
          "avec le compte de démo » on the sign-in page — and a sign-in merges the device's journal into it without a " +
          "question. Labels are computed from the journal's history; one earned during the visit sticks at the foot " +
          "of the page. The stories below open on a page with the browser's storage held in memory. " +
          "In-memory navigation through the shared Header (burger menu below 1024px). " +
          "Layout in `site.module.css`: mobile-first, switching at 480 / 768 / 1024 / 1280. " +
          "The Map screen drives `AtlasMap` (the list under the map follows the zoom level); Home shows " +
          "a read-only preview of it, and the recipe page stacks its travel journal and the `Waypoint`, then lays the " +
          "old postcard of the place across its foot, after the stamp (`Photo`, taped at its top corners). The Conversions screen sets the " +
          "`UnitConverter` over the pantry, above a memo of six tables computed by `convert` — " +
          "French spoons and household measures, a spoon of each foodstuff in grams, the thermostat, " +
          "then American, British and Australian measures; " +
          "the recipe page links to it under its ingredient list. " +
          "The site reads French or English — the toolbar's Locale, or the header's language switcher " +
          "(the same page at its address in the other language). A change of language re-labels what the app " +
          "holds in words: the basket from the other language's catalog (its buying criteria translated where " +
          "the content knows them), each store's name, and the cooking mode, which follows the cook's choice " +
          "into the page in the language now read — its session (servings, ready lines, steps, timers) holds no word.",
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof App>;

export const Mockup: Story = {};

export const Journal: Story = {
  name: "Journal, signed in",
  args: { storage: demoStorage(SIGNED_IN), start: { screen: "profile" } },
  parameters: {
    docs: {
      description: {
        story:
          "The demo account's journal: the passport photo's placeholder stapled to the page, real numbers counted " +
          "from its history, the last three labels, the stamps, the favorites, the recipes cooked most. A label not " +
          "seen yet put a dot on the header's icon; this page has shown it.",
      },
    },
  },
};

export const Labels: Story = {
  args: { storage: demoStorage(SIGNED_IN), start: { screen: "labels" } },
};

export const LabelPublicPage: Story = {
  name: "A label's public page",
  args: { storage: demoStorage(), start: { screen: "label", id: "golden-pestle" } },
};

export const PlacePage: Story = {
  name: "A department's explore page",
  parameters: {
    docs: {
      description: {
        story:
          "A place of a detailed country has its explore page (ADR 0016), at a hierarchical address — " +
          "« /fr/explorer/france/hauts-de-france/nord »: the trail up to France, then its recipes. A region's page " +
          "lists its departments that hold recipes, France's its regions.",
      },
    },
  },
  args: { storage: demoStorage(), start: { screen: "place", id: "FR-59" } },
};

export const RegionPage: Story = {
  name: "A region's explore page",
  args: { storage: demoStorage(), start: { screen: "place", id: "FR-HDF" } },
};

export const EncyclopediaIngredients: Story = {
  name: "Encyclopedia, the ingredients",
  parameters: {
    docs: {
      description: {
        story:
          "The encyclopedia's index, drawn by `@atlas-gourmand/site/encyclopedia` from its slice " +
          "(`encyclopediaIndexData`): the tabs, the filter by family, the tiles.",
      },
    },
  },
  args: { storage: demoStorage(), start: { screen: "encyclopedia", view: { tab: "ingredients" } } },
};

export const EncyclopediaGestures: Story = {
  name: "Encyclopedia, the gestures",
  args: { storage: demoStorage(), start: { screen: "encyclopedia", view: { tab: "gestures" } } },
};

export const IngredientSheet: Story = {
  name: "An ingredient's sheet",
  parameters: {
    docs: {
      description: {
        story:
          "A sheet, drawn from its slice (`sheetData`): « Dans le carnet » names the recipes that call for it, " +
          "its texts open the previews they cite; the address book, the add-to-list form, the search link and " +
          "the allergy warning are the mockup's, handed through the screen's slots.",
      },
    },
  },
  args: {
    storage: demoStorage(),
    start: { screen: "encyclopedia", view: { tab: "ingredients", item: "culantro" } },
  },
};

export const UtensilSheet: Story = {
  name: "A utensil's sheet",
  args: {
    storage: demoStorage(),
    start: { screen: "encyclopedia", view: { tab: "utensils", item: "krok" } },
  },
};

export const GestureSheet: Story = {
  name: "A gesture's sheet",
  args: {
    storage: demoStorage(),
    start: { screen: "encyclopedia", view: { tab: "gestures", item: "julienne" } },
  },
};

export const Preferences: Story = {
  name: "Preferences, without an account",
  args: { storage: demoStorage(), start: { screen: "preferences" } },
};

export const Account: Story = {
  args: { storage: demoStorage(SIGNED_IN), start: { screen: "account" } },
};

export const SignIn: Story = {
  name: "Sign in",
  args: { storage: demoStorage(), start: { screen: "signin" } },
  parameters: {
    docs: {
      description: {
        story:
          "A wrong pair gets one message, never which of the two; the demo account then opens the journal — the " +
          "device's journal merged into it, the page the reader came from opened again.",
      },
    },
  },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    await step("A wrong pair is said, without saying which", async () => {
      await userEvent.type(canvas.getByLabelText("Adresse e-mail"), "lou@example.com");
      await userEvent.type(canvas.getByLabelText("Mot de passe"), "pas-le-bon-mot");
      await userEvent.click(canvas.getByRole("button", { name: "Se connecter" }));
      await expect(await canvas.findByRole("alert")).toHaveTextContent("ne vont pas ensemble");
    });
    await step("The demo account opens the journal", async () => {
      await userEvent.click(canvas.getByRole("button", { name: "Remplir avec le compte de démo" }));
      await userEvent.click(canvas.getByRole("button", { name: "Se connecter" }));
      await expect(
        await canvas.findByRole("heading", { level: 1, name: "Le carnet de Lou" }),
      ).toBeInTheDocument();
    });
  },
};

export const SignUp: Story = {
  name: "Sign up, then confirm",
  args: { storage: demoStorage(), start: { screen: "signup" } },
  parameters: {
    docs: {
      description: {
        story:
          "The answer is the same whatever the address: a confirmation link is waiting in the reader's box " +
          "(the mockup shows it instead of mailing it), and no journal opens before it is followed. Following it " +
          "confirms the address and opens the journal.",
      },
    },
  },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    await step("A short password is said under its field, which takes the focus", async () => {
      await userEvent.type(canvas.getByLabelText("Ton prénom ou ton pseudo"), "Sam");
      await userEvent.type(canvas.getByLabelText("Adresse e-mail"), "sam@example.com");
      const password = canvas.getByLabelText("Mot de passe");
      await userEvent.type(password, "court");
      await userEvent.keyboard("{Enter}");
      await waitFor(() => expect(password).toHaveFocus());
      await expect(password).toHaveAttribute("aria-invalid", "true");
    });
    await step("A sign-up waits for its confirmation", async () => {
      await userEvent.type(canvas.getByLabelText("Mot de passe"), "-trois-graines");
      await userEvent.click(canvas.getByRole("button", { name: "Créer ton carnet" }));
      await expect(
        await canvas.findByRole("heading", { level: 1, name: "Regarde ta boîte" }),
      ).toBeInTheDocument();
    });
    await step("The link confirms the address and opens the journal", async () => {
      await userEvent.click(canvas.getByRole("button", { name: "Suivre le lien de confirmation" }));
      await expect(
        await canvas.findByRole("heading", { level: 1, name: "Le carnet de Sam" }),
      ).toBeInTheDocument();
    });
  },
};

export const SessionExpired: Story = {
  name: "Session expired",
  args: { storage: demoStorage(RAN_OUT), start: { screen: "recipe", id: "pho-bo" } },
  parameters: {
    docs: {
      description: {
        story:
          "The session ran out while the reader was away: the sign-in page says so, and signing in goes back to " +
          "the recipe they were reading.",
      },
    },
  },
};

/** The visible one among the elements a query found — the header shows the menu or the burger. */
const shown = <T extends HTMLElement>(els: T[]) => els.find((el) => el.checkVisibility())!;

export const KeyboardNavigation: Story = {
  name: "Keyboard navigation",
  parameters: {
    docs: {
      description: {
        story:
          "The keyboard's route through the site: the skip link first, straight to the heading; the arrows " +
          "from the search field into its suggestions and back; a new screen takes the focus on its heading " +
          "and names the tab — the menu's entries are real links (« /fr/carte »), followed in memory; " +
          "the « Affichage accessible » switch turns its four settings on, then off.",
      },
    },
  },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const root = document.documentElement;
    const burger = () => canvas.queryByRole("button", { name: /Ouvrir le menu|Fermer le menu/ });
    const openMenu = async () => {
      const b = burger();
      if (b?.checkVisibility() && b.getAttribute("aria-expanded") !== "true")
        await userEvent.click(b);
    };

    await step("The skip link is the first stop and lands on the heading", async () => {
      await userEvent.tab();
      await expect(canvas.getByRole("link", { name: "Aller au contenu" })).toHaveFocus();
      await userEvent.keyboard("{Enter}");
      await expect(canvas.getByRole("heading", { level: 1 })).toHaveFocus();
    });

    await step("The arrows go from the search field into its suggestions and back", async () => {
      if (burger()?.checkVisibility()) await openMenu();
      else await userEvent.click(canvas.getByRole("button", { name: "Rechercher" }));
      const field = shown(canvas.getAllByRole("searchbox", { name: "Rechercher une recette" }));
      await userEvent.click(field);
      await userEvent.type(field, "pho");
      const list = await canvas.findByRole("region", { name: "Suggestions" });
      await userEvent.keyboard("{ArrowDown}");
      await waitFor(() => expect(list.contains(document.activeElement)).toBe(true));
      await userEvent.keyboard("{ArrowUp}");
      await expect(field).toHaveFocus();
      await userEvent.clear(field);
      // Escape folds the list, then the field (wide) — or the burger menu (narrow)
      await userEvent.keyboard("{Escape}{Escape}");
      // wide: the magnifier takes the focus back as soon as it is there again
      if (!burger()?.checkVisibility())
        await expect(canvas.getByRole("button", { name: "Rechercher" })).toHaveFocus();
    });

    await step("A new screen takes the focus on its heading and names the tab", async () => {
      await openMenu();
      const nav = shown(canvas.getAllByRole("navigation", { name: "Menu principal" }));
      // A real address, followed in memory: the frame keeps its own URL.
      const entry = within(nav).getByRole("link", { name: "Carte" });
      await expect(entry).toHaveAttribute("href", "/fr/carte");
      await userEvent.click(entry);
      const h1 = await canvas.findByRole("heading", { level: 1, name: "La carte du carnet" });
      await waitFor(() => expect(h1).toHaveFocus());
      await expect(document.title).toBe("La carte · Atlas Gourmand");
      await openMenu();
      const again = shown(canvas.getAllByRole("navigation", { name: "Menu principal" }));
      await expect(within(again).getByRole("link", { name: "Carte" })).toHaveAttribute(
        "aria-current",
        "page",
      );
    });

    await step("The accessible display's switch turns its four settings on, then off", async () => {
      await openMenu();
      const wasOn = root.getAttribute("data-hand") === "off";
      const toggle = shown(canvas.getAllByRole("button", { name: "Affichage accessible" }));
      await userEvent.click(toggle);
      await expect(root.getAttribute("data-contrast")).toBe(wasOn ? null : "more");
      await expect(root.getAttribute("data-motion")).toBe(wasOn ? null : "reduce");
      await expect(toggle).toHaveAttribute("aria-pressed", wasOn ? "false" : "true");
      // back as it was, for the stories that follow
      await userEvent.click(toggle);
      await expect(root.getAttribute("data-hand")).toBe(wasOn ? "off" : null);
    });
  },
};
