import type { StoreTexts } from "../dataTexts";

/** The visitor's stores and the basket they find on arrival, in French. */
export const stores = {
  stores: {
    supermarket: {
      name: "Mon supermarché",
      note: "supermarché : les produits du monde en un rayon",
    },
    market: {
      name: "Le marché du samedi",
      note: "cinq étals, le reste se prend ailleurs",
    },
    "asian-grocery": {
      name: "L'épicerie asiatique",
      note: "épicerie du monde : une zone, un rayon",
    },
  },
  startingBasket: {
    "sea-bass-fillet": { note: "extra-frais" },
    "red-onion": { prep: "en fines lamelles" },
  },
} satisfies StoreTexts;
