import { describe, expect, it } from "vitest";
import { scaleQty } from "./scaling";

describe("scaleQty — grammes et millilitres", () => {
  it("garde la quantité de base à servings identiques", () => {
    expect(scaleQty(400, "g", 4, 4)).toEqual({ qty: "400", unit: "g" });
  });
  it("arrondit au 10 le plus proche au-dessus de 100", () => {
    // 400 g × 6/4 = 600 ; 555 → 560
    expect(scaleQty(370, "g", 6, 4)).toEqual({ qty: "560", unit: "g" });
  });
  it("arrondit au 5 le plus proche entre 10 et 100", () => {
    // 60 g × 6/4 = 90 ; 62 × 1.5 = 93 → 95
    expect(scaleQty(62, "g", 6, 4)).toEqual({ qty: "95", unit: "g" });
  });
  it("arrondit au demi sous 10", () => {
    // 3 g × 5/4 = 3,75 → 4
    expect(scaleQty(3, "g", 5, 4)).toEqual({ qty: "4", unit: "g" });
  });
  it("bascule g → kg à 1000 avec virgule française", () => {
    expect(scaleQty(800, "g", 6, 4)).toEqual({ qty: "1,2", unit: "kg" });
  });
  it("bascule ml → l à 1000", () => {
    expect(scaleQty(2000, "ml", 4, 4)).toEqual({ qty: "2", unit: "l" });
  });
});

describe("scaleQty — œufs", () => {
  it("1,33 œuf pour 4 → 1 gros œuf", () => {
    expect(scaleQty(1.33, "œuf", 4, 4)).toEqual({ qty: "1 gros", unit: "œuf" });
  });
  it("arrondit à l'entier supérieur au-delà de 0,6", () => {
    // 1.33 × 8/4 = 2.66 → 3 œufs
    expect(scaleQty(1.33, "œuf", 8, 4)).toEqual({ qty: "3", unit: "œufs" });
  });
  it("jamais moins d'un œuf", () => {
    // 0,4 œuf × 1/4 = 0,1 → plancher à 1 œuf
    expect(scaleQty(0.4, "œuf", 1, 4)).toEqual({ qty: "1", unit: "œuf" });
  });
});

describe("scaleQty — unités comptables et cuillères", () => {
  it("utilise les fractions unicode", () => {
    // 3 c. à s. × 2/4 = 1.5 → « 1 ½ »
    expect(scaleQty(3, "c. à s.", 2, 4)).toEqual({ qty: "1 ½", unit: "c. à s." });
  });
  it("fraction seule sous 1", () => {
    // 1 botte × 2/4 = 0.5 → « ½ »
    expect(scaleQty(1, "botte", 2, 4)).toEqual({ qty: "½", unit: "botte" });
  });
  it("pluralise les unités comptables françaises", () => {
    expect(scaleQty(2, "oignon", 8, 4)).toEqual({ qty: "4", unit: "oignons" });
  });
  it("ne pluralise pas les unités déjà en s/x", () => {
    expect(scaleQty(1, "brins", 8, 4)).toEqual({ qty: "2", unit: "brins" });
  });
  it("gère l'absence d'unité", () => {
    expect(scaleQty(2, "", 6, 4)).toEqual({ qty: "3", unit: "" });
  });
});

describe("scaleQty — unités inconnues", () => {
  it("format français à une décimale, pluralisé", () => {
    expect(scaleQty(1, "sachet", 6, 4)).toEqual({ qty: "1,5", unit: "sachet" });
    expect(scaleQty(2, "sachet", 8, 4)).toEqual({ qty: "4", unit: "sachets" });
  });
});
