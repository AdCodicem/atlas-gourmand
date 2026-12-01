import { describe, expect, it } from "vitest";
import { LANGS as UI_LANGS } from "../../../packages/ui/src/i18n/i18n";
import { LANGS, langOf, prerenderPaths } from "./paths";

describe("paths", () => {
  it("speaks the design system's languages", () => {
    expect(LANGS).toEqual(UI_LANGS);
  });

  it("prerenders the root and each language's home", async () => {
    expect(await prerenderPaths()).toEqual(["/", "/fr/", "/en/"]);
  });

  it("reads the language from the address alone, French otherwise", () => {
    expect(langOf("/en/recipes/pho-bo")).toBe("en");
    expect(langOf("/fr/")).toBe("fr");
    expect(langOf("/")).toBe("fr");
    expect(langOf("/de/")).toBe("fr");
  });
});
