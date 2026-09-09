import { describe, expect, it } from "vitest";
import { hydrateIngredient, pluralName, resolveIngredient, scaleQty, type Pantry } from "./scaling";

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

describe("scaleQty — denrées indivisibles et calibres", () => {
  const egg = { name: "œuf (pour le bò tái)", calibre: true };
  it("1,33 œuf pour 4 → 1 gros œuf", () => {
    expect(scaleQty(1.33, undefined, 4, 4, egg)).toEqual({
      qty: "1 gros",
      unit: "",
      name: "œuf (pour le bò tái)",
    });
  });
  it("arrondit à l'entier supérieur au-delà de 0,6 — et le calibre passe à « petit »", () => {
    // 1,33 × 8/4 = 2,66 : on en sert 3, donc un peu trop, donc petits
    expect(scaleQty(1.33, undefined, 8, 4, egg)).toEqual({
      qty: "3 petits",
      unit: "",
      name: "œufs (pour le bò tái)",
    });
  });
  it("laisse le nombre nu quand l'arrondi tombe presque juste", () => {
    // à moins d'un sixième de pièce près, le calibre ne rattrape rien de visible
    expect(scaleQty(2.9, undefined, 4, 4, egg)).toEqual({
      qty: "3",
      unit: "",
      name: "œufs (pour le bò tái)",
    });
    expect(scaleQty(3.1, undefined, 4, 4, egg)).toEqual({
      qty: "3",
      unit: "",
      name: "œufs (pour le bò tái)",
    });
  });
  it("sous la pièce, en sert une sans calibre", () => {
    // 0,4 œuf × 1/4 = 0,1 → plancher à 1 œuf, qu'aucune taille ne rattrape
    expect(scaleQty(0.4, undefined, 1, 4, egg)).toEqual({
      qty: "1",
      unit: "",
      name: "œuf (pour le bò tái)",
    });
    // 0,7 œuf en revanche s'arrondit à 1 : un petit
    expect(scaleQty(0.7, undefined, 4, 4, egg)).toEqual({
      qty: "1 petit",
      unit: "",
      name: "œuf (pour le bò tái)",
    });
  });
  it("accorde aussi le calibre, et l'unité si l'ingrédient en garde une", () => {
    // 2,4 œufs → 2 gros œufs
    expect(scaleQty(1.2, "œuf", 8, 4, { name: "œuf", calibre: true })).toEqual({
      qty: "2 gros",
      unit: "œufs",
      name: "œuf",
    });
  });
  it("prend le calibre féminin avec calibre: « f »", () => {
    expect(scaleQty(1.33, undefined, 4, 4, { name: "tomate", calibre: "f" })).toEqual({
      qty: "1 grosse",
      unit: "",
      name: "tomate",
    });
    expect(scaleQty(2.33, undefined, 4, 4, { name: "tomate", calibre: "f" })).toEqual({
      qty: "2 grosses",
      unit: "",
      name: "tomates",
    });
    expect(scaleQty(2.66, undefined, 4, 4, { name: "tomate", calibre: "f" })).toEqual({
      qty: "3 petites",
      unit: "",
      name: "tomates",
    });
  });
  it("whole seul arrondit sans jamais qualifier la taille", () => {
    // la badiane ne se coupe pas et ne se vend pas en calibres
    const anis = { name: "anis étoilé", whole: true };
    expect(scaleQty(3, undefined, 6, 4, anis)).toEqual({
      qty: "4",
      unit: "",
      name: "anis étoilés",
    });
    expect(scaleQty(3, undefined, 8, 4, anis)).toEqual({
      qty: "6",
      unit: "",
      name: "anis étoilés",
    });
    expect(scaleQty(3, undefined, 1, 4, anis)).toEqual({
      qty: "1",
      unit: "",
      name: "anis étoilé",
    });
  });
  it("transmet le calibre à une variante qui n'en donne pas", () => {
    const ing = {
      ref: "oeuf",
      name: "œuf",
      qty: 1.33,
      calibre: true as const,
      alternatives: [{ ref: "oeuf-de-caille", name: "œuf de caille" }],
    };
    expect(resolveIngredient(ing, 1).calibre).toBe(true);
  });
});

