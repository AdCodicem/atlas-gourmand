import { describe, expect, it } from "vitest";
import {
  applyJournalOp,
  avoided,
  dietsOf,
  emptyJournal,
  mergeJournals,
  reviveJournal,
  stampJournal,
  type JournalData,
} from "./journal";

describe("preferences", () => {
  it("lets a regime imply its « sans », and keeps pork apart from red meat", () => {
    expect(avoided({ regime: "pescatarian", avoid: [] })).toEqual([
      "no-red-meat",
      "no-pork",
      "no-poultry",
      "no-offal",
    ]);
    expect(avoided({ regime: "omnivore", avoid: ["no-red-meat"] })).toEqual(["no-red-meat"]);
  });

  it("hands the recipes the regime's key, the « sans », then the allergies, each once", () => {
    expect(
      dietsOf({ regime: "vegan", avoid: ["no-gluten"], allergies: ["no-sesame", "no-milk"] }),
    ).toEqual([
      "vegan",
      "no-red-meat",
      "no-pork",
      "no-poultry",
      "no-offal",
      "no-fish",
      "no-seafood",
      "no-milk",
      "no-gluten",
      "no-sesame",
    ]);
    expect(dietsOf({ regime: "omnivore", avoid: [], allergies: [] })).toEqual([]);
  });
});

describe("reviveJournal", () => {
  it("fills what an older journal lacks", () => {
    const j = reviveJournal({ favorites: ["pho-bo"] });
    expect(j.favorites).toEqual(["pho-bo"]);
    expect(j.prefs.regime).toBe("omnivore");
    expect(j.history.sheets).toEqual([]);
  });

  it("reads the device journal M03 to M05 wrote, every other field at its default", () => {
    const earlier = {
      cooked: [{ id: "pho-bo", date: "2026-11-02" }],
      cookedTimes: { "pho-bo": 1 },
      choices: { "pho-bo": { picks: {}, off: {}, groupsOff: {} } },
    };
    const j = reviveJournal(earlier);
    expect(j).toEqual({ ...emptyJournal(), ...earlier });
  });

  it("keeps a field it doesn't know, and starts afresh from what isn't a journal", () => {
    expect(reviveJournal({ later: 1 })).toMatchObject({ later: 1 });
    expect(reviveJournal("nonsense")).toEqual(emptyJournal());
    expect(reviveJournal({ prefs: null, history: [] }).prefs.regime).toBe("omnivore");
  });

  it("drops the words an earlier version kept in the basket and the stores (#196)", () => {
    const j = reviveJournal({
      basket: [
        {
          ref: "lime",
          name: "citron vert",
          aisle: "produce",
          amounts: [
            { qty: 2, unit: "" },
            { qty: 1, unit: "" },
            { qty: 0, unit: "g" },
            { qty: 50, unit: "cup" },
          ],
          notes: [
            "bien mûr",
            "pho-bo:garnish:lime",
            "pho-bo:garnish:lime",
            "Pho:x",
            `pho-bo:${"a".repeat(65)}:lime`,
          ],
        },
        { ref: "lime", amounts: [{ qty: 9, unit: "" }], notes: [] },
        { ref: "Citron Vert", amounts: [], notes: [] },
        { name: "sans ref" },
      ],
      checked: ["lime", "lime", "Citron vert", "a".repeat(65)],
      layouts: {
        supermarket: {
          id: "supermarket",
          name: "Supermarché",
          kind: "classic",
          order: ["produce", "produce", "meat"],
          hidden: [],
          moves: { lime: "world", "Pas une clé": "meat" },
          lineOrder: { produce: ["lime", "lime"], "not-a-shelf": ["lime"] },
          zoneOrder: ["east-asia", "produce"],
        },
        "corner-shop": { id: "corner-shop", order: ["produce"], hidden: [] },
        market: {
          id: "market",
          order: ["aisle-9", "bakery"],
          hidden: ["moon"],
          moves: { lime: "moon" },
        },
      },
    });
    expect(j.basket).toEqual([
      { ref: "lime", amounts: [{ qty: 3, unit: "" }], notes: ["pho-bo:garnish:lime"] },
    ]);
    expect(j.checked).toEqual(["lime"]);
    expect(j.layouts).toEqual({
      supermarket: {
        id: "supermarket",
        order: ["produce", "meat"],
        hidden: [],
        moves: { lime: "world" },
        lineOrder: { produce: ["lime"] },
        zoneOrder: ["east-asia"],
      },
      market: {
        id: "market",
        order: ["bakery"],
        hidden: [],
        moves: {},
        lineOrder: {},
        zoneOrder: [],
      },
    });
  });
  it("keeps no more of a store's shelf than the API takes, so a merge is never refused", () => {
    const refs = Array.from({ length: 320 }, (_, i) => `food-${i}`);
    const j = reviveJournal({
      layouts: { market: { id: "market", lineOrder: { produce: refs } } },
    });
    expect(j.layouts.market?.lineOrder.produce).toEqual(refs.slice(0, 300));
  });
});

