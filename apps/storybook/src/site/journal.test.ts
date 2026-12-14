import { describe, expect, it } from "vitest";
import { FakeAuth, memoryAuthStore, PASSWORD_MIN } from "./auth";
import { DEMO_EMAIL, DEMO_PASSWORD, demoAuthState, demoJournal } from "./demoAccount";
import {
  avoided,
  dietsOf,
  emptyJournal,
  mergeJournals,
  reviveJournal,
  type JournalData,
} from "./journal";
import { earnedLabels, labelStates, labelStructures, recipeGestures } from "./labels";
import { ovenWords, plain } from "@atlas-gourmand/site/content";
import { pseudoLocalize } from "@atlas-gourmand/ui";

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

  it("fills what an older journal lacks", () => {
    const j = reviveJournal({ favorites: ["pho-bo"] } as Partial<JournalData>, emptyJournal());
    expect(j.favorites).toEqual(["pho-bo"]);
    expect(j.prefs.regime).toBe("omnivore");
    expect(j.history.sheets).toEqual([]);
  });
});

describe("mergeJournals", () => {
  const account: JournalData = {
    ...emptyJournal(),
    cooked: [{ id: "pho-bo", date: "2026-05-01" }],
    favorites: ["bibimbap"],
    prefs: { ...emptyJournal().prefs, regime: "vegetarian" },
  };
  const device: JournalData = {
    ...emptyJournal(),
    cooked: [
      { id: "pho-bo", date: "2026-03-01" },
      { id: "som-tam", date: "2026-04-01" },
    ],
    favorites: ["bibimbap", "hummus"],
    prefs: { ...emptyJournal().prefs, regime: "vegan" },
  };

  it("gathers the stamps at their earliest date, and counts the new ones", () => {
    const { journal, report } = mergeJournals(account, device);
    expect(journal.cooked).toEqual([
      { id: "som-tam", date: "2026-04-01" },
      { id: "pho-bo", date: "2026-03-01" },
    ]);
    expect(report.stamps).toBe(1);
  });

  it("gathers the favorites, and lets the account's preferences win", () => {
    const { journal } = mergeJournals(account, device);
    expect(journal.favorites).toEqual(["bibimbap", "hummus"]);
    expect(journal.prefs.regime).toBe("vegetarian");
  });
});

describe("labels", () => {
  it("lists twenty-one labels, four of them secret, with a slug per language", () => {
    expect(labelStructures).toHaveLength(21);
    expect(labelStructures.filter((l) => l.secret)).toHaveLength(4);
    for (const l of labelStructures) expect(l.slugs.fr && l.slugs.en).toBeTruthy();
  });

  it("reads a recipe's gestures from its page and from the gesture sheets", () => {
    expect(recipeGestures("som-tam")).toContain("pound");
    expect(recipeGestures("pho-bo")).toEqual(expect.arrayContaining(["cook", "cut"]));
  });

  it("earns a label at the stamp that reaches it, through that recipe", () => {
    const states = labelStates(demoJournal([], {}));
    const five = states.find((s) => s.id === "five-ports")!;
    expect(five.earned).toEqual({
      date: "2026-11-12",
      via: { kind: "recipe", id: "cacio-e-pepe" },
    });
    const pestle = states.find((s) => s.id === "golden-pestle")!;
    expect(pestle.earned?.via).toEqual({ kind: "recipe", id: "som-tam" });
  });

  it("says how far along a label not earned yet is", () => {
    const states = labelStates(demoJournal([], {}));
    expect(states.find((s) => s.id === "southeast-asia")!.progress).toEqual({ n: 2, of: 3 });
    expect(states.find((s) => s.id === "whole-family")!.progress).toEqual({ n: 3, of: 4 });
  });

  it("lets the grand tour be earned on the five inhabited continents", () => {
    const cooked = ["pho-bo", "mrouzia-tagine", "mole-poblano", "cacio-e-pepe", "poisson-cru"].map(
      (id, k) => ({ id, date: `2026-0${k + 1}-01` }),
    );
    const tour = labelStates({ ...emptyJournal(), cooked }).find((s) => s.id === "grand-tour")!;
    expect(tour.earned).toEqual({
      date: "2026-05-01",
      via: { kind: "recipe", id: "poisson-cru" },
    });
  });

  it("counts nothing on a blank journal", () => {
    expect(earnedLabels(labelStates(emptyJournal()))).toEqual([]);
  });

  it("counts what the device earned once the journals are merged", () => {
    const device = { ...emptyJournal(), cooked: [{ id: "pho-bo", date: "2026-01-01" }] };
    const { journal } = mergeJournals(emptyJournal(), device);
    expect(earnedLabels(labelStates(journal)).map((l) => l.id)).toEqual(["first-departure"]);
  });
});

describe("the fake auth service", () => {
  const auth = (now = new Date("2026-11-22T10:00:00Z")) =>
    new FakeAuth(memoryAuthStore(demoAuthState([], {})), () => now);

  it("opens the demo account, and says nothing of which field was wrong", () => {
    const a = auth();
    expect(a.signIn(DEMO_EMAIL, DEMO_PASSWORD)).toMatchObject({ ok: true });
    expect(a.signIn(DEMO_EMAIL, "wrong")).toEqual({ ok: false, error: "credentials" });
    expect(a.signIn("nobody@example.com", DEMO_PASSWORD)).toEqual({
      ok: false,
      error: "credentials",
    });
  });

  it("refuses a taken address and a short password", () => {
    const a = auth();
    const j = emptyJournal();
    expect(a.signUp({ name: "Lou", email: DEMO_EMAIL, password: "x".repeat(12) }, j)).toEqual({
      ok: false,
      error: "email-taken",
    });
    expect(
      a.signUp(
        { name: "Sam", email: "sam@example.com", password: "x".repeat(PASSWORD_MIN - 1) },
        j,
      ),
    ).toEqual({ ok: false, error: "password-short" });
  });

  it("ends a session after thirty days", () => {
    const store = memoryAuthStore(demoAuthState([], {}));
    new FakeAuth(store, () => new Date("2026-11-01T10:00:00Z")).signIn(DEMO_EMAIL, DEMO_PASSWORD);
    const later = new FakeAuth(store, () => new Date("2026-12-05T10:00:00Z"));
    expect(later.current()).toEqual({ expired: true });
  });

  it("serves a reset link once", () => {
    const a = auth();
    const token = a.requestReset(DEMO_EMAIL);
    expect(a.resetPassword(token, "trois-graines-de-cumin")).toMatchObject({ ok: true });
    expect(a.resetPassword(token, "encore-une-autre-phrase")).toEqual({
      ok: false,
      error: "link-expired",
    });
  });

  it("never unlinks the last way in", () => {
    const a = auth();
    const { account: google } = a.withProvider("google", "new@example.com", "New", emptyJournal());
    expect(a.unlink(google, "google")).toEqual({ ok: false, error: "last-method" });
  });
});

describe("oven temperatures", () => {
  const step = "Enfourne à [[oven:180]] pendant 20 min.";

  it("are written as the journal writes them, for a conventional oven", () => {
    expect(plain(step)).toBe("Enfourne à 180 °C pendant 20 min.");
  });

  it("are written for the reader's oven", () => {
    expect(ovenWords(step, (c) => `${c - 20} °C, chaleur tournante`)).toBe(
      "Enfourne à 160 °C, chaleur tournante pendant 20 min.",
    );
  });

  it("keep their mark through the pseudo-locale", () => {
    expect(pseudoLocalize(step)).toContain("[[oven:180]]");
  });
});
