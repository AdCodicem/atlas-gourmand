import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IngredientList } from "./IngredientList";
import type { IngredientGroup, Pantry } from "./scaling";

const PANTRY: Pantry = {
  "nouilles-banh-pho": { name: "nouilles de riz bánh phở", aisle: "épicerie" },
  "os-a-moelle": { name: "os à moelle", aisle: "boucherie" },
  "gite-de-boeuf": { name: "gîte de bœuf", aisle: "boucherie" },
  gingembre: { name: "gingembre frais", aisle: "primeur" },
  coriandre: { name: "coriandre", aisle: "primeur" },
  "citron-vert": { name: "citron vert", aisle: "primeur" },
  oeuf: { name: "œuf", aisle: "crèmerie", calibre: true },
  "piment-oiseau": { name: "piment oiseau", aisle: "primeur", plural: "piments oiseau" },
  "piment-cayenne": { name: "piment de Cayenne", aisle: "épicerie" },
  "piment-espelette": { name: "piment d'Espelette", aisle: "épicerie" },
  "nuoc-mam": { name: "nuoc-mâm", aisle: "épicerie" },
  "sauce-soja": { name: "sauce soja claire", aisle: "épicerie" },
  "sauce-hoisin": { name: "sauce hoisin", aisle: "épicerie" },
  sriracha: { name: "sriracha", aisle: "épicerie" },
};

const GROUPS: IngredientGroup[] = [
  {
    title: "Pour le bouillon",
    note: "À lancer la veille.",
    items: [
      { ref: "os-a-moelle", qty: 1500, unit: "g" },
      { ref: "gingembre", qty: 60, unit: "g" },
    ],
  },
  {
    title: "Pour le service",
    items: [{ ref: "coriandre", qty: 1, unit: "botte" }],
  },
];

