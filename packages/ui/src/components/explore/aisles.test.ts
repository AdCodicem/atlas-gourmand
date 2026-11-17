import { describe, expect, it } from "vitest";
import {
  AISLES,
  AISLE_LABELS,
  OTHERS,
  WORLD_ZONES,
  ZONE_LABELS,
  aisleLabel,
  fileLine,
  homeShelf,
  moveLine,
  moveShelf,
  moveZone,
  orderOnShelf,
  setLineOrder,
  setShelfOrder,
  setZoneOrder,
  shelfLabel,
  standOf,
  storeLayout,
  toggleShelf,
  unfileLine,
  walk,
  zoneGroups,
  zoneLabel,
} from "./aisles";
import { isPseudo, PSEUDO } from "../../i18n/pseudo";
import { addToBasket } from "./basket";
import { DEMO_PANTRY } from "../recipe/scaling";

const BASKET = addToBasket(
  [],
  [
    { ref: "onion", qty: 2 },
    { ref: "star-anise", qty: 3 },
    { ref: "fish-sauce", qty: 3, unit: "tbsp" },
    { ref: "hoisin-sauce", qty: 2, unit: "tbsp" },
    { ref: "banh-pho-noodles", qty: 400, unit: "g" },
    { ref: "thai-basil", qty: 0.5, unit: "bunch" },
    { ref: "beef-shank", qty: 300, unit: "g" },
    { ref: "egg", qty: 6 },
  ],
  { pantry: DEMO_PANTRY },
);
const line = (ref: string) => BASKET.find((l) => l.ref === ref)!;
const refs = (lines: { ref: string }[]) => lines.map((l) => l.ref);

const SUPER = storeLayout({ id: "super", name: "Mon supermarché", kind: "classic" });
const ASIAN = storeLayout({ id: "asian", name: "L'épicerie asiatique", kind: "world" });

describe("storeLayout", () => {
  it("gives a supermarket every aisle, in the default walking order", () => {
    expect(SUPER.order).toEqual([...AISLES]);
    expect(SUPER.hidden).toEqual([]);
    expect(SUPER.zoneOrder).toEqual([...WORLD_ZONES]);
  });

  it("gives a world grocery its zones instead of « produits du monde », its nature aisles hidden", () => {
    expect(ASIAN.order.slice(0, WORLD_ZONES.length)).toEqual([...WORLD_ZONES]);
    expect(ASIAN.order).not.toContain("world");
    expect(ASIAN.hidden).toContain("produce");
    expect(ASIAN.hidden).not.toContain("east-asia");
  });

  it("completes an order that forgot shelves, and drops the ones this kind has not", () => {
    const l = storeLayout({
      id: "x",
      name: "x",
      kind: "classic",
      order: ["frozen", "east-asia", "meat"],
    });
    expect(l.order.slice(0, 2)).toEqual(["frozen", "meat"]);
    expect(l.order).toHaveLength(AISLES.length);
  });
});

describe("where a line goes", () => {
  it("files a foodstuff by aisle in a supermarket, by zone in a world grocery", () => {
    expect(homeShelf(line("star-anise"), SUPER)).toBe("spices");
    expect(homeShelf(line("star-anise"), ASIAN)).toBe("east-asia");
    // no zone: its aisle, wherever the store
    expect(homeShelf(line("onion"), ASIAN)).toBe("produce");
  });

  it("sends a line whose shelf this store hasn't to « autres »", () => {
    expect(standOf(line("onion"), ASIAN)).toBe(OTHERS);
    expect(standOf(line("fish-sauce"), ASIAN)).toBe("southeast-asia");
    expect(standOf(line("onion"), toggleShelf(SUPER, "produce"))).toBe(OTHERS);
  });

  it("follows a foodstuff the visitor filed elsewhere, in this store only", () => {
    const asian = fileLine(ASIAN, line("thai-basil"), "produce");
    expect(standOf(line("thai-basil"), toggleShelf(asian, "produce"))).toBe("produce");
    expect(standOf(line("thai-basil"), SUPER)).toBe("produce");
    expect(standOf(line("thai-basil"), ASIAN)).toBe("southeast-asia");
  });

  it("forgets the choice when the foodstuff is filed back home", () => {
    const moved = fileLine(SUPER, line("onion"), "deli");
    expect(moved.moves).toEqual({ onion: "deli" });
    expect(fileLine(moved, line("onion"), "produce").moves).toEqual({});
    expect(unfileLine(moved, line("onion")).moves).toEqual({});
  });

  it("names a shelf in sentence case, « autres » included", () => {
    expect(shelfLabel("world")).toBe("Produits du monde");
    expect(shelfLabel("south-america")).toBe("Amérique du Sud");
    expect(shelfLabel(OTHERS)).toBe("Autres");
  });

  it("names a shelf in the reader's language", () => {
    expect(shelfLabel("world", "en")).toBe("World foods");
    expect(shelfLabel("south-america", "en")).toBe("South America");
    expect(shelfLabel(OTHERS, "en")).toBe("Other");
    expect(aisleLabel("spices", "en")).toBe("Spices, salt and pepper");
    expect(zoneLabel("caribbean", "en")).toBe("Caribbean");
    expect(isPseudo(shelfLabel("produce", PSEUDO))).toBe(true);
  });

  it("names every aisle and zone in every language, French by default", () => {
    for (const a of AISLES) {
      expect(aisleLabel(a)).toBe(AISLE_LABELS[a]);
      expect(aisleLabel(a, "en")).not.toBe(`aisles.${a}`);
    }
    for (const z of WORLD_ZONES) {
      expect(zoneLabel(z)).toBe(ZONE_LABELS[z]);
      expect(zoneLabel(z, "en")).not.toBe(`aisles.zones.${z}`);
    }
    expect(AISLE_LABELS.produce).toBe("Fruits et légumes");
    expect(ZONE_LABELS["east-asia"]).toBe("Asie de l'Est");
  });
});

