import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { AISLES, WORLD_ZONES } from "@atlas-gourmand/ui";
import {
  ALLERGENS,
  AVOIDS,
  BASKET_UNITS,
  JOURNAL_KEY,
  MEASURE_SYSTEMS,
  REGIMES,
  STORE_IDS,
} from "./journal";
import { contentOf } from "./content/contentOf";

/*
 * The API checks a journal against lists of its own (`JournalRules.cs`): whatever the client writes
 * must be in them, or every write — and a device's merge — is refused. A unit, an aisle, a zone or a
 * store added here is added there in the same change (M07 review).
 */

const RULES = readFileSync(
  new URL("../../../src/AtlasGourmand.Api/Features/Journal/JournalRules.cs", import.meta.url),
  "utf8",
);

/** The journal's merge (`JournalMerge.cs`), which holds the basket's bounds `JournalRules` reads (#227). */
const MERGE = readFileSync(
  new URL("../../../src/AtlasGourmand.Domain/Journal/JournalMerge.cs", import.meta.url),
  "utf8",
);

/** The strings of one of `JournalRules`' `string[]` lists, in its order. */
function list(name: string): string[] {
  const found = new RegExp(`string\\[\\] ${name} =\\s*\\[([^\\]]*)\\]`).exec(RULES);
  if (!found) throw new Error(`JournalRules.${name} not found`);
  return [...found[1]!.matchAll(/"([^"]*)"/g)].map((m) => m[1]!);
}

describe("the API's journal rules", () => {
  it("take the units, the aisles, the zones and the stores the client writes", () => {
    expect(list("Units")).toEqual(["", ...BASKET_UNITS]);
    expect(list("Aisles")).toEqual([...AISLES]);
    expect(list("Zones")).toEqual([...WORLD_ZONES]);
    expect(list("Stores")).toEqual([...STORE_IDS]);
  });

  it("take the preferences the client writes", () => {
    expect(list("Regimes")).toEqual([...REGIMES]);
    expect(list("Avoids")).toEqual([...AVOIDS]);
    expect(list("Allergens")).toEqual([...ALLERGENS]);
    expect(list("MeasureSystems")).toEqual([...MEASURE_SYSTEMS]);
  });

  it("read a key as the client writes one", () => {
    expect(RULES).toContain(`GeneratedRegex("${JOURNAL_KEY.source}"`);
  });
});

/** A number the API's rules hold: `JournalMerge`'s constant, which `JournalRules` reads. */
function bound(name: string): number {
  const found = new RegExp(`const int ${name} = (\\d+);`).exec(MERGE);
  if (!found || !RULES.includes(`JournalMerge.${name}`))
    throw new Error(`JournalMerge.${name} not found`);
  return Number(found[1]);
}

describe("the content against the API's bounds", () => {
  // The content keeps the basket under the API's limits (M07 review, F2): the server's merge bounds
  // what it joins (#227), but a content grown past them would have every pour refused.
  const content = contentOf("fr");

  it("buys fewer foodstuffs than a basket may hold lines", () => {
    const bought = Object.values(content.pantry).filter((f) => f.bought !== false);
    expect(bought.length).toBeLessThanOrEqual(bound("MaxBasketLines"));
  });

  it("writes fewer buying criteria for one foodstuff than a line may keep", () => {
    const keys: Record<string, Set<string>> = {};
    for (const [id, page] of Object.entries(content.recipePages))
      for (const group of page.ingredients)
        for (const line of group.items)
          for (const it of [line, ...(line.alternatives ?? [])])
            if (it.note) (keys[it.ref] ??= new Set()).add(`${id}:${group.id}`);
    for (const [ref, set] of Object.entries(keys))
      expect(set.size, ref).toBeLessThanOrEqual(bound("MaxNotes"));
  });
});
