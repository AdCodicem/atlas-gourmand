import { render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { describe, expect, it } from "vitest";
import { BasketButton } from "../components/explore/BasketButton";
import { scaleQty } from "../components/recipe/scaling";
import { grammarOf } from "./grammar";
import { uiResources } from "../catalogs";
import { createUiI18n, uiT, type UiCatalog } from "./i18n";
import { isPseudo, PSEUDO, pseudoLocalize } from "./pseudo";

describe("the design system's words", () => {
  it("speak French without any provider", () => {
    render(<BasketButton count={3} icon={null} />);
    expect(screen.getByRole("button", { name: "Liste de courses, 3 lignes" })).toBeInTheDocument();
  });

  it("speak the language of the instance handed down", () => {
    render(
      <I18nextProvider i18n={createUiI18n("en")}>
        <BasketButton count={1} icon={null} />
      </I18nextProvider>,
    );
    expect(screen.getByRole("button", { name: "Shopping list, 1 line" })).toBeInTheDocument();
  });

  it("are pseudo-localized in the pseudo-locale", () => {
    render(
      <I18nextProvider i18n={createUiI18n(PSEUDO)}>
        <BasketButton count={0} icon={null} />
      </I18nextProvider>,
    );
    expect(isPseudo(screen.getByRole("button").getAttribute("aria-label")!)).toBe(true);
  });
});

/** Every key path of a catalog, plural forms included. */
const keys = (o: object, p = ""): string[] =>
  Object.entries(o).flatMap(([k, v]) =>
    typeof v === "string" ? [p + k] : keys(v as object, `${p}${k}.`),
  );

describe("catalogs", () => {
  it("say in English everything they say in French — no more, no less", () => {
    expect(keys(uiResources.en).sort()).toEqual(keys(uiResources.fr).sort());
  });

  it("keep every interpolation from one language to the other", () => {
    const vars = (s: string) => [...s.matchAll(/\{\{(\w+)/g)].map((m) => m[1]).sort();
    const at = (c: UiCatalog, path: string) =>
      path.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown>)[k], c) as string;
    for (const k of keys(uiResources.fr))
      expect(vars(at(uiResources.en, k)), k).toEqual(vars(at(uiResources.fr, k)));
  });

  it("give every plural its singular", () => {
    for (const lang of ["fr", "en"] as const)
      for (const k of keys(uiResources[lang]).filter((k) => k.endsWith("_other")))
        expect(keys(uiResources[lang]), k).toContain(k.replace(/_other$/, "_one"));
  });
});

describe("the pseudo-locale", () => {
  it("mirrors the words, keeps interpolations and marks", () => {
    const out = pseudoLocalize("{{count}} lignes de [[fish-sauce|nuoc-mâm]]");
    expect(out).toContain("{{count}}");
    expect(out).toContain("[[fish-sauce|");
    expect(out).not.toContain("lignes");
    expect(isPseudo(out)).toBe(true);
  });
});

describe("grammars", () => {
  const en = grammarOf("en");
  it("agree English names and units", () => {
    expect(scaleQty(2, "", 4, 4, { name: "lime" }, en)).toEqual({
      qty: "2",
      unit: "",
      name: "limes",
    });
    expect(scaleQty(1.5, "bunch", 4, 4, { name: "cilantro" }, en).unit).toBe("bunches");
    expect(scaleQty(1500, "g", 4, 4, {}, en).qty).toBe("1.5");
    expect(en.pluralName("stick of cinnamon", 2)).toBe("sticks of cinnamon");
    expect(en.pluralName("green chili", 3)).toBe("green chilies");
  });
  it("make up an English caliber gap in the size", () => {
    expect(scaleQty(1.33, "", 4, 4, { name: "egg", caliber: true }, en)).toEqual({
      qty: "1 large",
      unit: "",
      name: "egg",
    });
  });
  it("keep French as it was", () => {
    expect(scaleQty(1500, "g", 4, 4)).toEqual({ qty: "1,5", unit: "kg" });
    expect(scaleQty(2.66, "", 4, 4, { name: "œuf", caliber: true })).toEqual({
      qty: "3 petits",
      unit: "",
      name: "œufs",
    });
  });
});

describe("the pure logic's words", () => {
  it("come from the same catalogs, in the locale asked for", () => {
    expect(uiT("fr")("basketButton.label")).toBe("Liste de courses");
    expect(uiT("en")("basketButton.label")).toBe("Shopping list");
    expect(isPseudo(uiT(PSEUDO)("basketButton.label"))).toBe(true);
  });

  it("fall back on the « other » form where French says « many »", () => {
    expect(uiT("fr")("basketButton.lines", { label: "L", count: 1_000_000 })).toBe(
      "L, 1000000 lignes",
    );
  });

  it("are mirrored in the pseudo-locale's grammar, its rules left French", () => {
    const g = grammarOf(PSEUDO);
    expect(g.locale).toBe(PSEUDO);
    expect(g.unitLabel("bunch", 2)).not.toMatch(/[a-z]{2}/);
    expect(g.decimal(1.5)).toBe("1,5");
  });
});
