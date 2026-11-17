import { isValidElement } from "react";
import { describe, expect, it } from "vitest";
import { contentOf } from ".";

/*
 * The French content, as the screens read it (`contentOf("fr")`) — frozen.
 *
 * Splitting the data into one structure and one text module per language was checked against a
 * snapshot taken before the split, word for word; once the last screen stopped reading the French
 * exports it kept, those exports were found equal to this very content, and this snapshot took
 * over. It fails on any change to the French: a mistake (an English word landing in French, a
 * line keyed to the wrong ref), or a change of the journal's words made on purpose — then read
 * the diff and update it (`vitest run --project content -u`). The English has its own guard:
 * `content.test.ts` refuses a sentence French has and English hasn't.
 */

/**
 * JSON with what JSON can't hold named (a sign — React node —, a function, a set), keys sorted —
 * the order a structure and its words are put back together in doesn't matter.
 */
function plain(value: unknown): unknown {
  if (isValidElement(value)) return "[node]";
  if (typeof value === "function") return "[function]";
  if (value instanceof Set) return [...value].map(plain);
  if (Array.isArray(value)) return value.map(plain);
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value)
        .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
        .map(([k, v]) => [k, plain(v)]),
    );
  return value;
}

describe("French content", () => {
  it("is the journal's, word for word", async () => {
    await expect(JSON.stringify(plain(contentOf("fr")), null, 1)).toMatchFileSnapshot(
      "./__snapshots__/content.fr.json",
    );
  });
});
