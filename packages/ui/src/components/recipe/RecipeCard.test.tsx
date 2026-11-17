import { I18nextProvider } from "react-i18next";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { createUiI18n } from "../../i18n/i18n";
import { RecipeCard } from "./RecipeCard";

const PHO = { title: "Phở bò", lang: "vi", countryCode: "VN", country: "Việt Nam" };

describe("RecipeCard", () => {
  it("draws the sketch placeholder and the « fait ! » mark in French", () => {
    render(<RecipeCard {...PHO} cooked href="/fr/recettes/pho-bo" />);
    expect(screen.getByText("[croquis : Phở bò]")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("fait !")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Phở bò" })).toHaveAttribute("lang", "vi");
  });

  it("writes its own words in the reader's language", () => {
    render(
      <I18nextProvider i18n={createUiI18n("en")}>
        <RecipeCard {...PHO} imageNote="steaming bowl" cooked seed="pho-bo" />
      </I18nextProvider>,
    );
    expect(screen.getByText("[sketch: steaming bowl]")).toBeInTheDocument();
    expect(screen.getByText("done!")).toBeInTheDocument();
    expect(screen.queryByText(/croquis|fait/)).not.toBeInTheDocument();
  });
});
