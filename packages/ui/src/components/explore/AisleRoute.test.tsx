import { useState, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nextProvider } from "react-i18next";
import { AisleRoute } from "./AisleRoute";
import { storeLayout, toggleShelf, type StoreLayout } from "./aisles";
import {
  basketEntry,
  demoBasket,
  type BasketEntry,
  type BasketLine,
  type BasketOptions,
} from "./basket";
import type { Ingredient, Pantry } from "../recipe/scaling";
import { DEMO_PANTRY } from "../recipe/scaling";
import { createUiI18n } from "../../i18n/i18n";

/** Pours and dresses at once: the lines the components draw. */
const addToBasket = (
  start: readonly BasketEntry[],
  items: Ingredient[],
  options: BasketOptions & { pantry: Pantry },
): BasketLine[] => demoBasket(items, options, start.map(basketEntry));

const BASKET = addToBasket(
  [],
  [
    { ref: "onion", qty: 2 },
    { ref: "lime", qty: 2 },
    { ref: "beef-shank", qty: 300, unit: "g" },
    { ref: "fish-sauce", qty: 3, unit: "tbsp" },
    { ref: "hoisin-sauce", qty: 2, unit: "tbsp" },
    { ref: "egg", qty: 6 },
  ],
  { pantry: DEMO_PANTRY },
);
const SUPER = storeLayout({ id: "super", name: "Mon supermarché", kind: "classic" });

function Harness({
  layout = SUPER,
  onChange,
}: {
  layout?: StoreLayout;
  onChange?: (c: string[]) => void;
}) {
  const [checked, setChecked] = useState<string[]>([]);
  return (
    <AisleRoute
      items={BASKET}
      layout={layout}
      checked={checked}
      onChange={(c) => {
        setChecked(c);
        onChange?.(c);
      }}
    />
  );
}

const aisleTitle = (name: RegExp) => screen.getByRole("button", { name });

describe("AisleRoute", () => {
  it("walks the aisles in the store's order, then what it hasn't under « Autres »", () => {
    render(<Harness layout={toggleShelf(SUPER, "dairy")} />);
    const titles = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(titles).toEqual([
      "Rayon 1 : Fruits et légumes0/2",
      "Rayon 2 : Boucherie0/1",
      "Rayon 3 : Produits du monde0/2",
      "Autres0/1",
    ]);
  });

  it("heads a supermarket's world aisle zone by zone", () => {
    render(<Harness />);
    const world = aisleTitle(/Produits du monde/).closest("section")!;
    expect(within(world).getByText("Asie du Sud-Est")).toBeInTheDocument();
    expect(within(world).getByText("Asie de l'Est")).toBeInTheDocument();
  });

  it("sends a checked line to its aisle's « Déjà pris », folded the first time", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    await user.click(screen.getByLabelText("2 oignons"));
    expect(onChange).toHaveBeenLastCalledWith(["onion"]);
    const produce = aisleTitle(/Fruits et légumes/).closest("section")!;
    const taken = within(produce).getByRole("button", { name: /Déjà pris/ });
    expect(taken).toHaveAttribute("aria-expanded", "false");
    expect(within(produce).queryByLabelText("2 oignons")).not.toBeInTheDocument();
    await user.click(taken);
    expect(within(produce).getByLabelText("2 oignons")).toBeChecked();
  });

  it("folds a finished aisle and opens its « Déjà pris » for good", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByLabelText("2 oignons"));
    await user.click(screen.getByLabelText("2 citrons verts"));
    const toggle = aisleTitle(/Fruits et légumes/);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
    await user.click(toggle);
    const produce = toggle.closest("section")!;
    expect(within(produce).getByRole("button", { name: /Déjà pris/ })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    // Unchecking a line of an aisle folded that way: it stays open, and so does « Déjà pris ».
    await user.click(within(produce).getByLabelText("2 citrons verts"));
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(within(produce).getByRole("button", { name: /Déjà pris/ })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  it("opens again an aisle it folded itself when a line is unchecked elsewhere", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Harness />);
    await user.click(screen.getByLabelText("300 g gîte de bœuf"));
    expect(aisleTitle(/Boucherie/)).toHaveAttribute("aria-expanded", "false");
    // the drawer unchecks it: same basket, the page hears of it through `checked`
    rerender(<AisleRoute items={BASKET} layout={SUPER} checked={[]} onChange={() => {}} />);
    expect(aisleTitle(/Boucherie/)).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByLabelText("300 g gîte de bœuf")).not.toBeChecked();
  });

  it("folds and unfolds an aisle from its title", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(aisleTitle(/Boucherie/));
    expect(screen.queryByLabelText("300 g gîte de bœuf")).not.toBeInTheDocument();
    await user.click(aisleTitle(/Boucherie/));
    expect(screen.getByLabelText("300 g gîte de bœuf")).toBeInTheDocument();
  });

  it("says so when the list is empty", () => {
    render(<AisleRoute items={[]} layout={SUPER} checked={[]} onChange={() => {}} />);
    expect(screen.getByText(/Rien dans la liste/)).toBeInTheDocument();
  });
});

describe("AisleRoute in English", () => {
  const english = (ui: ReactNode) =>
    render(<I18nextProvider i18n={createUiI18n("en")}>{ui}</I18nextProvider>);

  it("names the aisles and their zones in English, the stop's number for the ear", () => {
    english(<Harness layout={toggleShelf(SUPER, "dairy")} />);
    const titles = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(titles).toEqual([
      "Aisle 1: Produce0/2",
      "Aisle 2: Meat0/1",
      "Aisle 3: World foods0/2",
      "Other0/1",
    ]);
    const world = aisleTitle(/World foods/).closest("section")!;
    expect(within(world).getByText("Southeast Asia")).toBeInTheDocument();
    expect(within(world).getByText("East Asia")).toBeInTheDocument();
  });

  it("files a checked line under « Already picked up »", async () => {
    const user = userEvent.setup();
    english(<Harness />);
    await user.click(screen.getByRole("checkbox", { name: /oignons/ }));
    expect(screen.getByRole("button", { name: /^Already picked up/ })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("says so when the list is empty", () => {
    english(<AisleRoute items={[]} layout={SUPER} checked={[]} onChange={() => {}} />);
    expect(screen.getByText(/^Nothing on the list/)).toBeInTheDocument();
  });
});
