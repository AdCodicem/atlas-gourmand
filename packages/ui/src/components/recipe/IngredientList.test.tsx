import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IngredientList } from "./IngredientList";
import type { IngredientGroup, Pantry } from "./scaling";

const PANTRY: Pantry = {
  "banh-pho-noodles": { name: "nouilles de riz bánh phở", aisle: "grocery" },
  "marrow-bone": { name: "os à moelle", aisle: "meat" },
  "beef-shank": { name: "gîte de bœuf", aisle: "meat" },
  ginger: { name: "gingembre frais", aisle: "produce" },
  cilantro: { name: "coriandre", aisle: "produce" },
  lime: { name: "citron vert", aisle: "produce" },
  egg: { name: "œuf", aisle: "dairy", caliber: true },
  "birds-eye-chili": { name: "piment oiseau", aisle: "produce", plural: "piments oiseau" },
  "cayenne-pepper": { name: "piment de Cayenne", aisle: "grocery" },
  "espelette-pepper": { name: "piment d'Espelette", aisle: "grocery" },
  "fish-sauce": { name: "nuoc-mâm", aisle: "grocery" },
  "soy-sauce": { name: "sauce soja claire", aisle: "grocery" },
  "hoisin-sauce": { name: "sauce hoisin", aisle: "grocery" },
  sriracha: { name: "sriracha", aisle: "grocery" },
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

  it("writes the gesture and the buying criterion in italics, beside the name", () => {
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
    // the comment, for its part, lives in its own <em>
    expect(screen.getByText("à trancher fin", { selector: "em" })).toBeInTheDocument();
    expect(screen.getByText("pour le bò tái", { selector: "em" })).toBeInTheDocument();
    // buying criterion first, gesture second
    const line = screen.getByText(/citrons verts/).closest("li")!;
    expect([...line.querySelectorAll("em")].map((e) => e.textContent?.trim())).toEqual([
      "bien mûr",
      "en quartiers",
    ]);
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

  it("flags optionals and removes them from the selection when unchecked", async () => {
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
    expect(screen.getByText("facultatif")).toBeInTheDocument();
    const box = screen.getByRole("checkbox", { name: "piment oiseau" });
    expect(box).toBeChecked();
    // only the optional one gets a checkbox
    expect(screen.getAllByRole("checkbox")).toHaveLength(1);
    await user.click(box);
    expect(box).not.toBeChecked();
    // the selection comes out already named: the catalog has been applied
    expect(onSelectionChange).toHaveBeenLastCalledWith([
      { ref: "lime", name: "citron vert", qty: 2 },
    ]);
    await user.click(box);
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
    expect(screen.getByRole("checkbox", { name: "piment oiseau" })).not.toBeChecked();
  });

  it("lays out each alternative on its own line, quantity and nuance included", async () => {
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
            note: "le plus doux",
            alternatives: [{ ref: "cayenne-pepper", qty: 0.5, unit: "tsp", note: "plus fort" }],
          },
        ]}
        baseServings={4}
        servings={8}
        onSelectionChange={onSelectionChange}
      />,
    );
    // both options, their quantities and their nuances are readable without clicking anything
    const espelette = screen.getByRole("radio", { name: /Espelette/ });
    const cayenne = screen.getByRole("radio", { name: /Cayenne/ });
    expect(espelette).toBeChecked();
    expect(screen.getByText("le plus doux")).toBeInTheDocument();
    expect(screen.getByText("plus fort")).toBeInTheDocument();
    expect(screen.getByText(/^2/)).toBeInTheDocument(); // 1 c. à c. ×2
    expect(screen.getByText(/^1/)).toBeInTheDocument(); // ½ c. à c. ×2
    await user.click(cayenne);
    expect(cayenne).toBeChecked();
    expect(espelette).not.toBeChecked();
    expect(onSelectionChange).toHaveBeenLastCalledWith([
      expect.objectContaining({
        ref: "cayenne-pepper",
        name: "piment de Cayenne",
        qty: 0.5,
        unit: "tsp",
      }),
    ]);
  });

  it("inherits the ingredient's quantity when the alternative gives none", async () => {
    const user = userEvent.setup();
    render(
      <IngredientList
        pantry={PANTRY}
        ingredients={[
          {
            ref: "fish-sauce",
            qty: 3,
            unit: "tbsp",
            alternatives: [{ ref: "soy-sauce", note: "sans poisson" }],
          },
        ]}
      />,
    );
    await user.click(screen.getByRole("radio", { name: /sauce soja claire/ }));
    expect(screen.getAllByText(/^3/)).toHaveLength(2); // both options carry 3 c. à s.
    expect(screen.getAllByText("c. à s.", { selector: "em" })).toHaveLength(2);
  });

  it("offers « sans … » (without …) when an ingredient with alternatives is also optional", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(
      <IngredientList
        pantry={PANTRY}
        ingredients={[
          { ref: "lime", qty: 2 },
          {
            ref: "birds-eye-chili",
            qty: 2,
            optional: true,
            alternatives: [{ ref: "cayenne-pepper", qty: 0.5, unit: "tsp" }],
          },
        ]}
        onSelectionChange={onSelectionChange}
      />,
    );
    // no checkbox: opting out is one option of the radio group
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    const none = screen.getByRole("radio", { name: "sans piment oiseau" });
    expect(screen.getByRole("radio", { name: /^2 piments oiseau$/ })).toBeChecked();
    await user.click(none);
    expect(none).toBeChecked();
    expect(onSelectionChange).toHaveBeenLastCalledWith([expect.objectContaining({ ref: "lime" })]);
    // going back to an alternative brings the ingredient back in
    await user.click(screen.getByRole("radio", { name: /Cayenne/ }));
    expect(onSelectionChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ ref: "lime" }),
      expect.objectContaining({ ref: "cayenne-pepper" }),
    ]);
  });

  it("unchecks a whole sub-preparation with a single box", async () => {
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
    // a single box for the whole group, none on its lines
    const box = screen.getByRole("checkbox", { name: "Pour la sauce piquante" });
    expect(screen.getAllByRole("checkbox")).toHaveLength(1);
    await user.click(box);
    expect(box).not.toBeChecked();
    expect(onSelectionChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ ref: "marrow-bone" }),
      expect.objectContaining({ ref: "ginger" }),
    ]);
    // the lines stay readable, only faded
    expect(screen.getByText("sauce hoisin")).toBeVisible();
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
            heading: "Cellier · herbe",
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
