import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { App } from "./App";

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
          "Interactive mockup of the site — Home, Recipe (Phở bò), Map, Explore, Search, Conversions, Profile. " +
          "In-memory navigation through the shared Header (burger menu below 1024px). " +
          "Layout in `site.module.css`: mobile-first, switching at 480 / 768 / 1024 / 1280. " +
          "The Map screen drives `AtlasMap` (the list under the map follows the zoom level); Home shows " +
          "a read-only preview of it, and the recipe page slips the old postcard of the place beside the travel journal " +
          "(`Photo`, held by a paperclip), with the `Waypoint` below. The Conversions screen sets the " +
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
