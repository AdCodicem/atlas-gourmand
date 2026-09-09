import { describe, expect, it } from "vitest";
import { addToBasket, formatLine, removeFromBasket } from "./basket";
import { DEMO_PANTRY, type Ingredient, type Pantry } from "../recipe/scaling";

const opts = { pantry: DEMO_PANTRY };
/** Ce qui s'écrit sur une ligne, mis à plat pour l'assertion. */
const written = (basket: ReturnType<typeof addToBasket>, ref: string) => {
  const line = basket.find((l) => l.ref === ref)!;
  const { amounts, name } = formatLine(line);
  return {
    qty: amounts.map((a) => (a.unit ? `${a.qty} ${a.unit}` : a.qty)).join(" + "),
    name,
    notes: line.notes,
  };
};

describe("addToBasket — regroupement par denrée", () => {
  it("réunit deux recettes qui n'écrivent pas la denrée pareil", () => {
    const pho: Ingredient[] = [
      { ref: "gite-de-boeuf", qty: 300, unit: "g", prep: "à trancher fin" },
    ];
    const autre: Ingredient[] = [
      { ref: "gite-de-boeuf", name: "bœuf à fondue", qty: 200, unit: "g" },
    ];
    const basket = addToBasket(addToBasket([], pho, opts), autre, opts);
    expect(basket).toHaveLength(1);
    // le nom du panier est celui du catalogue, pas la formulation d'une recette
    expect(written(basket, "gite-de-boeuf")).toEqual({
      qty: "500 g",
      name: "gîte de bœuf",
      notes: [],
    });
  });

  it("additionne à chaque ajout — repasser sur la recette double la quantité", () => {
    const items: Ingredient[] = [{ ref: "citron-vert", qty: 2 }];
    const once = addToBasket([], items, opts);
    const twice = addToBasket(once, items, opts);
    expect(written(once, "citron-vert")).toMatchObject({ qty: "2", name: "citrons verts" });
    expect(written(twice, "citron-vert")).toMatchObject({ qty: "4", name: "citrons verts" });
    // le panier reste une valeur : le premier n'a pas bougé
    expect(once[0].amounts[0].qty).toBe(2);
  });

  it("entre les quantités à l'échelle du nombre de personnes affiché", () => {
    const basket = addToBasket([], [{ ref: "nouilles-banh-pho", qty: 400, unit: "g" }], {
      ...opts,
      servings: 6,
      baseServings: 4,
    });
    expect(written(basket, "nouilles-banh-pho").qty).toBe("600 g");
  });

  it("retire une denrée du panier", () => {
    const basket = addToBasket(
      [],
      [
        { ref: "citron-vert", qty: 2 },
        { ref: "oignon", qty: 1 },
      ],
      opts,
    );
    expect(removeFromBasket(basket, "citron-vert").map((l) => l.ref)).toEqual(["oignon"]);
  });
});

describe("addToBasket — unités", () => {
  it("convertit le métrique avant d'additionner", () => {
    const basket = addToBasket(
      [],
      [
        { ref: "plat-de-cote", qty: 500, unit: "g" },
        { ref: "plat-de-cote", qty: 0.8, unit: "kg" },
      ],
      opts,
    );
    expect(basket[0].amounts).toEqual([{ qty: 1300, unit: "g" }]);
    expect(written(basket, "plat-de-cote").qty).toBe("1,3 kg");
  });

  it("convertit aussi les volumes, cl et dl compris", () => {
    const basket = addToBasket(
      [],
      [
        { ref: "eau", qty: 1, unit: "l" },
        { ref: "eau", qty: 25, unit: "cl" },
        { ref: "eau", qty: 5, unit: "dl" },
      ],
      opts,
    );
    expect(basket[0].amounts).toEqual([{ qty: 1750, unit: "ml" }]);
    expect(written(basket, "eau").qty).toBe("1,8 l");
  });

  it("laisse cohabiter ce qui ne se convertit pas", () => {
    const basket = addToBasket(
      [],
      [
        { ref: "gite-de-boeuf", qty: 300, unit: "g" },
        { ref: "gite-de-boeuf", qty: 2, unit: "tranche" },
      ],
      opts,
    );
    expect(written(basket, "gite-de-boeuf").qty).toBe("300 g + 2 tranches");
  });

  it("ne confond pas une cuillère avec un volume", () => {
    const basket = addToBasket(
      [],
      [
        { ref: "nuoc-mam", qty: 3, unit: "c. à s." },
        { ref: "nuoc-mam", qty: 20, unit: "ml" },
      ],
      opts,
    );
    expect(written(basket, "nuoc-mam").qty).toBe("3 c. à s. + 20 ml");
  });

  it("n'arrondit qu'à l'affichage, jamais à chaque ajout", () => {
    // trois tiers de cuillère font une cuillère ; trois quarts arrondis à la volée n'en
    // feraient que ¾ — l'arrondi doit rester le dernier geste.
    const tiers: Ingredient[] = [{ ref: "piment-cayenne", qty: 0.33, unit: "c. à c." }];
    let basket = addToBasket([], tiers, opts);
    basket = addToBasket(basket, tiers, opts);
    basket = addToBasket(basket, tiers, opts);
    expect(written(basket, "piment-cayenne").qty).toBe("1 c. à c.");
  });
});

describe("addToBasket — ce que la denrée emporte avec elle", () => {
  it("garde les critères d'achat, sans doublon, et laisse le geste sur la recette", () => {
    const basket = addToBasket(
      [],
      [
        { ref: "tomate", qty: 3, note: "bien mûre", prep: "à concasser" },
        { ref: "tomate", qty: 2, note: "bien mûre" },
        { ref: "tomate", qty: 1, note: "la plus douce" },
      ],
      opts,
    );
    expect(basket[0].notes).toEqual(["bien mûre", "la plus douce"]);
  });

  it("applique au total les accords du catalogue", () => {
    // l'œuf se vend en calibres : 1,33 × 2 recettes = 2,66, soit 3 petits œufs
    const basket = addToBasket(
      [],
      [
        { ref: "oeuf", qty: 1.33, prep: "pour le bò tái" },
        { ref: "oeuf", qty: 1.33 },
      ],
      opts,
    );
    expect(written(basket, "oeuf")).toMatchObject({ qty: "3 petits", name: "œufs" });
  });

  it("suit le pluriel écrit à la main par le catalogue", () => {
    const basket = addToBasket([], [{ ref: "piment-oiseau", qty: 4 }], opts);
    expect(written(basket, "piment-oiseau")).toMatchObject({ qty: "4", name: "piments oiseau" });
  });

  it("retient le rayon de la denrée", () => {
    const basket = addToBasket([], [{ ref: "citron-vert", qty: 2 }], opts);
    expect(basket[0].aisle).toBe("primeur");
  });

  it("se passe de catalogue quand la recette écrit tout elle-même", () => {
    const pantry: Pantry = {};
    const basket = addToBasket([], [{ ref: "yuzu", name: "yuzu", qty: 2 }], { pantry });
    expect(written(basket, "yuzu")).toMatchObject({ qty: "2", name: "yuzus" });
  });
});
