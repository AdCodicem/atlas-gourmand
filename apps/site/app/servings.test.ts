import { afterEach, describe, expect, it, vi } from "vitest";
import { cookSessionKey } from "@atlas-gourmand/site";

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

/** The module afresh: what a page set and the device refused is forgotten. */
const fresh = async () => {
  vi.resetModules();
  return import("./servings");
};

describe("the servings kept on the device", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("are the recipe's cooking session's, set last on the page or in the cooking mode", async () => {
    const items = storage({
      [cookSessionKey("pho-bo")]: JSON.stringify({ servings: 2, done: [0], started: true }),
    });
    const { keptServings, setServings } = await fresh();
    expect(keptServings("pho-bo")).toBe(2);
    expect(keptServings("pho-ga")).toBeUndefined();
    // The recipe's page sets them: the session keeps where the cook stands.
    setServings("pho-bo", 6);
    expect(JSON.parse(items.get(cookSessionKey("pho-bo")) ?? "")).toEqual({
      servings: 6,
      done: [0],
      started: true,
    });
    // The cooking mode writes the session whole: what it sets is read back, never remembered.
    items.set(cookSessionKey("pho-bo"), JSON.stringify({ servings: 3, done: [0, 1] }));
    expect(keptServings("pho-bo")).toBe(3);
  });

  it("read nothing they can't count", async () => {
    storage({ [cookSessionKey("pho-bo")]: JSON.stringify({ servings: "six" }) });
    const { keptServings } = await fresh();
    expect(keptServings("pho-bo")).toBeUndefined();
  });

  it("hold for the page when the device refuses to keep them", async () => {
    storage({}, true);
    const { keptServings, setServings } = await fresh();
    expect(() => setServings("pho-bo", 6)).not.toThrow();
    expect(keptServings("pho-bo")).toBe(6);
    expect(keptServings("pho-ga")).toBeUndefined();
  });
});