describe("stampJournal", () => {
  it("stamps a recipe once, on its first day", () => {
    const once = stampJournal(emptyJournal(), "pho-bo", { date: "2026-03-14" });
    expect(once.cooked).toEqual([{ id: "pho-bo", date: "2026-03-14" }]);
    expect(once.cookedTimes).toEqual({ "pho-bo": 1 });
    expect(stampJournal(once, "pho-bo", { date: "2026-04-01" })).toBe(once);
  });

  it("counts a recipe cooked again on the cooking mode's word, its first day kept (#107)", () => {
    const once = stampJournal(emptyJournal(), "pho-bo", { date: "2026-03-14" });
    const twice = stampJournal(once, "pho-bo", { date: "2026-04-01", again: true });
    expect(twice.cooked).toEqual([{ id: "pho-bo", date: "2026-03-14" }]);
    expect(twice.cookedTimes).toEqual({ "pho-bo": 2 });
    // A recipe never stamped is stamped: once.
    const first = stampJournal(emptyJournal(), "bun-cha", { date: "2026-04-02", again: true });
    expect(first.cookedTimes).toEqual({ "bun-cha": 1 });
  });
});

describe("mergeJournals", () => {
  const account: JournalData = {
    ...emptyJournal(),
    cooked: [{ id: "pho-bo", date: "2026-05-01" }],
    cookedTimes: { "pho-bo": 2 },
    favorites: ["bibimbap"],
    prefs: { ...emptyJournal().prefs, regime: "vegetarian" },
    choices: { "pho-bo": { picks: { "main:beef-shank": 1 }, off: {}, groupsOff: {} } },
  };
  const device: JournalData = {
    ...emptyJournal(),
    cooked: [
      { id: "pho-bo", date: "2026-03-01" },
      { id: "som-tam", date: "2026-04-01" },
    ],
    cookedTimes: { "pho-bo": 1, "som-tam": 1 },
    favorites: ["bibimbap", "hummus"],
    prefs: { ...emptyJournal().prefs, regime: "vegan" },
    choices: {
      "pho-bo": { picks: {}, off: {}, groupsOff: {} },
      "som-tam": { picks: {}, off: { "main:peanut": true }, groupsOff: {} },
    },
  };

  it("gathers the stamps at their earliest date, and counts the new ones", () => {
    const { journal, report } = mergeJournals(account, device);
    expect(journal.cooked).toEqual([
      { id: "som-tam", date: "2026-04-01" },
      { id: "pho-bo", date: "2026-03-01" },
    ]);
    expect(report.stamps).toBe(1);
  });

  it("sums the counts: the device holds only what was cooked since the last merge", () => {
    expect(mergeJournals(account, device).journal.cookedTimes).toEqual({
      "pho-bo": 3,
      "som-tam": 1,
    });
  });

  it("gathers the favorites, and lets the account's preferences and choices win", () => {
    const { journal } = mergeJournals(account, device);
    expect(journal.favorites).toEqual(["bibimbap", "hummus"]);
    expect(journal.prefs.regime).toBe("vegetarian");
    expect(journal.choices["pho-bo"]).toEqual(account.choices["pho-bo"]);
    expect(journal.choices["som-tam"]).toEqual(device.choices["som-tam"]);
  });

  it("counts the labels that came with the device, when it is told how to read them", () => {
    const labelsOf = (j: JournalData) => (j.cooked.length >= 2 ? ["two"] : []);
    expect(mergeJournals(account, device, labelsOf).report.labels).toBe(1);
    expect(mergeJournals(account, device).report.labels).toBe(0);
  });
});

describe("applyJournalOp", () => {
  const blank = emptyJournal();

  it("keeps a favorite first, and drops it", () => {
    const kept = applyJournalOp(
      { ...blank, favorites: ["hummus"] },
      { kind: "favorite", recipe: "pho-bo", kept: true },
    );
    expect(kept.favorites).toEqual(["pho-bo", "hummus"]);
    expect(
      applyJournalOp(kept, { kind: "favorite", recipe: "hummus", kept: false }).favorites,
    ).toEqual(["pho-bo"]);
  });

  it("adds to the history and the labels seen, without a repeat", () => {
    const opened = { tab: "ingredients" as const, id: "star-anise", date: "2026-03-14" };
    const once = applyJournalOp(blank, { kind: "history", history: { sheets: [opened] } });
    const twice = applyJournalOp(once, {
      kind: "history",
      history: { sheets: [{ ...opened, date: "2026-04-01" }] },
    });
    expect(twice.history.sheets).toEqual([opened]);
    const seen = applyJournalOp(blank, { kind: "seenLabels", labels: ["bookworm", "bookworm"] });
    expect(seen.seenLabels).toEqual(["bookworm"]);
  });

  it("stamps, counts again, and forgets a choice", () => {
    const stamped = applyJournalOp(blank, { kind: "stamp", recipe: "pho-bo", date: "2026-03-14" });
    const again = applyJournalOp(stamped, {
      kind: "stamp",
      recipe: "pho-bo",
      date: "2026-04-01",
      again: true,
    });
    expect(again.cookedTimes["pho-bo"]).toBe(2);
    const chosen = applyJournalOp(blank, {
      kind: "choice",
      recipe: "pho-bo",
      choice: { picks: {}, off: {}, groupsOff: {} },
    });
    expect(
      applyJournalOp(chosen, { kind: "choice", recipe: "pho-bo", choice: null }).choices,
    ).toEqual({});
  });
});
