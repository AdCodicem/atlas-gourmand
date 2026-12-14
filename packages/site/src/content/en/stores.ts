import type { stores as fr } from "../fr/stores";
import type { Words } from "../dataTexts";

/** The visitor's stores and the basket they find on arrival, in English. */
export const stores: Words<typeof fr> = {
  stores: {
    supermarket: {
      name: "My supermarket",
      note: "supermarket: world foods in a single aisle",
    },
    market: {
      name: "The Saturday market",
      note: "five stalls, the rest you get elsewhere",
    },
    "asian-grocery": {
      name: "The Asian grocery",
      note: "world grocery: one zone, one aisle",
    },
  },
  startingBasket: {
    "sea-bass-fillet": { note: "very fresh" },
    "red-onion": { prep: "thinly sliced" },
  },
};
