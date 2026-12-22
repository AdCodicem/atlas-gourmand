import { useEffect, useState } from "react";
import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nextProvider } from "react-i18next";
import { AisleArranger } from "./AisleArranger";
import { storeLayout, type StoreLayout } from "./aisles";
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
    { ref: "fish-sauce", qty: 3, unit: "tbsp" },
    { ref: "banh-pho-noodles", qty: 400, unit: "g" },
    { ref: "hoisin-sauce", qty: 2, unit: "tbsp" },
  ],
  { pantry: DEMO_PANTRY },
);
const SUPER = storeLayout({ id: "super", name: "Mon supermarché", kind: "classic" });
const ASIAN = storeLayout({ id: "asian", name: "L'épicerie asiatique", kind: "world" });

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
  // nosemgrep: javascript.lang.security.audit.detect-non-literal-regexp.detect-non-literal-regexp -- a test's own aisle names.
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

  it("announces a filing with the shelf in lower case, a zone's name too", async () => {
    const user = userEvent.setup();
    const { container } = render(<Harness initial={ASIAN} />);
    await user.click(screen.getByRole("button", { name: /^Fruits et légumes/ }));
    await user.click(screen.getByRole("button", { name: "Changer de rayon : oignon" }));
    await user.click(screen.getByRole("menuitemradio", { name: /Asie du Sud-Est/ }));
    expect(latest.moves).toEqual({ onion: "southeast-asia" });
    expect(container.querySelector("[aria-live]")).toHaveTextContent(
      "oignon : rangé en asie du sud-est",
    );
  });
});

describe("AisleArranger in English", () => {
  const english = (initial?: StoreLayout) =>
    render(
      <I18nextProvider i18n={createUiI18n("en")}>
        <Harness initial={initial} />
      </I18nextProvider>,
    );

  it("names its aisles and buttons in English, and announces each move", async () => {
    const user = userEvent.setup();
    const { container } = english();
    const live = container.querySelector("[aria-live]");
    await user.click(screen.getByRole("button", { name: "Move Produce down" }));
    expect(latest.order.slice(0, 2)).toEqual(["bakery", "produce"]);
    expect(live).toHaveTextContent("Produce: 2 of 17");
    expect(
      screen.getByRole("button", {
        name: "Move Produce, 2 of 17. Up and down arrows to move it.",
      }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Not in this store: Meat" }));
    expect(within(row("Meat")).getByText("not in this store")).toBeInTheDocument();
    expect(live).toHaveTextContent("Meat: not in this store");
    expect(screen.getByRole("button", { name: "Back in this store: Meat" })).toBeInTheDocument();
    expect(within(row("Bakery")).getByText("nothing to pick up")).toBeInTheDocument();
    expect(within(row("Produce")).getByText("2 items")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Put this store back the way it was" }),
    ).toBeInTheDocument();
  });

  it("files a foodstuff elsewhere and back, an aisle in lower case, a zone keeping its capitals", async () => {
    const user = userEvent.setup();
    const { container } = english();
    const live = container.querySelector("[aria-live]");
    await user.click(screen.getByRole("button", { name: /^Produce/ }));
    await user.click(screen.getByRole("button", { name: "Change aisle: oignon" }));
    await user.click(screen.getByRole("menuitemradio", { name: /Deli/ }));
    expect(live).toHaveTextContent("oignon: filed under deli");
    expect(within(row("Deli")).getByText("filed here by you")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Put oignon back in its place: produce" }));
    expect(live).toHaveTextContent("oignon: back in produce");
    expect(latest.moves).toEqual({});
  });

  it("keeps a zone's capitals inside a sentence", async () => {
    const user = userEvent.setup();
    const { container } = english(ASIAN);
    await user.click(screen.getByRole("button", { name: /^Produce/ }));
    await user.click(screen.getByRole("button", { name: "Change aisle: oignon" }));
    await user.click(screen.getByRole("menuitemradio", { name: /Southeast Asia/ }));
    expect(container.querySelector("[aria-live]")).toHaveTextContent(
      "oignon: filed under Southeast Asia",
    );
    expect(
      screen.getByRole("button", {
        name: "Move Southeast Asia, 1 of 29. Up and down arrows to move it.",
      }),
    ).toBeInTheDocument();
  });
});
