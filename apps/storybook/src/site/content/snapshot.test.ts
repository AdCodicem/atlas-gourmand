import { isValidElement } from "react";
import { describe, expect, it } from "vitest";
import * as data from "../data";
import * as encyclopedia from "../encyclopediaData";
import * as search from "../searchModel";
import { hasPage, recipePage } from "../recipePages";

/*
 * The French content, as the screens read it — frozen. Splitting the data into one structure and
 * one text module per language must not change a word of the French: this snapshot was taken
 * before the split, and the French as now assembled must still match it.
 */

/**
 * JSON with what JSON can't hold named (a sign — React node —, a function, a set), keys sorted —
 * the order a structure and its words are put back together in doesn't matter. What the split
 * adds is left out: the other languages' slugs.
 */
function plain(value: unknown): unknown {
  if (isValidElement(value)) return "[node]";
  if (typeof value === "function") return "[function]";
  if (value instanceof Set) return [...value].map(plain);
  if (Array.isArray(value)) return value.map(plain);
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value)
        .filter(([k, v]) => !(k === "slugs" && v && typeof v === "object"))
        .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
        .map(([k, v]) => [k, plain(v)]),
    );
  return value;
}

/** A module's content: its exported data — not its functions, nor the structures the split adds. */
const exportsOf = (mod: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries(mod)
      .filter(([k, v]) => typeof v !== "function" && !k.endsWith("Structures"))
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([k, v]) => [k, plain(v)]),
  );

describe("French content", () => {
  it("matches the content as written before the split", async () => {
    const pages = Object.fromEntries(
      data.recipes.filter((r) => hasPage(r.id)).map((r) => [r.id, plain(recipePage(r.id))]),
    );
    const content = {
      data: exportsOf(data),
      encyclopedia: exportsOf(encyclopedia),
      search: exportsOf(search),
      pages,
    };
    await expect(JSON.stringify(plain(content), null, 1)).toMatchFileSnapshot(
      "./__snapshots__/content.fr.json",
    );
  });
});
