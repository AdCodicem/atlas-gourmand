import { useEffect, useState } from "react";
import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AisleArranger } from "./AisleArranger";
import { storeLayout, type StoreLayout } from "./aisles";
import { addToBasket } from "./basket";
import { DEMO_PANTRY } from "../recipe/scaling";

const BASKET = addToBasket(
  [],
  [
    { ref: "onion", qty: 2 },
    { ref: "lime", qty: 2 },
    { ref: "fish-sauce", qty: 3, unit: "tbsp" },
    { ref: "banh-pho-noodles", qty: 400, unit: "g" },
    { ref: "hoisin-sauce", qty: 2, unit: "tbsp" },
  ],
  { pantry: DEMO_PANTRY },
);
const SUPER = storeLayout({ id: "super", name: "Mon supermarché", kind: "classic" });

let latest: StoreLayout = SUPER;
function Harness({ initial = SUPER }: { initial?: StoreLayout }) {
  const [layout, setLayout] = useState(initial);
  useEffect(() => {
    latest = layout;
  });
  return (
    <AisleArranger
      items={BASKET}
      layout={layout}
      onLayoutChange={(l) => {
        latest = l;
        setLayout(l);
      }}
      onReset={() => setLayout(initial)}
    />
  );
}

const row = (name: string) =>
  screen.getByRole("button", { name: new RegExp(`^${name}`) }).closest("li")!;

describe("AisleArranger", () => {
  it("moves an aisle with its buttons and its grip's arrow keys", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole("button", { name: "Descendre Fruits et légumes" }));
    expect(latest.order.slice(0, 2)).toEqual(["bakery", "produce"]);
    const grip = screen.getByRole("button", { name: /^Déplacer Fruits et légumes/ });
    grip.focus();
    await user.keyboard("{ArrowUp}");
    expect(latest.order.slice(0, 2)).toEqual(["produce", "bakery"]);
    expect(screen.getByRole("button", { name: /^Déplacer Fruits et légumes/ })).toHaveFocus();
  });

  it("takes an aisle out of this store and puts it back, where it was", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole("button", { name: "Absent de ce magasin : Boucherie" }));
    expect(latest.hidden).toEqual(["meat"]);
    expect(within(row("Boucherie")).getByText("absent de ce magasin")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Remettre dans ce magasin : Boucherie" }));
    expect(latest.hidden).toEqual([]);
    expect(latest.order).toEqual(SUPER.order);
  });

  it("orders an aisle's lines with the arrow keys", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole("button", { name: /^Fruits et légumes/ }));
    screen.getByRole("button", { name: /^Déplacer citron vert/ }).focus();
    await user.keyboard("{ArrowUp}");
    expect(latest.lineOrder.produce).toEqual(["lime", "onion"]);
  });

  it("files a foodstuff on another aisle from its menu, and puts it back home", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole("button", { name: /^Fruits et légumes/ }));
    await user.click(screen.getByRole("button", { name: "Changer de rayon : oignon" }));
    const menu = screen.getByRole("menu", { name: "Changer de rayon : oignon" });
    expect(within(menu).getByRole("menuitemradio", { name: /Fruits et légumes/ })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await user.click(within(menu).getByRole("menuitemradio", { name: /Traiteur/ }));
    expect(latest.moves).toEqual({ onion: "deli" });
    // the aisle it went to opens, to show it there
    expect(screen.getByRole("button", { name: /^Traiteur/ })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(within(row("Traiteur")).getByText("rangé ici par toi")).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Remettre oignon à sa place : fruits et légumes" }),
    );
    expect(latest.moves).toEqual({});
  });

  it("orders the zones of a supermarket's « produits du monde », a line only within its zone", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole("button", { name: /^Produits du monde/ }));
    screen.getByRole("button", { name: /^Déplacer Asie de l'Est dans le rayon/ }).focus();
    await user.keyboard("{ArrowUp}");
    expect(latest.zoneOrder.slice(0, 2)).toEqual(["east-asia", "southeast-asia"]);
    // the hoisin is the only east-asian line: nowhere to go
    screen.getByRole("button", { name: /^Déplacer sauce hoisin/ }).focus();
    const before = latest;
    await user.keyboard("{ArrowDown}");
    expect(latest).toBe(before);
  });

  it("puts the store back as it was", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole("button", { name: "Descendre Boulangerie" }));
    expect(latest.order).not.toEqual(SUPER.order);
    await user.click(screen.getByRole("button", { name: "Remettre ce magasin comme au départ" }));
    expect(latest.order).toEqual(SUPER.order);
  });
});
