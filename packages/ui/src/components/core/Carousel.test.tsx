import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { createUiI18n } from "../../i18n/i18n";
import { Carousel } from "./Carousel";

const cards = ["Recaíto", "Sauce chadon beni", "Phở bò"].map((t) => (
  <a key={t} href={`/recettes/${t}`}>
    {t}
  </a>
));

describe("Carousel", () => {
  it("is a named region holding one item per card", () => {
    render(<Carousel label="Recettes avec du ngò gai">{cards}</Carousel>);
    const region = screen.getByRole("region", { name: "Recettes avec du ngò gai" });
    expect(within(region).getAllByRole("listitem")).toHaveLength(3);
  });

  it("puts arrows level with the cards — the previous one is gone at the start", () => {
    render(
      <Carousel label="Recettes" prevLabel="Recette précédente" nextLabel="Recette suivante">
        {cards}
      </Carousel>,
    );
    expect(screen.getByRole("button", { name: "Recette précédente" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Recette suivante" })).toBeInTheDocument();
  });

  it("stacked, it is a plain column without controls", () => {
    render(
      <Carousel label="Recettes" stacked>
        {cards}
      </Carousel>,
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });

  describe("in words", () => {
    // jsdom lays nothing out: the strip is given room for one card out of three.
    beforeEach(() => {
      vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(300);
      vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(900);
    });
    afterEach(() => vi.restoreAllMocks());

    it("says what it is, its arrows and where the reader stands, in French by default", () => {
      render(<Carousel label="Recettes avec du ngò gai">{cards}</Carousel>);
      const region = screen.getByRole("region", { name: "Recettes avec du ngò gai" });
      expect(region).toHaveAttribute("aria-roledescription", "carrousel");
      expect(screen.getByRole("button", { name: "Précédent" })).toBeDisabled();
      expect(screen.getByRole("button", { name: "Suivant" })).toBeEnabled();
      expect(within(region).getByText("1 sur 3")).toHaveAttribute("aria-live", "polite");
    });

    it("says it in English on an English page", () => {
      render(
        <I18nextProvider i18n={createUiI18n("en")}>
          <Carousel label="Recipes with culantro">{cards}</Carousel>
        </I18nextProvider>,
      );
      const region = screen.getByRole("region", { name: "Recipes with culantro" });
      expect(region).toHaveAttribute("aria-roledescription", "carousel");
      expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
      expect(screen.getByRole("button", { name: "Next" })).toBeEnabled();
      expect(within(region).getByText("1 of 3")).toHaveAttribute("aria-live", "polite");
    });
  });
});
