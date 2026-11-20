import type { ReactElement } from "react";
import { I18nextProvider } from "react-i18next";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createUiI18n } from "../../i18n/i18n";
import { IngredientList } from "./IngredientList";
import type { IngredientGroup, Pantry } from "./scaling";

const PANTRY: Pantry = {
  "banh-pho-noodles": { name: "nouilles de riz bánh phở", aisle: "world" },
  "marrow-bone": { name: "os à moelle", aisle: "meat" },
  "beef-shank": { name: "gîte de bœuf", aisle: "meat" },
  ginger: { name: "gingembre frais", aisle: "produce" },
  cilantro: { name: "coriandre", aisle: "produce" },
  lime: { name: "citron vert", aisle: "produce" },
  egg: { name: "œuf", aisle: "dairy", caliber: true },
  "birds-eye-chili": { name: "piment oiseau", aisle: "produce", plural: "piments oiseau" },
  "cayenne-pepper": { name: "piment de Cayenne", aisle: "spices" },
  "espelette-pepper": { name: "piment d'Espelette", aisle: "spices" },
  "fish-sauce": { name: "nuoc-mâm", aisle: "world" },
  "soy-sauce": { name: "sauce soja claire", aisle: "sauces" },
  "hoisin-sauce": { name: "sauce hoisin", aisle: "world" },
  sriracha: { name: "sriracha", aisle: "sauces" },
};

const GROUPS: IngredientGroup[] = [
  {
    id: "broth",
    title: "Pour le bouillon",
    note: "À lancer la veille.",
    items: [
      { ref: "marrow-bone", qty: 1500, unit: "g" },
      { ref: "ginger", qty: 60, unit: "g" },
    ],
  },
  {
    id: "garnishes",
    title: "Pour le service",
    items: [{ ref: "cilantro", qty: 1, unit: "bunch" }],
  },
];

