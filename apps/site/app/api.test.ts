import { describe, expect, it } from "vitest";
import { emptyJournal } from "@atlas-gourmand/site";
import { googleReturn, historyEvents, toAccount, toJournal, toMergeRequest } from "./api";

const ANSWER = {
  stamps: [{ recipeId: "laab-moo", firstStampedAt: "2026-12-01T12:00:00Z", times: 3 }],
  favorites: [{ recipeId: "laab-ngua", keptAt: "2026-12-02T09:00:00Z" }],
  prefs: {
    regime: "vegetarian",
    avoid: [],
    allergies: ["sesame"],
    servings: null,
    oven: "conventional",
    store: "supermarket",
    measures: ["fr"],
    hemisphere: "south",
  },
  display: { highContrast: true, plainPaper: false, reducedMotion: false, readableHand: false },
  choices: { "laab-moo": { picks: { "herbs:culantro": 1 }, off: {}, groupsOff: {} } },
  history: {
    sheets: [{ tab: "ingredients", id: "culantro", date: "2026-12-03" }],
    mapRegion: null,
    conversions: {},
    filled: [],
    preparation: null,
    listsDone: [],
    arranged: null,
    worldShop: null,
  },
  seenLabels: ["first-departure"],
  basket: [],
  checked: [],
  layouts: {},
};

describe("the API's answers, as the site holds them", () => {
  it("reads a journal: the stamps with their first day and their count, the favorites, the rest as the device's", () => {
    const journal = toJournal(ANSWER);
    expect(journal.cooked).toEqual([{ id: "laab-moo", date: "2026-12-01" }]);
    expect(journal.cookedTimes).toEqual({ "laab-moo": 3 });
    expect(journal.favorites).toEqual(["laab-ngua"]);
    expect(journal.prefs.regime).toBe("vegetarian");
    expect(journal.display.highContrast).toBe(true);
    expect(journal.choices["laab-moo"]?.picks).toEqual({ "herbs:culantro": 1 });
    expect(journal.history.sheets).toHaveLength(1);
    expect(journal.history.mapRegion).toBeFalsy();
    expect(journal.seenLabels).toEqual(["first-departure"]);
  });

  it("reads an account: its days, its Google, never a null", () => {
    expect(
      toAccount({
        id: "u1",
        name: "Lou",
        email: "lou@example.test",
        pendingEmail: null,
        since: "2026-12-01T08:00:00+00:00",
        hasPassword: false,
        passwordChangedAt: null,
        google: true,
        photo: null,
      }),
    ).toEqual({
      id: "u1",
      name: "Lou",
      email: "lou@example.test",
      pendingEmail: undefined,
      since: "2026-12-01",
      google: "lou@example.test",
      hasPassword: false,
      passwordChanged: undefined,
      photo: undefined,
    });
  });
});

describe("what the site sends", () => {
  it("sends a device's journal to merge: each stamp with its first day and its count", () => {
    const device = {
      ...emptyJournal(),
      cooked: [{ id: "laab-moo", date: "2026-12-01" }],
      cookedTimes: { "laab-moo": 2 },
      favorites: ["laab-ngua"],
    };
    const request = toMergeRequest(device);
    expect(request.stamps).toEqual([{ recipe: "laab-moo", date: "2026-12-01", times: 2 }]);
    expect(request.favorites).toEqual(["laab-ngua"]);
    // Read back by the API as it answers, the journal is the same.
    expect(toJournal({ ...ANSWER, ...request, stamps: [], favorites: [] }).prefs).toEqual(
      device.prefs,
    );
  });

  it("sends a step of history as the API takes it, one event each", () => {
    expect(
      historyEvents({
        sheets: [{ tab: "gestures", id: "skim", date: "2026-12-04" }],
        mapRegion: "2026-12-05",
        conversions: { us: "2026-12-06" },
      }),
    ).toEqual([
      { kind: "sheet", tab: "gestures", id: "skim", date: "2026-12-04" },
      { kind: "map-region", date: "2026-12-05" },
      { kind: "conversion", system: "us", date: "2026-12-06" },
    ]);
    expect(historyEvents({})).toEqual([]);
  });

  it("marks the page a sign-in with Google comes back to, so its session merges the device", () => {
    expect(googleReturn("/fr/carnet")).toBe("/fr/carnet?opened=google");
    expect(googleReturn("/fr/recherche?q=laab")).toBe("/fr/recherche?q=laab&opened=google");
  });
});
