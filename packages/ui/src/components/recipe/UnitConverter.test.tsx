import { describe, expect, it } from "vitest";
import type { ReactElement } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nextProvider } from "react-i18next";
import { createUiI18n } from "../../i18n/i18n";
import { UnitConverter } from "./UnitConverter";
import { DEMO_PANTRY, type Pantry } from "./scaling";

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

describe("UnitConverter — in English", () => {
  const en = createUiI18n("en");
  const renderEn = (ui: ReactElement) => render(<I18nextProvider i18n={en}>{ui}</I18nextProvider>);
  /** The demo pantry's structure with English words — content comes in the page's language. */
  const pantry: Pantry = {
    "wheat-flour": {
      ...DEMO_PANTRY["wheat-flour"],
      name: "wheat flour",
      densityNote: "spooned in and leveled, not packed",
    },
    butter: {
      ...DEMO_PANTRY.butter,
      name: "butter",
      measures: [{ id: "stick", label: ["stick", "sticks"], name: "US stick", grams: 113.4 }],
    },
  };

  it("converts 100 g of wheat flour into liters, in English words and numbers", async () => {
    const user = userEvent.setup();
    renderEn(<UnitConverter pantry={pantry} defaultTo="l" />);
    expect(screen.getByRole("heading", { name: "Converter" })).toBeInTheDocument();
    expect(result()).toHaveTextContent(
      "Pick an ingredient: 100 g of flour and 100 g of honey don’t take up the same room.",
    );
    await user.selectOptions(screen.getByLabelText("Ingredient"), "wheat-flour");
    expect(result()).toHaveTextContent(
      "100 g of wheat flour: ≈ 0.19 l Spooned in and leveled, not packed.",
    );
  });

  it("writes a cup and its spoons, and reads a decimal comma back as a point", async () => {
    const user = userEvent.setup();
    renderEn(<UnitConverter defaultQty="207" defaultFrom="ml" defaultTo="us-cup" />);
    expect(result()).toHaveTextContent("207 ml: ¾ US cup + 2 tbsp");
    const qty = screen.getByLabelText("Quantity");
    await user.clear(qty);
    await user.type(qty, "1,5");
    expect(result()).toHaveTextContent("1.5 ml:");
    await user.clear(qty);
    await user.type(qty, "a lot");
    expect(result()).toHaveTextContent("Write a quantity: 100, 1.5, ¾, or 1 ½.");
  });

  it("reads thousands grouped by a comma", () => {
    renderEn(<UnitConverter defaultQty="1,500" defaultFrom="g" defaultTo="kg" />);
    expect(result()).toHaveTextContent("1,500 g: 1.5 kg");
  });

  it("writes pounds and ounces side by side, and an ingredient's own measures", () => {
    renderEn(
      <UnitConverter
        pantry={pantry}
        defaultQty="4.5"
        defaultFood="butter"
        defaultFrom="stick"
        defaultTo="lb"
      />,
    );
    expect(result()).toHaveTextContent("4.5 sticks of butter: 1 lb 2 oz");
    expect(screen.getByLabelText("From").querySelector('optgroup[label="Butter"]')).not.toBeNull();
  });

  it("names its controls and its unit sections in English", () => {
    renderEn(<UnitConverter pantry={pantry} />);
    expect(screen.getByRole("button", { name: "Swap the units" })).toBeInTheDocument();
    expect(screen.getByLabelText("To")).toHaveValue("us-cup");
    expect(screen.getByLabelText("Ingredient")).toHaveTextContent("No ingredient");
    const groups = [...screen.getByLabelText("From").querySelectorAll("optgroup")].map(
      (g) => g.label,
    );
    expect(groups).toEqual([
      "Metric",
      "Spoons",
      "Old household measures",
      "United States",
      "United Kingdom",
      "Australia",
      "Oven",
    ]);
    expect(screen.getAllByRole("option", { name: "US tablespoon" })).toHaveLength(2);
  });

  it("takes 20 °C off for a convection oven, and reads a French thermostat in full", async () => {
    const user = userEvent.setup();
    renderEn(<UnitConverter defaultQty="180" defaultFrom="celsius" defaultTo="fahrenheit" />);
    expect(result()).toHaveTextContent("180 °C: ≈ 355 °F");
    await user.click(screen.getByLabelText("Convection oven (−20 °C)"));
    expect(result()).toHaveTextContent("180 °C, in a convection oven: 320 °F");
    await user.selectOptions(screen.getByLabelText("To"), "thermostat");
    expect(result()).toHaveTextContent("thermostat 5–6");
  });

  it("says in English when a reading is off the dial", () => {
    renderEn(<UnitConverter defaultQty="12" defaultFrom="thermostat" defaultTo="celsius" />);
    expect(result()).toHaveTextContent("Off the dial: no oven goes that far.");
  });
});