describe("IngredientList", () => {
  it("shows the quantities recomputed for the number of servings", () => {
    render(
      <IngredientList
        pantry={PANTRY}
        ingredients={[
          { ref: "banh-pho-noodles", qty: 400, unit: "g" },
          { ref: "egg", qty: 1.33 },
        ]}
        baseServings={4}
        servings={8}
      />,
    );
    expect(screen.getByText("nouilles de riz bánh phở")).toBeInTheDocument();
    expect(screen.getByText(/800/)).toBeInTheDocument();
    // 1.33 × 2 = 2.66 → « 3 petits œufs »: the agreement moves to the name, the unit stays absent
    expect(screen.getByText("œufs")).toBeInTheDocument();
    expect(screen.getByText("3 petits")).toBeInTheDocument();
  });

  it("takes from the catalog the name and agreements the recipe doesn't rewrite", () => {
    render(
      <IngredientList
        pantry={PANTRY}
        ingredients={[
          // neither name nor caliber here: everything comes from the foodstuff
          { ref: "egg", qty: 1.33 },
          // the recipe, for its part, keeps the last word on the name
          { ref: "lime", name: "citron vert de Menton", qty: 2 },
        ]}
        baseServings={4}
        servings={4}
      />,
    );
    expect(screen.getByText("1 gros")).toBeInTheDocument();
    expect(screen.getByText("œuf")).toBeInTheDocument();
    expect(screen.getByText("citrons verts de Menton")).toBeInTheDocument();
  });

  it("writes the buying criterion and the gesture as a comment, behind a dash", () => {
    render(
      <IngredientList
        pantry={PANTRY}
        ingredients={[
          { ref: "beef-shank", qty: 300, unit: "g", prep: "à trancher fin" },
          { ref: "egg", qty: 1.33, prep: "pour le bò tái" },
          { ref: "lime", qty: 2, note: "bien mûr", prep: "en quartiers" },
        ]}
        baseServings={4}
        servings={4}
      />,
    );
    // the name stays the bare foodstuff — it's what will end up in the basket
    expect(screen.getByText("gîte de bœuf")).toBeInTheDocument();
    expect(screen.getByText("œuf")).toBeInTheDocument();
    // the comment lives in its own <em>, the space inside it
    expect(screen.getByText("– à trancher fin", { selector: "em" })).toBeInTheDocument();
    expect(screen.getByText("– pour le bò tái", { selector: "em" })).toBeInTheDocument();
    // buying criterion first, gesture second
    expect(screen.getByText("– bien mûr, en quartiers", { selector: "em" })).toBeInTheDocument();
  });

  it("writes no unit after the number when the ingredient carries none", () => {
    render(
      <IngredientList
        pantry={PANTRY}
        ingredients={[
          { ref: "lime", qty: 2 },
          { ref: "ginger", qty: 60, unit: "g" },
        ]}
        baseServings={4}
        servings={8}
      />,
    );
    expect(screen.getByText("citrons verts")).toBeInTheDocument();
    expect(screen.getByText("4")).toBeInTheDocument();
    // only the unit is in an <em>: « g » gets one, the lime doesn't
    expect(screen.getByText("g", { selector: "em" })).toBeInTheDocument();
    expect(screen.queryByText("citron", { selector: "em" })).not.toBeInTheDocument();
  });

  it("shows the groups, their note, their count, and recomputes within each", () => {
    render(<IngredientList pantry={PANTRY} ingredients={GROUPS} baseServings={4} servings={8} />);
    expect(screen.getByRole("heading", { name: "Pour le bouillon" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Pour le service" })).toBeInTheDocument();
    expect(screen.getByText("À lancer la veille.")).toBeInTheDocument();
    expect(screen.getByText("2 ingrédients")).toBeInTheDocument();
    expect(screen.getByText("1 ingrédient")).toBeInTheDocument();
    // same baseServings for every group: ×2 everywhere
    expect(screen.getByText(/^3/)).toBeInTheDocument(); // 1500 g → 3 kg
    expect(screen.getByText(/^120/)).toBeInTheDocument(); // 60 g → 120 g
    expect(screen.getByText("bottes", { selector: "em" })).toBeInTheDocument();
  });

  it("hides the count with showCounts={false}", () => {
    render(<IngredientList pantry={PANTRY} ingredients={GROUPS} showCounts={false} />);
    expect(screen.queryByText("2 ingrédients")).not.toBeInTheDocument();
  });

  it("collapses and expands a group when collapsible", async () => {
    const user = userEvent.setup();
    render(<IngredientList pantry={PANTRY} ingredients={GROUPS} collapsible />);
    const toggle = screen.getByRole("button", { name: /Pour le bouillon/ });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("os à moelle")).toBeVisible();
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText("os à moelle")).not.toBeVisible();
    // the other group hasn't moved
    expect(screen.getByText("coriandre")).toBeVisible();
    await user.click(toggle);
    expect(screen.getByText("os à moelle")).toBeVisible();
  });

  it("honors defaultOpen: false on first render", () => {
    render(
      <IngredientList
        pantry={PANTRY}
        ingredients={[{ ...GROUPS[0], defaultOpen: false }, GROUPS[1]]}
        collapsible
      />,
    );
    expect(screen.getByRole("button", { name: /Pour le bouillon/ })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(screen.getByText("os à moelle")).not.toBeVisible();
  });

  it("without collapsible, titles aren't buttons", () => {
    render(<IngredientList pantry={PANTRY} ingredients={GROUPS} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("writes optionals « facultatif » and removes them with a button", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(
      <IngredientList
        pantry={PANTRY}
        ingredients={[
          { ref: "lime", qty: 2 },
          { ref: "birds-eye-chili", qty: 2, optional: true },
        ]}
        onSelectionChange={onSelectionChange}
      />,
    );
    expect(screen.getByText("facultatif", { selector: "em" })).toBeInTheDocument();
    // only the optional one gets a button
    expect(screen.getAllByRole("button")).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: "Retirer : piment oiseau" }));
    // the selection comes out already named: the catalog has been applied
    expect(onSelectionChange).toHaveBeenLastCalledWith([
      { ref: "lime", name: "citron vert", qty: 2 },
    ]);
    // struck, not gone: its button puts it back
    expect(screen.getByText("piments oiseau").closest("li")?.className).toMatch(/out/);
    await user.click(screen.getByRole("button", { name: "Rajouter : piment oiseau" }));
    expect(onSelectionChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ ref: "lime" }),
      expect.objectContaining({ ref: "birds-eye-chili", plural: "piments oiseau" }),
    ]);
  });

  it("honors defaultIncluded: false", () => {
    render(
      <IngredientList
        pantry={PANTRY}
        ingredients={[{ ref: "birds-eye-chili", qty: 2, optional: true, defaultIncluded: false }]}
      />,
    );
    expect(screen.getByRole("button", { name: "Rajouter : piment oiseau" })).toBeInTheDocument();
  });

  it("writes each alternative under the line: its type, what it takes, what it changes", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(
      <IngredientList
        pantry={PANTRY}
        ingredients={[
          {
            ref: "espelette-pepper",
            qty: 1,
            unit: "tsp",
            comment: "doux et fruité",
            alternatives: [
              {
                ref: "cayenne-pepper",
                qty: 0.5,
                unit: "tsp",
                sense: "taste",
                label: "Plus fort",
                comment: "une chaleur qui dure",
              },
            ],
          },
        ]}
        baseServings={4}
        servings={8}
        onSelectionChange={onSelectionChange}
      />,
    );
    // readable without clicking anything: the type, the quantity scaled, the comment
    // named by what it shows, so a reader piloting by voice says what they read
    const take = screen.getByRole("button", { name: /^Plus fort : 1 c\. à c\. piment de Cayenne/ });
    expect(take).toHaveTextContent(
      "Plus fort : 1 c. à c. piment de Cayenne – une chaleur qui dure",
    );
    await user.click(take);
    expect(onSelectionChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ ref: "cayenne-pepper", name: "piment de Cayenne", qty: 0.5 }),
    ]);
    // the line now reads the alternative, and the recipe's own goes under it with its comment
    expect(screen.getByText("piment de Cayenne")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /^La recette : 2 c\. à c\. piment d'Espelette/ }),
    ).toHaveTextContent("La recette : 2 c. à c. piment d'Espelette – doux et fruité");
  });

  it("writes the sense's own type when the alternative names none", () => {
    render(
      <IngredientList
        pantry={PANTRY}
        ingredients={[
          {
            ref: "fish-sauce",
            qty: 3,
            unit: "tbsp",
            alternatives: [{ ref: "soy-sauce", sense: "fallback" }],
          },
        ]}
      />,
    );
    // the alternative inherits the ingredient's quantity
    expect(screen.getByRole("button", { name: /^À défaut/ })).toHaveTextContent(
      "À défaut : 3 c. à s. sauce soja claire",
    );
  });

  it("draws the site's sign before each option", () => {
    render(
      <IngredientList
        pantry={PANTRY}
        ingredients={[
          {
            ref: "fish-sauce",
            qty: 3,
            unit: "tbsp",
            alternatives: [{ ref: "soy-sauce", sense: "diet", label: "Sans poisson" }],
          },
        ]}
        optionIcon={(alt) => <i data-testid="sign">{alt?.sense ?? "original"}</i>}
      />,
    );
    expect(screen.getByTestId("sign")).toHaveTextContent("diet");
  });

  it("follows the choice it is given, and reports every change", async () => {
    const user = userEvent.setup();
    const onChoiceChange = vi.fn();
    render(
      <IngredientList
        pantry={PANTRY}
        ingredients={[
          { ref: "fish-sauce", qty: 3, unit: "tbsp", alternatives: [{ ref: "soy-sauce" }] },
        ]}
        choice={{ picks: { ":fish-sauce": 1 }, off: {}, groupsOff: {} }}
        onChoiceChange={onChoiceChange}
      />,
    );
    expect(screen.getByText("sauce soja claire")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /nuoc-mâm/ }));
    expect(onChoiceChange).toHaveBeenLastCalledWith({
      picks: { ":fish-sauce": 0 },
      off: {},
      groupsOff: {},
    });
  });

  it("removes a whole sub-preparation with a single button", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(
      <IngredientList
        pantry={PANTRY}
        ingredients={[
          GROUPS[0],
          {
            id: "hot-sauce",
            title: "Pour la sauce piquante",
            optional: true,
            items: [
              { ref: "hoisin-sauce", qty: 2, unit: "tbsp" },
              { ref: "sriracha", qty: 1, unit: "tbsp" },
            ],
          },
        ]}
        onSelectionChange={onSelectionChange}
      />,
    );
    // a single button for the whole group, none on its lines
    expect(screen.getAllByRole("button")).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: "Retirer : pour la sauce piquante" }));
    expect(onSelectionChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ ref: "marrow-bone" }),
      expect.objectContaining({ ref: "ginger" }),
    ]);
    // the lines stay readable, struck
    expect(screen.getByText("sauce hoisin")).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Rajouter : pour la sauce piquante" }),
    ).toBeInTheDocument();
  });

  it("without a catalog, the ingredient is self-sufficient", () => {
    render(<IngredientList ingredients={[{ ref: "yuzu", name: "yuzu", qty: 2 }]} servings={4} />);
    expect(screen.getByText("yuzus")).toBeInTheDocument();
  });

  it("leads a foodstuff that has a sheet to it — and only that one", async () => {
    const user = userEvent.setup();
    const open = vi.fn();
    render(
      <IngredientList
        pantry={PANTRY}
        ingredients={[
          { ref: "cilantro", qty: 1, unit: "bunch" },
          { ref: "lime", qty: 2 },
        ]}
        foodstuffLink={(ref) => (ref === "cilantro" ? { onClick: () => open(ref) } : undefined)}
      />,
    );
    await user.click(screen.getByRole("button", { name: "coriandre" }));
    expect(open).toHaveBeenCalledWith("cilantro");
    expect(screen.queryByRole("button", { name: /citrons verts/ })).not.toBeInTheDocument();
  });

  it("writes the sheet as a link when it has an address", () => {
    render(
      <IngredientList
        pantry={PANTRY}
        ingredients={[{ ref: "cilantro", qty: 1, unit: "bunch" }]}
        foodstuffLink={() => ({ href: "#ngo" })}
      />,
    );
    expect(screen.getByRole("link", { name: "coriandre" })).toHaveAttribute("href", "#ngo");
  });

  it("gives a quick look at the sheet before leading to it", async () => {
    const user = userEvent.setup();
    const open = vi.fn();
    render(
      <IngredientList
        pantry={PANTRY}
        ingredients={[{ ref: "cilantro", qty: 1, unit: "bunch" }]}
        foodstuffLink={(ref) => ({
          onClick: () => open(ref),
          peek: {
            heading: "Encyclopédie · herbe",
            name: "Ngò rí",
            rows: [{ label: "Où le trouver", value: "partout, au rayon frais" }],
          },
        })}
      />,
    );
    await user.tab();
    expect(screen.getByRole("dialog", { name: "Aperçu : Ngò rí" })).toHaveTextContent(
      "partout, au rayon frais",
    );
    await user.click(screen.getByRole("button", { name: "coriandre" }));
    expect(open).toHaveBeenCalledWith("cilantro");
  });
});

