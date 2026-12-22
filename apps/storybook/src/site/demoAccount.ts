import type { BasketEntry, StoreArrangement } from "@atlas-gourmand/ui";
import { emptyJournal, type JournalData } from "@atlas-gourmand/site";
import type { AuthState, StoredAccount } from "./auth";

/*
 * The mockup's demo account — seed data for the fake auth service (`auth.ts`), never a real person:
 * Lou, who has kept the journal since March, cooked in six countries and earned seven labels. Signing
 * in with it shows real numbers; a new address opens a blank journal.
 */

/** The demo account's address and password — test values of the mockup, nothing else. */
export const DEMO_EMAIL = "lou@example.com";
export const DEMO_PASSWORD = "poivre-du-sichuan";

/** Lou's journal: what the stamps, the favorites and the history say happened. */
export function demoJournal(
  basket: BasketEntry[],
  layouts: Record<string, StoreArrangement>,
): JournalData {
  const base = emptyJournal(basket, layouts);
  return {
    ...base,
    cooked: [
      { id: "mrouzia-tagine", date: "2026-11-19" },
      { id: "cacio-e-pepe", date: "2026-11-12" },
      { id: "tom-kha-kai", date: "2026-11-10" },
      { id: "pho-chay", date: "2026-11-08" },
      { id: "som-tam", date: "2026-11-02" },
      { id: "kimchi", date: "2026-08-30" },
      { id: "bibimbap", date: "2026-07-15" },
      { id: "mole-poblano", date: "2026-06-21" },
      { id: "pho-ga", date: "2026-05-10" },
      { id: "bun-cha", date: "2026-04-02" },
      { id: "pho-bo", date: "2026-03-14" },
    ],
    cookedTimes: { "pho-bo": 3, "cacio-e-pepe": 2 },
    favorites: [
      "bibimbap",
      "shakshuka",
      "pao-de-queijo",
      "pho-bo",
      "hummus",
      "gazpacho",
      "mapo-tofu",
      "feijoada",
    ],
    history: {
      sheets: [
        { tab: "ingredients", id: "star-anise", date: "2026-03-14" },
        { tab: "gestures", id: "skim", date: "2026-03-14" },
        { tab: "ingredients", id: "fish-sauce", date: "2026-04-02" },
        { tab: "utensils", id: "krok", date: "2026-06-20" },
        { tab: "gestures", id: "pound", date: "2026-06-20" },
        { tab: "ingredients", id: "cilantro", date: "2026-09-12" },
        { tab: "utensils", id: "molcajete", date: "2026-10-05" },
        { tab: "gestures", id: "julienne", date: "2026-10-12" },
        { tab: "ingredients", id: "culantro", date: "2026-10-20" },
        { tab: "gestures", id: "simmer", date: "2026-10-28" },
      ],
      conversions: { us: "2026-09-02" },
      filled: [
        { recipe: "pho-ga", date: "2026-10-18" },
        { recipe: "pho-bo", date: "2026-10-19" },
        { recipe: "cacio-e-pepe", date: "2026-10-20" },
      ],
      listsDone: [{ store: "supermarket", date: "2026-10-21" }],
    },
    prefs: {
      ...base.prefs,
      avoid: ["no-pork"],
      allergies: ["no-sesame"],
      servings: 2,
    },
    // Every label earned but the last one: it waits, a dot on the header's icon.
    seenLabels: [
      "first-departure",
      "ten-covers",
      "sharp-blade",
      "golden-pestle",
      "bookworm",
      "full-basket",
      "list-done",
    ],
  };
}

export function demoAccount(
  basket: BasketEntry[],
  layouts: Record<string, StoreArrangement>,
): StoredAccount {
  return {
    id: "demo-lou",
    email: DEMO_EMAIL,
    password: DEMO_PASSWORD,
    name: "Lou",
    since: "2026-03-14",
    google: DEMO_EMAIL,
    confirmed: true,
    passwordChanged: "2026-10-02",
    journal: demoJournal(basket, layouts),
  };
}

/** The fake service's first state: the demo account alone, nobody signed in. */
export function demoAuthState(
  basket: BasketEntry[],
  layouts: Record<string, StoreArrangement>,
): AuthState {
  return { accounts: [demoAccount(basket, layouts)], links: [] };
}
