import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ShoppingList } from "./ShoppingList";
import { addToBasket } from "./basket";
import { DEMO_PANTRY } from "../recipe/scaling";

const opts = { pantry: DEMO_PANTRY };
const BASKET = addToBasket(
  [],
  [
    { ref: "nouilles-banh-pho", qty: 400, unit: "g" },
    { ref: "nuoc-mam", qty: 3, unit: "c. à s." },
  ],
  opts,
);

describe("ShoppingList", () => {
  it("suit la progression des articles cochés", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ShoppingList items={BASKET} onChange={onChange} />);
    expect(screen.getByText("0 / 2 dans le panier")).toBeInTheDocument();
    await user.click(screen.getByLabelText("400 g nouilles de riz bánh phở"));
    expect(screen.getByText("1 / 2 dans le panier")).toBeInTheDocument();
    expect(onChange).toHaveBeenLastCalledWith(["nouilles-banh-pho"]);
    await user.click(screen.getByLabelText("400 g nouilles de riz bánh phở"));
    expect(screen.getByText("0 / 2 dans le panier")).toBeInTheDocument();
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it("affiche la somme des recettes, sous le nom de la denrée", () => {
    // deux recettes, deux façons de nommer le même bœuf, deux unités de mesure
    const basket = addToBasket(
      addToBasket(
        [],
        [{ ref: "gite-de-boeuf", qty: 300, unit: "g", prep: "à trancher fin" }],
        opts,
      ),
      [
        {
          ref: "gite-de-boeuf",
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
    // le geste de la recette ne suit pas au marché
    expect(screen.queryByText(/trancher fin/)).not.toBeInTheDocument();
    expect(screen.getByText("bien persillé", { selector: "em" })).toBeInTheDocument();
  });

  it("laisse cohabiter sur la ligne ce qui ne se convertit pas", () => {
    const basket = addToBasket(
      [],
      [
        { ref: "gite-de-boeuf", qty: 300, unit: "g" },
        { ref: "gite-de-boeuf", qty: 2, unit: "tranche" },
      ],
      opts,
    );
    render(<ShoppingList items={basket} />);
    expect(screen.getByLabelText("300 g + 2 tranches gîte de bœuf")).toBeInTheDocument();
  });

  it("retire une ligne et oublie sa coche", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    const onChange = vi.fn();
    render(<ShoppingList items={BASKET} onRemove={onRemove} onChange={onChange} />);
    await user.click(screen.getByLabelText("3 c. à s. nuoc-mâm"));
    expect(onChange).toHaveBeenLastCalledWith(["nuoc-mam"]);
    await user.click(screen.getByRole("button", { name: "Retirer nuoc-mâm" }));
    expect(onRemove).toHaveBeenCalledWith("nuoc-mam");
    // la coche part avec la ligne : la denrée ne reviendra pas barrée d'avance
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it("propose « tout effacer » quand la liste peut se vider", async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    render(<ShoppingList items={BASKET} onClear={onClear} />);
    await user.click(screen.getByRole("button", { name: "Tout effacer" }));
    expect(onClear).toHaveBeenCalled();
  });

  it("ne pose ni retrait ni « tout effacer » sans rappel pour les traiter", () => {
    render(<ShoppingList items={BASKET} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("dit ce qu'il faut faire quand la liste est vide", () => {
    render(<ShoppingList items={[]} onClear={vi.fn()} />);
    expect(screen.getByText(/Rien dans la liste/)).toBeInTheDocument();
    expect(screen.getByText("0 / 0 dans le panier")).toBeInTheDocument();
    // rien à effacer : le pied de liste ne s'affiche pas
    expect(screen.queryByRole("button", { name: "Tout effacer" })).not.toBeInTheDocument();
  });
});
