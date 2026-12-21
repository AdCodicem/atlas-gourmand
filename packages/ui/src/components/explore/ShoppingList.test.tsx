import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nextProvider } from "react-i18next";
import { ShoppingList } from "./ShoppingList";
import {
  basketEntry,
  demoBasket,
  type BasketEntry,
  type BasketLine,
  type BasketOptions,
} from "./basket";
import { DEMO_PANTRY, type Ingredient, type Pantry } from "../recipe/scaling";
import { createUiI18n } from "../../i18n/i18n";

/** Pours and dresses at once: the lines the components draw. */
const addToBasket = (
  start: readonly BasketEntry[],
  items: Ingredient[],
  options: BasketOptions & { pantry: Pantry },
): BasketLine[] => demoBasket(items, options, start.map(basketEntry));

const opts = { pantry: DEMO_PANTRY };
const BASKET = addToBasket(
  [],
  [
    { ref: "banh-pho-noodles", qty: 400, unit: "g" },
    { ref: "fish-sauce", qty: 3, unit: "tbsp" },
  ],
  opts,
);

describe("ShoppingList", () => {
  it("tracks the progress of checked items", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ShoppingList items={BASKET} onChange={onChange} />);
    expect(screen.getByText("0 / 2 dans le panier")).toBeInTheDocument();
    await user.click(screen.getByLabelText("400 g nouilles de riz bánh phở"));
    expect(screen.getByText("1 / 2 dans le panier")).toBeInTheDocument();
    expect(onChange).toHaveBeenLastCalledWith(["banh-pho-noodles"]);
    await user.click(screen.getByLabelText("400 g nouilles de riz bánh phở"));
    expect(screen.getByText("0 / 2 dans le panier")).toBeInTheDocument();
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it("shows the sum across recipes, under the foodstuff's name", () => {
    // two recipes, two ways of naming the same beef, two units of measure
    const basket = addToBasket(
      addToBasket([], [{ ref: "beef-shank", qty: 300, unit: "g", prep: "à trancher fin" }], opts),
      [
        {
          ref: "beef-shank",
          name: "bœuf à fondue",
          qty: 0.2,
          unit: "kg",
          note: "bien persillé",
        },
      ],
      opts,
    );
    render(<ShoppingList items={basket} />);
    expect(screen.getByLabelText("500 g gîte de bœuf bien persillé")).toBeInTheDocument();
    // the recipe's gesture doesn't follow to the market
    expect(screen.queryByText(/trancher fin/)).not.toBeInTheDocument();
    expect(screen.getByText("bien persillé", { selector: "em" })).toBeInTheDocument();
  });

  it("lets amounts that don't convert share the line", () => {
    const basket = addToBasket(
      [],
      [
        { ref: "beef-shank", qty: 300, unit: "g" },
        { ref: "beef-shank", qty: 2, unit: "slice" },
      ],
      opts,
    );
    render(<ShoppingList items={basket} />);
    expect(screen.getByLabelText("300 g + 2 tranches gîte de bœuf")).toBeInTheDocument();
  });

  it("removes a line and forgets its check mark", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    const onChange = vi.fn();
    render(<ShoppingList items={BASKET} onRemove={onRemove} onChange={onChange} />);
    await user.click(screen.getByLabelText("3 c. à s. nuoc-mâm"));
    expect(onChange).toHaveBeenLastCalledWith(["fish-sauce"]);
    await user.click(screen.getByRole("button", { name: "Retirer nuoc-mâm" }));
    expect(onRemove).toHaveBeenCalledWith("fish-sauce");
    // the check mark goes with the line: the foodstuff won't come back already struck through
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it("offers « tout effacer » (clear all) when the list can be emptied", async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    render(<ShoppingList items={BASKET} onClear={onClear} />);
    await user.click(screen.getByRole("button", { name: "Tout effacer" }));
    expect(onClear).toHaveBeenCalled();
  });

  it("renders neither remove nor « tout effacer » without a callback to handle them", () => {
    render(<ShoppingList items={BASKET} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("says what to do when the list is empty", () => {
    render(<ShoppingList items={[]} onClear={vi.fn()} />);
    expect(screen.getByText(/Rien dans la liste/)).toBeInTheDocument();
    expect(screen.getByText("0 / 0 dans le panier")).toBeInTheDocument();
    // nothing to clear: the list footer isn't shown
    expect(screen.queryByRole("button", { name: "Tout effacer" })).not.toBeInTheDocument();
  });

  it("opens the sheet of the lines that have one", async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    render(
      <ShoppingList items={BASKET} onOpen={onOpen} openable={(ref) => ref === "fish-sauce"} />,
    );
    const buttons = screen.getAllByRole("button", { name: /^Où trouver/ });
    expect(buttons).toHaveLength(1);
    await user.click(buttons[0]);
    expect(onOpen).toHaveBeenCalledWith("fish-sauce");
  });

  it("ends a line that has a preview on the little card, whose link opens the sheet", async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    render(
      <ShoppingList
        items={BASKET}
        onOpen={onOpen}
        peek={(ref) =>
          ref === "fish-sauce"
            ? { heading: "Encyclopédie · condiment", name: "Nước mắm" }
            : undefined
        }
      />,
    );
    // the preview replaces the arrow on its line; the other line keeps the arrow
    expect(screen.getAllByRole("button", { name: /^Où trouver/ })).toHaveLength(1);
    await user.hover(screen.getByRole("button", { name: "Aperçu et adresses : nuoc-mâm" }));
    expect(await screen.findByRole("dialog", { name: "Aperçu : Nước mắm" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Voir la fiche" }));
    expect(onOpen).toHaveBeenCalledWith("fish-sauce");
  });
  it("forgets every check mark when the list is cleared", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ShoppingList items={BASKET} onChange={onChange} onClear={() => {}} />);
    await user.click(screen.getByLabelText("400 g nouilles de riz bánh phở"));
    await user.click(screen.getByRole("button", { name: "Tout effacer" }));
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it("shows the checks its parent holds, and only reports the changes", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { rerender } = render(
      <ShoppingList items={BASKET} checked={["fish-sauce"]} onChange={onChange} />,
    );
    expect(screen.getByText("1 / 2 dans le panier")).toBeInTheDocument();
    await user.click(screen.getByLabelText("400 g nouilles de riz bánh phở"));
    expect(onChange).toHaveBeenLastCalledWith(["fish-sauce", "banh-pho-noodles"]);
    // Nothing moves until the parent says so.
    expect(screen.getByText("1 / 2 dans le panier")).toBeInTheDocument();
    rerender(
      <ShoppingList
        items={BASKET}
        checked={["fish-sauce", "banh-pho-noodles"]}
        onChange={onChange}
      />,
    );
    expect(screen.getByText("2 / 2 dans le panier")).toBeInTheDocument();
  });
});

describe("ShoppingList in English", () => {
  const pantry: Pantry = {
    "banh-pho-noodles": { name: "bánh phở rice noodles", aisle: "world" },
    lime: { name: "lime", aisle: "produce" },
  };
  const basket = addToBasket(
    [],
    [
      { ref: "banh-pho-noodles", qty: 1500, unit: "g" },
      { ref: "lime", qty: 2 },
    ],
    { pantry },
  );

  it("writes its lines by the English grammar, and speaks English", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    render(
      <I18nextProvider i18n={createUiI18n("en")}>
        <ShoppingList items={basket} onRemove={onRemove} onClear={() => {}} onOpen={() => {}} />
      </I18nextProvider>,
    );
    expect(screen.getByRole("heading", { name: "Shopping list" })).toBeInTheDocument();
    expect(screen.getByText("0 / 2 in the basket")).toBeInTheDocument();
    await user.click(screen.getByLabelText("1.5 kg bánh phở rice noodles"));
    expect(screen.getByText("1 / 2 in the basket")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Where to find: limes" })).toHaveAttribute(
      "title",
      "Sheet and where to buy",
    );
    await user.click(screen.getByRole("button", { name: "Remove limes" }));
    expect(onRemove).toHaveBeenCalledWith("lime");
    expect(screen.getByRole("button", { name: "Clear all" })).toBeInTheDocument();
  });

  it("says what to do when the list is empty", () => {
    render(
      <I18nextProvider i18n={createUiI18n("en")}>
        <ShoppingList items={[]} />
      </I18nextProvider>,
    );
    expect(screen.getByText(/^Nothing on the list/)).toBeInTheDocument();
  });
});