describe("walk", () => {
  it("stops at the shelves that have something on the list, in walking order", () => {
    const { stops, others } = walk(BASKET, SUPER);
    expect(stops.map((s) => s.shelf)).toEqual(["produce", "meat", "dairy", "world", "spices"]);
    expect(others).toEqual([]);
  });

  it("follows the store's order, and leaves out what it hasn't", () => {
    const layout = toggleShelf(moveShelf(SUPER, "meat", -1), "dairy");
    const { stops, others } = walk(BASKET, layout);
    expect(stops.map((s) => s.shelf)).toEqual(["produce", "meat", "world", "spices"]);
    expect(SUPER.order.indexOf("meat")).toBe(2);
    expect(layout.order.indexOf("meat")).toBe(1);
    expect(refs(others)).toEqual(["egg"]);
  });

  it("orders a shelf's lines as the visitor placed them, the others last in basket order", () => {
    const layout = setLineOrder(SUPER, "produce", ["thai-basil"]);
    expect(refs(orderOnShelf([line("onion"), line("thai-basil")], "produce", layout))).toEqual([
      "thai-basil",
      "onion",
    ]);
  });

  it("groups a supermarket's « produits du monde » by zone, in the store's zone order", () => {
    const world = walk(BASKET, SUPER).stops.find((s) => s.shelf === "world")!.lines;
    expect(zoneGroups(world, SUPER).map((g) => g.zone)).toEqual(["southeast-asia", "east-asia"]);
    const flipped = moveZone(SUPER, ["southeast-asia", "east-asia"], "east-asia", -1);
    expect(zoneGroups(world, flipped).map((g) => g.zone)).toEqual(["east-asia", "southeast-asia"]);
  });
});

describe("rearranging", () => {
  it("swaps a shelf with its neighbor, and stops at either end", () => {
    expect(moveShelf(SUPER, "produce", -1)).toBe(SUPER);
    expect(moveShelf(SUPER, "produce", 1).order.slice(0, 2)).toEqual(["bakery", "produce"]);
  });

  it("only takes an order of the same shelves", () => {
    expect(setShelfOrder(SUPER, ["meat"])).toBe(SUPER);
    const reversed = [...SUPER.order].reverse();
    expect(setShelfOrder(SUPER, reversed).order).toEqual(reversed);
  });

  it("moves a line along its shelf", () => {
    const layout = moveLine(SUPER, BASKET, "thai-basil", -1);
    expect(layout.lineOrder.produce).toEqual(["thai-basil", "onion"]);
    expect(moveLine(layout, BASKET, "thai-basil", -1)).toBe(layout);
  });

  it("moves a line of « produits du monde » only among its own zone", () => {
    // noodles and nuoc-mâm (south-east), hoisin (east): the noodles can't jump the zone
    const world = refs(walk(BASKET, SUPER).stops.find((s) => s.shelf === "world")!.lines);
    expect(world).toEqual(["fish-sauce", "hoisin-sauce", "banh-pho-noodles"]);
    const up = moveLine(SUPER, BASKET, "banh-pho-noodles", -1);
    expect(up.lineOrder.world).toEqual(["banh-pho-noodles", "hoisin-sauce", "fish-sauce"]);
    expect(moveLine(SUPER, BASKET, "hoisin-sauce", -1)).toBe(SUPER);
  });

  it("files a line at a given place among its new shelf's lines", () => {
    const layout = fileLine(SUPER, line("egg"), "meat", ["egg", "beef-shank"]);
    expect(refs(walk(BASKET, layout).stops.find((s) => s.shelf === "meat")!.lines)).toEqual([
      "egg",
      "beef-shank",
    ]);
  });

  it("keeps the absent zones' slots when the present ones are reordered", () => {
    const layout = setZoneOrder(SUPER, ["south-america", "southeast-asia", "east-asia"]);
    expect(layout.zoneOrder.slice(0, 3)).toEqual(["south-america", "southeast-asia", "south-asia"]);
    expect(layout.zoneOrder.indexOf("east-asia")).toBe(WORLD_ZONES.indexOf("south-america"));
  });
});
