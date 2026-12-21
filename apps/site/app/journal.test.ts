import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stampJournal } from "@atlas-gourmand/site";
import { EMPTY_JOURNAL, JOURNAL_KEY, reviveJournal } from "./journal";

const CHOICE = { picks: { "broth:fish-sauce": 1 }, off: {}, groupsOff: {} };

/** A device's storage, as `localStorage` answers — or refuses, in private browsing. */
function storage(initial: Record<string, string> = {}, refuses = false) {
  const items = new Map(Object.entries(initial));
  return {
    items,
    getItem: (key: string) => {
      if (refuses) throw new Error("SecurityError");
      return items.get(key) ?? null;
    },
    setItem: (key: string, value: string) => {
      if (refuses) throw new Error("QuotaExceededError");
      items.set(key, value);
    },
  };
}

/** The journal's module afresh: what it read of the device is forgotten. */
const fresh = async () => {
  vi.resetModules();
  return import("./journal");
};

describe("the device's journal", () => {
  it("reads what it can of a journal kept by hand or by an earlier version", () => {
    expect(reviveJournal(null)).toEqual(EMPTY_JOURNAL);
    expect(reviveJournal("pho-bo")).toEqual(EMPTY_JOURNAL);
    expect(
      reviveJournal({
        cooked: [{ id: "pho-bo", date: "2026-12-14" }, { id: 3 }, "pho-ga"],
        cookedTimes: { "pho-bo": 1, "pho-ga": "twice" },
        choices: { "pho-bo": CHOICE, "pho-ga": { picks: {} } },
        favorites: ["pho-bo"],
      }),
    ).toEqual({
      cooked: [{ id: "pho-bo", date: "2026-12-14" }],
      cookedTimes: { "pho-bo": 1 },
      choices: { "pho-bo": CHOICE },
    });
  });

  describe("on a device", () => {
    afterEach(() => vi.unstubAllGlobals());

    beforeEach(() => vi.useFakeTimers({ now: new Date(2026, 11, 14, 20, 30) }));
    afterEach(() => vi.useRealTimers());

    it("keeps a stamp and a choice under its key, and what else the key holds", async () => {
      const device = storage({
        [JOURNAL_KEY]: JSON.stringify({ favorites: ["som-tam"], cookedTimes: { "pho-ga": 1 } }),
      });
      vi.stubGlobal("localStorage", device);
      const { updateJournal } = await fresh();
      updateJournal((j) => stampJournal(j, "pho-bo"));
      updateJournal((j) => ({ ...j, choices: { ...j.choices, "pho-bo": CHOICE } }));
      expect(JSON.parse(device.items.get(JOURNAL_KEY) ?? "")).toEqual({
        favorites: ["som-tam"],
        cooked: [{ id: "pho-bo", date: "2026-12-14" }],
        cookedTimes: { "pho-ga": 1, "pho-bo": 1 },
        choices: { "pho-bo": CHOICE },
      });
    });

    it("stamps a recipe once, however many times it is struck", async () => {
      const device = storage();
      vi.stubGlobal("localStorage", device);
      const { updateJournal } = await fresh();
      updateJournal((j) => stampJournal(j, "pho-bo"));
      const once = device.items.get(JOURNAL_KEY);
      updateJournal((j) => stampJournal(j, "pho-bo", { date: "2026-12-15" }));
      expect(device.items.get(JOURNAL_KEY)).toBe(once);
    });

    it("holds the journal for the page when the device refuses to keep it", async () => {
      vi.stubGlobal("localStorage", storage({}, true));
      const { updateJournal } = await fresh();
      expect(() => updateJournal((j) => stampJournal(j, "pho-bo"))).not.toThrow();
    });
  });
});
