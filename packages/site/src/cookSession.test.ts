import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cookSessionKey,
  keepCookServings,
  readCookSession,
  sessionServings,
  writeCookSession,
} from "./cookSession";

/** A device's storage, as `localStorage` answers — or refuses, in private browsing. */
function storage(initial: Record<string, string> = {}, refuses = false) {
  const items = new Map(Object.entries(initial));
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => {
      if (refuses) throw new Error("SecurityError");
      return items.get(key) ?? null;
    },
    setItem: (key: string, value: string) => {
      if (refuses) throw new Error("QuotaExceededError");
      items.set(key, value);
    },
  });
  return items;
}

const TIMER = { duration: 600, endsAt: 1_000_000 };

describe("the cooking session", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("is kept per recipe", () => {
    expect(cookSessionKey("pho-bo")).toBe("atlas-gourmand:cook:pho-bo");
  });

  it("reads what the device keeps, and nothing from what isn't an object", () => {
    storage({
      [cookSessionKey("pho-bo")]: JSON.stringify({ servings: 6, done: [0, 1] }),
      [cookSessionKey("pho-ga")]: "[6]",
      [cookSessionKey("pho-chay")]: "{not json",
    });
    expect(readCookSession("pho-bo")).toEqual({ servings: 6, done: [0, 1] });
    expect(readCookSession("pho-ga")).toBeUndefined();
    expect(readCookSession("pho-chay")).toBeUndefined();
    expect(readCookSession("som-tam")).toBeUndefined();
  });

  it("sets the servings from the recipe's page, keeping where the cook stands", () => {
    const items = storage({
      [cookSessionKey("pho-bo")]: JSON.stringify({
        servings: 4,
        ready: ["star-anise"],
        timers: { 2: TIMER },
      }),
    });
    expect(keepCookServings("pho-bo", 6)).toBe(true);
    expect(JSON.parse(items.get(cookSessionKey("pho-bo")) ?? "")).toEqual({
      servings: 6,
      ready: ["star-anise"],
      timers: { 2: TIMER },
    });
    expect(keepCookServings("som-tam", 2)).toBe(true);
    expect(readCookSession("som-tam")).toEqual({ servings: 2 });
  });

  it("reads a whole count of servings, one at least, and nothing else", () => {
    expect(sessionServings({ servings: 6 })).toBe(6);
    for (const servings of [0, -2, 2.5, Number.NaN, "6", null])
      expect(sessionServings({ servings } as never)).toBeUndefined();
    expect(sessionServings({})).toBeUndefined();
    expect(sessionServings(undefined)).toBeUndefined();
  });

  it("says when the device refuses to keep it, and reads nothing there", () => {
    storage({}, true);
    expect(writeCookSession("pho-bo", { servings: 6 })).toBe(false);
    expect(keepCookServings("pho-bo", 6)).toBe(false);
    expect(readCookSession("pho-bo")).toBeUndefined();
  });
});
