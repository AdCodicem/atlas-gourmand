import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { UnitConverter } from "./UnitConverter";
import { DEMO_PANTRY } from "./scaling";

const result = () => screen.getByRole("status");

describe("UnitConverter", () => {
  it("converts 100 g of wheat flour into liters", async () => {
    const user = userEvent.setup();
    render(<UnitConverter pantry={DEMO_PANTRY} defaultTo="l" />);
    // without a foodstuff, a mass doesn't become a volume
    expect(result()).toHaveTextContent("Choisis un aliment");
    await user.selectOptions(screen.getByLabelText("Aliment"), "wheat-flour");
    expect(result()).toHaveTextContent("100 g de farine de blé");
    expect(result()).toHaveTextContent("≈ 0,19 l");
    expect(result()).toHaveTextContent("Versée à la cuillère puis arasée, non tassée.");
  });

  it("only offers the foodstuffs it can convert", () => {
    render(<UnitConverter pantry={DEMO_PANTRY} />);
    const foods = screen.getByLabelText("Aliment");
    expect(foods).toHaveTextContent("Farine de blé");
    // the catalog's phở foodstuffs carry no density
    expect(foods).not.toHaveTextContent("Gîte de bœuf");
  });

  it("reads a tablespoon in milliliters, and the typed quantity as a recipe writes it", async () => {
    const user = userEvent.setup();
    render(<UnitConverter defaultQty="1" defaultFrom="tbsp" defaultTo="ml" />);
    expect(result()).toHaveTextContent("1 c. à s.");
    expect(result()).toHaveTextContent("15 ml");
    const qty = screen.getByLabelText("Quantité");
    await user.clear(qty);
    await user.type(qty, "1 ½");
    expect(result()).toHaveTextContent("22,5 ml");
    await user.clear(qty);
    await user.type(qty, "beaucoup");
    expect(result()).toHaveTextContent("Écris une quantité");
  });

  it("swaps the two units", async () => {
    const user = userEvent.setup();
    render(<UnitConverter defaultQty="1" defaultFrom="us-cup" defaultTo="ml" />);
    expect(result()).toHaveTextContent("237 ml");
    await user.click(screen.getByRole("button", { name: "Inverser les unités" }));
    expect(screen.getByLabelText("De")).toHaveValue("ml");
    expect(screen.getByLabelText("Vers")).toHaveValue("us-cup");
  });

  it("offers a foodstuff's own measures once it is chosen, and drops them when it goes", async () => {
    const user = userEvent.setup();
    render(
      <UnitConverter
        pantry={DEMO_PANTRY}
        defaultQty="1"
        defaultFood="butter"
        defaultFrom="stick"
        defaultTo="g"
      />,
    );
    expect(result()).toHaveTextContent("1 stick de beurre");
    expect(result()).toHaveTextContent("113 g");
    await user.selectOptions(screen.getByLabelText("Aliment"), "wheat-flour");
    expect(screen.getByLabelText("De")).toHaveValue("g");
  });

  it("counts eggs by size, weighed in the shell — and doesn't write « d'œuf » after them", async () => {
    render(
      <UnitConverter
        pantry={DEMO_PANTRY}
        defaultQty="2"
        defaultFood="egg"
        defaultFrom="large"
        defaultTo="g"
      />,
    );
    expect(result()).toHaveTextContent("2 gros œufs");
    expect(result()).not.toHaveTextContent("d'œuf");
    expect(result()).toHaveTextContent("≈ 136 g");
    expect(result()).toHaveTextContent("Coquille comprise.");
  });

  it("files the units by country, ounces under both the US and the UK", () => {
    render(<UnitConverter />);
    const groups = [...screen.getByLabelText("De").querySelectorAll("optgroup")];
    const labels = groups.map((g) => g.label);
    expect(labels).toEqual([
      "Métrique",
      "Cuillères",
      "Mesures d'autrefois",
      "États-Unis",
      "Royaume-Uni",
      "Australie",
      "Four",
    ]);
    const ounces = groups.filter((g) => g.querySelector('option[value="oz"]'));
    expect(ounces.map((g) => g.label)).toEqual(["États-Unis", "Royaume-Uni"]);
  });

  it("switches to the oven: temperatures only, and the fan oven takes 20 °C off", async () => {
    const user = userEvent.setup();
    render(<UnitConverter pantry={DEMO_PANTRY} defaultQty="180" />);
    await user.selectOptions(screen.getByLabelText("De"), "celsius");
    // the target follows the source into the oven
    expect(screen.getByLabelText("Vers")).toHaveValue("fahrenheit");
    expect(screen.queryByLabelText("Aliment")).not.toBeInTheDocument();
    expect(result()).toHaveTextContent("≈ 355 °F");
    await user.click(screen.getByLabelText(/chaleur tournante/));
    expect(result()).toHaveTextContent("en chaleur tournante");
    expect(result()).toHaveTextContent("320 °F");
    await user.selectOptions(screen.getByLabelText("Vers"), "thermostat");
    expect(result()).toHaveTextContent("th. 5-6");
  });
});

describe("UnitConverter — defaults", () => {
  it("brings a target of the wrong family back to that family's default", () => {
    render(<UnitConverter defaultQty="350" defaultFrom="fahrenheit" />);
    expect(screen.getByLabelText("Vers")).toHaveValue("celsius");
    expect(result()).toHaveTextContent("≈ 175 °C");
  });

  it("brings a foodstuff's measure back to the gram when no foodstuff is chosen", () => {
    render(<UnitConverter pantry={DEMO_PANTRY} defaultFrom="stick" defaultTo="oz" />);
    expect(screen.getByLabelText("De")).toHaveValue("g");
    expect(result()).toHaveTextContent("3,53 oz");
  });
});