describe("IngredientList in English", () => {
  const en = (ui: ReactElement) =>
    render(<I18nextProvider i18n={createUiI18n("en")}>{ui}</I18nextProvider>);
  const EN_PANTRY: Pantry = {
    "marrow-bone": { name: "marrow bones", aisle: "meat" },
    ginger: { name: "fresh ginger", aisle: "produce" },
    cilantro: { name: "cilantro", aisle: "produce" },
    lime: { name: "lime", aisle: "produce" },
    egg: { name: "egg", aisle: "dairy", caliber: true },
    "birds-eye-chili": { name: "bird’s-eye chili", aisle: "produce" },
    "espelette-pepper": { name: "Espelette pepper", aisle: "spices" },
    "cayenne-pepper": { name: "cayenne pepper", aisle: "spices" },
    "fish-sauce": { name: "fish sauce", aisle: "world" },
    "soy-sauce": { name: "light soy sauce", aisle: "sauces" },
    "hoisin-sauce": { name: "hoisin sauce", aisle: "world" },
  };

  it("writes the quantities by the English grammar", () => {
    en(
      <IngredientList
        pantry={EN_PANTRY}
        ingredients={[
          { ref: "marrow-bone", qty: 1500, unit: "g" },
          { ref: "lime", qty: 2 },
          { ref: "egg", qty: 1.33 },
          { ref: "cilantro", qty: 1.5, unit: "bunch" },
        ]}
      />,
    );
    expect(screen.getByText("1.5")).toBeInTheDocument();
    expect(screen.getByText("kg", { selector: "em" })).toBeInTheDocument();
    expect(screen.getByText("limes")).toBeInTheDocument();
    expect(screen.getByText("1 large")).toBeInTheDocument();
    expect(screen.getByText("bunches", { selector: "em" })).toBeInTheDocument();
  });

  it("counts a group's ingredients and removes an optional in English", async () => {
    const user = userEvent.setup();
    en(
      <IngredientList
        pantry={EN_PANTRY}
        ingredients={[
          {
            id: "broth",
            title: "For the broth",
            items: [
              { ref: "marrow-bone", qty: 1500, unit: "g" },
              { ref: "birds-eye-chili", qty: 2, optional: true },
            ],
          },
          {
            id: "hot-sauce",
            title: "For the Saigon hot sauce",
            optional: true,
            items: [{ ref: "hoisin-sauce", qty: 2, unit: "tbsp" }],
          },
        ]}
      />,
    );
    expect(screen.getByText("2 ingredients")).toBeInTheDocument();
    expect(screen.getByText("1 ingredient")).toBeInTheDocument();
    expect(screen.getAllByText("optional", { selector: "em" })).toHaveLength(2);
    await user.click(screen.getByRole("button", { name: "Remove: bird’s-eye chili" }));
    expect(screen.getByText("(removed)")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add back: bird’s-eye chili" })).toBeInTheDocument();
    // The group's title lowered at its first letter only: a proper noun keeps its capital.
    await user.click(screen.getByRole("button", { name: "Remove: for the Saigon hot sauce" }));
    expect(
      screen.getByRole("button", { name: "Add back: for the Saigon hot sauce" }),
    ).toBeInTheDocument();
  });

  it("writes an alternative's type, and the recipe's own once it is taken", async () => {
    const user = userEvent.setup();
    en(
      <IngredientList
        pantry={EN_PANTRY}
        ingredients={[
          {
            ref: "fish-sauce",
            qty: 3,
            unit: "tbsp",
            comment: "the broth’s deep salt",
            alternatives: [{ ref: "soy-sauce", sense: "fallback" }],
          },
        ]}
      />,
    );
    expect(
      screen.getByRole("group", { name: "Other choices for: fish sauce" }),
    ).toBeInTheDocument();
    const take = screen.getByRole("button", { name: /^Failing that/ });
    expect(take).toHaveTextContent("Failing that: 3 tbsp light soy sauce");
    await user.click(take);
    expect(screen.getByRole("button", { name: /^The recipe/ })).toHaveTextContent(
      "The recipe: 3 tbsp fish sauce – the broth’s deep salt",
    );
  });
});