describe("accord du nom quand la quantité n'a pas d'unité", () => {
  it("accorde le nom et laisse la colonne des quantités nue", () => {
    expect(scaleQty(2, undefined, 8, 4, { name: "citron vert" })).toEqual({
      qty: "4",
      unit: "",
      name: "citrons verts",
    });
  });
  it("garde le singulier sous 2", () => {
    expect(scaleQty(2, undefined, 2, 4, { name: "citron vert" })).toEqual({
      qty: "1",
      unit: "",
      name: "citron vert",
    });
    // 1,5 reste singulier en français
    expect(scaleQty(2, undefined, 3, 4, { name: "oignon" })).toEqual({
      qty: "1 ½",
      unit: "",
      name: "oignon",
    });
  });
  it("laisse le nom intact quand une unité porte déjà l'accord", () => {
    expect(scaleQty(1, "botte", 8, 4, { name: "coriandre" })).toEqual({
      qty: "2",
      unit: "bottes",
      name: "coriandre",
    });
  });
  it("s'arrête à la première préposition, élision ou parenthèse", () => {
    expect(pluralName("bâton de cannelle", 2)).toBe("bâtons de cannelle");
    expect(pluralName("gousse d'ail", 3)).toBe("gousses d'ail");
    expect(pluralName("œuf (pour le bò tái)", 2)).toBe("œufs (pour le bò tái)");
  });
  it("suit les pluriels irréguliers utiles en cuisine", () => {
    expect(pluralName("anis étoilé", 3)).toBe("anis étoilés"); // -s invariable
    expect(pluralName("chou chinois", 2)).toBe("choux chinois"); // -ou en -x, -ois invariable
    expect(pluralName("poireau nouveau", 2)).toBe("poireaux nouveaux"); // -eau en -x
    expect(pluralName("bocal", 2)).toBe("bocaux"); // -al en -aux
    expect(pluralName("clou de girofle", 4)).toBe("clous de girofle"); // -ou en -s
  });
  it("laisse la main sur les appositions avec plural", () => {
    expect(pluralName("piment oiseau", 2)).toBe("piments oiseaux"); // sur-accordé sans surcharge
    expect(
      scaleQty(2, undefined, 4, 4, { name: "piment oiseau", plural: "piments oiseau" }),
    ).toEqual({ qty: "2", unit: "", name: "piments oiseau" });
  });
  it("ne transmet pas le pluriel écrit à la main à une variante", () => {
    const ing = {
      ref: "piment-oiseau",
      name: "piment oiseau",
      qty: 2,
      plural: "piments oiseau",
      alternatives: [{ ref: "piment-vert", name: "piment vert" }],
    };
    expect(resolveIngredient(ing, 1).plural).toBeUndefined();
    expect(resolveIngredient(ing, 0).plural).toBe("piments oiseau");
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

describe("hydrateIngredient — la recette et le catalogue", () => {
  const pantry: Pantry = {
    oeuf: { name: "œuf", aisle: "crèmerie", calibre: true },
    "piment-oiseau": { name: "piment oiseau", aisle: "primeur", plural: "piments oiseau" },
  };

  it("descend le nom et les accords de la denrée dans la recette", () => {
    const ing = hydrateIngredient({ ref: "oeuf", qty: 1.33 }, pantry);
    expect(ing.name).toBe("œuf");
    expect(ing.calibre).toBe(true);
    expect(scaleQty(ing.qty, ing.unit, 4, 4, ing)).toEqual({
      qty: "1 gros",
      unit: "",
      name: "œuf",
    });
  });

  it("laisse la recette réécrire le nom et forcer un accord", () => {
    const ing = hydrateIngredient(
      { ref: "oeuf", name: "œuf de poule", qty: 2, calibre: false },
      pantry,
    );
    expect(ing.name).toBe("œuf de poule");
    expect(ing.calibre).toBe(false);
  });

  it("écrit la ref telle quelle quand rien ne la nomme", () => {
    expect(hydrateIngredient({ ref: "yuzu", qty: 1 }).name).toBe("yuzu");
  });

  it("ne transmet pas le geste à une variante — la denrée a changé", () => {
    const ing = {
      ref: "gite-de-boeuf",
      qty: 300,
      unit: "g",
      prep: "à trancher fin",
      alternatives: [{ ref: "tofu-ferme" }],
    };
    expect(resolveIngredient(ing, 1).prep).toBeUndefined();
    expect(resolveIngredient(ing, 0).prep).toBe("à trancher fin");
  });
});
