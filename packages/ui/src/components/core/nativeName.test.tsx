import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RecipeCard } from "../recipe/RecipeCard";
import { Stamp } from "../stamps/Stamp";
import { shownNativeName } from "./nativeName";

const bibimbap = { name: "비빔밥", lang: "ko", romanized: "bibimbap" };

describe("a dish's own name", () => {
  it("is written under the title when the two differ", () => {
    expect(shownNativeName("Bibimbap", bibimbap)).toBe(bibimbap);
    expect(shownNativeName("Gaspacho", { name: "Gazpacho", lang: "es" })?.name).toBe("Gazpacho");
  });

  it("is left out when the page already writes it so", () => {
    expect(shownNativeName("Phở bò", { name: "Phở bò", lang: "vi" })).toBeUndefined();
    expect(shownNativeName("Gazpacho", { name: "Gazpacho", lang: "es" })).toBeUndefined();
  });

  it("reads its script in its language, then its romanization in italics", () => {
    render(
      <RecipeCard
        title="Bibimbap"
        lang="ko-Latn"
        native={bibimbap}
        countryCode="KR"
        country="Corée du Sud"
      />,
    );
    expect(screen.getByText("비빔밥")).toHaveAttribute("lang", "ko");
    const romanized = screen.getByText("bibimbap");
    expect(romanized.tagName).toBe("I");
    expect(romanized).toHaveAttribute("lang", "ko-Latn");
  });
});

describe("a stamp struck abroad", () => {
  it("prints the place's own names, and is named in the reader's language", () => {
    const { container } = render(
      <Stamp
        shape="rect"
        countryCode="JP"
        country="日本"
        countryLang="ja"
        countryAlt="Japan"
        countryAltLang="en"
        region="東京"
        regionLang="ja"
        readAs={{ country: "Japon", region: "Tokyo" }}
        seed="tokyo"
        worn={false}
      />,
    );
    expect(screen.getByRole("img")).toHaveAccessibleName(/Japon.*Tokyo/);
    const runs = [...container.querySelectorAll("tspan")].map((t) => [
      t.textContent,
      t.getAttribute("lang"),
    ]);
    expect(runs).toContainEqual(["日本", "ja"]);
    expect(runs).toContainEqual(["Japan", "en"]);
    expect(runs).toContainEqual(["東京", "ja"]);
  });

  it("never spaces out a script whose letters join", () => {
    const { container } = render(
      <Stamp countryCode="MA" country="المغرب" countryLang="ar" seed="fez" worn={false} />,
    );
    const arabic = [...container.querySelectorAll("tspan")].find((t) => t.textContent === "المغرب");
    expect(arabic?.getAttribute("style")).toContain("letter-spacing: 0");
  });
});
