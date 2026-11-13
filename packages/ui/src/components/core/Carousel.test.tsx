import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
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
});
