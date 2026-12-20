import type { EncyclopediaTexts } from "../ingredientSheetTexts";

/** The encyclopedia's shared tables in French — the journal's own words. */
export const encyclopedia = {
  offerKinds: {
    fresh: "Frais",
    frozen: "Surgelé",
    dried: "Séché",
    seeds: "À semer",
    plant: "En pot",
    bottle: "Bouteille",
    whole: "Entier",
    ground: "Moulu",
    kit: "Kit",
    single: "À l'unité",
    serving: "Service",
    stone: "Pierre",
    clay: "Terre cuite",
    bag: "Paquet",
  },
  ingredientCategories: {
    herb: "Herbes",
    spice: "Épices",
    condiment: "Condiments",
    starch: "Farines et fécules",
    cheese: "Fromages",
  },
  ingredientCategorySingular: {
    herb: "Herbe",
    spice: "Épice",
    condiment: "Condiment",
    starch: "Fécule",
    cheese: "Fromage",
  },
} satisfies EncyclopediaTexts;