describe("IngredientList", () => {
  it("affiche les quantités recalculées pour le nombre de personnes", () => {
    render(
      <IngredientList
        pantry={PANTRY}
        ingredients={[
          { ref: "nouilles-banh-pho", qty: 400, unit: "g" },
          { ref: "oeuf", qty: 1.33 },
        ]}
        baseServings={4}
        servings={8}
      />,
    );
    expect(screen.getByText("nouilles de riz bánh phở")).toBeInTheDocument();
    expect(screen.getByText(/800/)).toBeInTheDocument();
    // 1,33 × 2 = 2,66 → 3 petits œufs : l'accord passe sur le nom, l'unité reste absente
    expect(screen.getByText("œufs")).toBeInTheDocument();
    expect(screen.getByText("3 petits")).toBeInTheDocument();
  });

  it("prend au catalogue le nom et les accords que la recette ne réécrit pas", () => {
    render(
      <IngredientList
        pantry={PANTRY}
        ingredients={[
          // ni nom ni calibre ici : tout vient de la denrée
          { ref: "oeuf", qty: 1.33 },
          // la recette, elle, garde le dernier mot sur le nom
          { ref: "citron-vert", name: "citron vert de Menton", qty: 2 },
        ]}
        baseServings={4}
        servings={4}
      />,
    );
    expect(screen.getByText("1 gros")).toBeInTheDocument();
    expect(screen.getByText("œuf")).toBeInTheDocument();
    expect(screen.getByText("citrons verts de Menton")).toBeInTheDocument();
  });

  it("écrit le geste et le critère d'achat en italique, à côté du nom", () => {
    render(
      <IngredientList
        pantry={PANTRY}
        ingredients={[
          { ref: "gite-de-boeuf", qty: 300, unit: "g", prep: "à trancher fin" },
          { ref: "oeuf", qty: 1.33, prep: "pour le bò tái" },
          { ref: "citron-vert", qty: 2, note: "bien mûr", prep: "en quartiers" },
        ]}
        baseServings={4}
        servings={4}
      />,
    );
    // le nom reste la denrée nue — c'est lui qui se retrouvera au panier
    expect(screen.getByText("gîte de bœuf")).toBeInTheDocument();
    expect(screen.getByText("œuf")).toBeInTheDocument();
    // le commentaire, lui, vit dans son propre <em>
    expect(screen.getByText("à trancher fin", { selector: "em" })).toBeInTheDocument();
    expect(screen.getByText("pour le bò tái", { selector: "em" })).toBeInTheDocument();
    // critère d'achat d'abord, geste ensuite
    const line = screen.getByText(/citrons verts/).closest("li")!;
    expect([...line.querySelectorAll("em")].map((e) => e.textContent?.trim())).toEqual([
      "bien mûr",
      "en quartiers",
    ]);
  });

  it("n'écrit pas d'unité derrière le nombre quand l'ingrédient n'en porte pas", () => {
    render(
      <IngredientList
        pantry={PANTRY}
        ingredients={[
          { ref: "citron-vert", qty: 2 },
          { ref: "gingembre", qty: 60, unit: "g" },
        ]}
        baseServings={4}
        servings={8}
      />,
    );
    expect(screen.getByText("citrons verts")).toBeInTheDocument();
    expect(screen.getByText("4")).toBeInTheDocument();
    // l'unité seule est en <em> : « g » en porte un, le citron non
    expect(screen.getByText("g", { selector: "em" })).toBeInTheDocument();
    expect(screen.queryByText("citron", { selector: "em" })).not.toBeInTheDocument();
  });

  it("affiche les groupes, leur note, leur compte, et recalcule dans chacun", () => {
    render(<IngredientList pantry={PANTRY} ingredients={GROUPS} baseServings={4} servings={8} />);
    expect(screen.getByRole("heading", { name: "Pour le bouillon" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Pour le service" })).toBeInTheDocument();
    expect(screen.getByText("À lancer la veille.")).toBeInTheDocument();
    expect(screen.getByText("2 ingrédients")).toBeInTheDocument();
    expect(screen.getByText("1 ingrédient")).toBeInTheDocument();
    // même baseServings pour tous les groupes : ×2 partout
    expect(screen.getByText(/^3/)).toBeInTheDocument(); // 1500 g → 3 kg
    expect(screen.getByText(/^120/)).toBeInTheDocument(); // 60 g → 120 g
    expect(screen.getByText("bottes", { selector: "em" })).toBeInTheDocument();
  });

  it("masque le compte avec showCounts={false}", () => {
    render(<IngredientList pantry={PANTRY} ingredients={GROUPS} showCounts={false} />);
    expect(screen.queryByText("2 ingrédients")).not.toBeInTheDocument();
  });

  it("replie et déplie un groupe quand collapsible", async () => {
    const user = userEvent.setup();
    render(<IngredientList pantry={PANTRY} ingredients={GROUPS} collapsible />);
    const toggle = screen.getByRole("button", { name: /Pour le bouillon/ });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("os à moelle")).toBeVisible();
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText("os à moelle")).not.toBeVisible();
    // l'autre groupe n'a pas bougé
    expect(screen.getByText("coriandre")).toBeVisible();
    await user.click(toggle);
    expect(screen.getByText("os à moelle")).toBeVisible();
  });

  it("respecte defaultOpen: false au premier rendu", () => {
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

  it("sans collapsible, les titres ne sont pas des boutons", () => {
    render(<IngredientList pantry={PANTRY} ingredients={GROUPS} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("marque les facultatifs et les retire de la sélection quand on les décoche", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(
      <IngredientList
        pantry={PANTRY}
        ingredients={[
          { ref: "citron-vert", qty: 2 },
          { ref: "piment-oiseau", qty: 2, optional: true },
        ]}
        onSelectionChange={onSelectionChange}
      />,
    );
    expect(screen.getByText("facultatif")).toBeInTheDocument();
    const box = screen.getByRole("checkbox", { name: "piment oiseau" });
    expect(box).toBeChecked();
    // seul le facultatif porte une case
    expect(screen.getAllByRole("checkbox")).toHaveLength(1);
    await user.click(box);
    expect(box).not.toBeChecked();
    // la sélection sort déjà nommée : le catalogue a été appliqué
    expect(onSelectionChange).toHaveBeenLastCalledWith([
      { ref: "citron-vert", name: "citron vert", qty: 2 },
    ]);
    await user.click(box);
    expect(onSelectionChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ ref: "citron-vert" }),
      expect.objectContaining({ ref: "piment-oiseau", plural: "piments oiseau" }),
    ]);
  });

  it("respecte defaultIncluded: false", () => {
    render(
      <IngredientList
        pantry={PANTRY}
        ingredients={[{ ref: "piment-oiseau", qty: 2, optional: true, defaultIncluded: false }]}
      />,
    );
    expect(screen.getByRole("checkbox", { name: "piment oiseau" })).not.toBeChecked();
  });

  it("aligne chaque variante sur sa propre ligne, quantité et nuance comprises", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(
      <IngredientList
        pantry={PANTRY}
        ingredients={[
          {
            ref: "piment-espelette",
            qty: 1,
            unit: "c. à c.",
            note: "le plus doux",
            alternatives: [{ ref: "piment-cayenne", qty: 0.5, unit: "c. à c.", note: "plus fort" }],
          },
        ]}
        baseServings={4}
        servings={8}
        onSelectionChange={onSelectionChange}
      />,
    );
    // les deux options, leurs quantités et leurs nuances sont lisibles sans rien cliquer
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
        ref: "piment-cayenne",
        name: "piment de Cayenne",
        qty: 0.5,
        unit: "c. à c.",
      }),
    ]);
  });

  it("hérite de la quantité de l'ingrédient quand la variante n'en donne pas", async () => {
    const user = userEvent.setup();
    render(
      <IngredientList
        pantry={PANTRY}
        ingredients={[
          {
            ref: "nuoc-mam",
            qty: 3,
            unit: "c. à s.",
            alternatives: [{ ref: "sauce-soja", note: "sans poisson" }],
          },
        ]}
      />,
    );
    await user.click(screen.getByRole("radio", { name: /sauce soja claire/ }));
    expect(screen.getAllByText(/^3/)).toHaveLength(2); // les deux options portent 3 c. à s.
    expect(screen.getAllByText("c. à s.", { selector: "em" })).toHaveLength(2);
  });

  it("propose « sans … » quand un ingrédient à variantes est aussi facultatif", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(
      <IngredientList
        pantry={PANTRY}
        ingredients={[
          { ref: "citron-vert", qty: 2 },
          {
            ref: "piment-oiseau",
            qty: 2,
            optional: true,
            alternatives: [{ ref: "piment-cayenne", qty: 0.5, unit: "c. à c." }],
          },
        ]}
        onSelectionChange={onSelectionChange}
      />,
    );
    // pas de case à cocher : le refus est une option du groupe radio
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    const sans = screen.getByRole("radio", { name: "sans piment oiseau" });
    expect(screen.getByRole("radio", { name: /^2 piments oiseau$/ })).toBeChecked();
    await user.click(sans);
    expect(sans).toBeChecked();
    expect(onSelectionChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ ref: "citron-vert" }),
    ]);
    // revenir sur une variante réintègre l'ingrédient
    await user.click(screen.getByRole("radio", { name: /Cayenne/ }));
    expect(onSelectionChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ ref: "citron-vert" }),
      expect.objectContaining({ ref: "piment-cayenne" }),
    ]);
  });

  it("décoche une sous-préparation entière d'une seule case", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(
      <IngredientList
        pantry={PANTRY}
        ingredients={[
          GROUPS[0],
          {
            title: "Pour la sauce piquante",
            optional: true,
            items: [
              { ref: "sauce-hoisin", qty: 2, unit: "c. à s." },
              { ref: "sriracha", qty: 1, unit: "c. à s." },
            ],
          },
        ]}
        onSelectionChange={onSelectionChange}
      />,
    );
    // une seule case pour tout le groupe, aucune sur ses lignes
    const box = screen.getByRole("checkbox", { name: "Pour la sauce piquante" });
    expect(screen.getAllByRole("checkbox")).toHaveLength(1);
    await user.click(box);
    expect(box).not.toBeChecked();
    expect(onSelectionChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ ref: "os-a-moelle" }),
      expect.objectContaining({ ref: "gingembre" }),
    ]);
    // les lignes restent lisibles, seulement estompées
    expect(screen.getByText("sauce hoisin")).toBeVisible();
  });

  it("sans catalogue, l'ingrédient se suffit à lui-même", () => {
    render(<IngredientList ingredients={[{ ref: "yuzu", name: "yuzu", qty: 2 }]} servings={4} />);
    expect(screen.getByText("yuzus")).toBeInTheDocument();
  });
});
