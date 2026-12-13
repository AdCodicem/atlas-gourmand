import { describe, expect, it } from "vitest";
import { prerenderPaths } from "./paths";

describe("paths", () => {
  it("prerenders every page in both languages, and the 404 page", async () => {
    expect(await prerenderPaths()).toEqual([
      "/fr",
      "/en",
      "/fr/carte",
      "/en/map",
      "/fr/explorer",
      "/en/explore",
      "/fr/encyclopedie",
      "/en/encyclopedia",
      "/fr/conversions",
      "/en/conversions",
      "/fr/mentions-legales",
      "/en/legal-notice",
      "/404",
    ]);
  });
});
