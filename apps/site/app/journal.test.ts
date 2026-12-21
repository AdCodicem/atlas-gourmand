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

/** The device's store afresh. */
const freshDevice = async () => {
  vi.resetModules();
  return import("./device");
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
      ...EMPTY_JOURNAL,
      cooked: [{ id: "pho-bo", date: "2026-12-14" }],
      cookedTimes: { "pho-bo": 1 },
      choices: { "pho-bo": CHOICE },
      favorites: ["pho-bo"],
    });
  });

  it("reads a journal M03 to M05 wrote, every other field at its default", () => {
    const earlier = {
      cooked: [{ id: "pho-bo", date: "2026-11-02" }],
      cookedTimes: { "pho-bo": 1 },
      choices: { "pho-bo": CHOICE },
    };
    expect(reviveJournal(earlier)).toEqual({ ...EMPTY_JOURNAL, ...earlier });
  });

  it("reads the preferences and the history, keeping their defaults where they say nothing", () => {
    const j = reviveJournal({
      prefs: { regime: "vegan" },
      history: { sheets: [{ tab: "ingredients", id: "culantro", date: "2026-12-01" }] },
      seenLabels: ["first-departure", 3],
    });
    expect(j.prefs).toEqual({ ...EMPTY_JOURNAL.prefs, regime: "vegan" });
    expect(j.history.sheets).toHaveLength(1);
    expect(j.history.filled).toEqual([]);
    expect(j.seenLabels).toEqual(["first-departure"]);
  });

  describe("on a device", () => {
    afterEach(() => vi.unstubAllGlobals());

    beforeEach(() => vi.useFakeTimers({ now: new Date(2026, 11, 14, 20, 30) }));
    afterEach(() => vi.useRealTimers());

    it("keeps a stamp and a choice under its key, and what else the key holds", async () => {
      const device = storage({
        [JOURNAL_KEY]: JSON.stringify({
          favorites: ["som-tam"],
          cookedTimes: { "pho-ga": 1 },
          later: { kept: true },
        }),
      });
      vi.stubGlobal("localStorage", device);
      const { updateDevice: updateJournal } = await freshDevice();
      updateJournal((j) => stampJournal(j, "pho-bo"));
      updateJournal((j) => ({ ...j, choices: { ...j.choices, "pho-bo": CHOICE } }));
      const written = JSON.parse(device.items.get(JOURNAL_KEY) ?? "");
      expect(written).toMatchObject({
        favorites: ["som-tam"],
        cooked: [{ id: "pho-bo", date: "2026-12-14" }],
        cookedTimes: { "pho-ga": 1, "pho-bo": 1 },
        choices: { "pho-bo": CHOICE },
        later: { kept: true },
      });
      // The display lives in its own key, the one the head's script reads.
      expect(written).not.toHaveProperty("display");
    });

    it("stamps a recipe once, however many times it is struck", async () => {
      const device = storage();
      vi.stubGlobal("localStorage", device);
      const { updateDevice: updateJournal } = await freshDevice();
      updateJournal((j) => stampJournal(j, "pho-bo"));
      const once = device.items.get(JOURNAL_KEY);
      updateJournal((j) => stampJournal(j, "pho-bo", { date: "2026-12-15" }));
      expect(device.items.get(JOURNAL_KEY)).toBe(once);
    });

    it("keeps a favorite and lets it go, and records the history only when it changes", async () => {
      const device = storage();
      vi.stubGlobal("localStorage", device);
      const { toggleFavorite, recordHistory } = await fresh();
      const read = () => JSON.parse(device.items.get(JOURNAL_KEY) ?? "{}");
      toggleFavorite("pho-bo");
      toggleFavorite("som-tam");
      expect(read().favorites).toEqual(["som-tam", "pho-bo"]);
      toggleFavorite("pho-bo");
      expect(read().favorites).toEqual(["som-tam"]);
      recordHistory({ mapRegion: "2026-12-14" });
      const once = device.items.get(JOURNAL_KEY);
      expect(read().history.mapRegion).toBe("2026-12-14");
      recordHistory({ mapRegion: "2026-12-15" });
      expect(device.items.get(JOURNAL_KEY)).toBe(once);
    });

    it("holds the journal for the page when the device refuses to keep it", async () => {
      vi.stubGlobal("localStorage", storage({}, true));
      const { updateDevice: updateJournal } = await freshDevice();
      expect(() => updateJournal((j) => stampJournal(j, "pho-bo"))).not.toThrow();
    });
  });
});
