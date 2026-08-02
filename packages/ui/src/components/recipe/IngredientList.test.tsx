import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { IngredientList } from "./IngredientList";

describe("IngredientList", () => {
  it("affiche les quantités recalculées pour le nombre de personnes", () => {
    render(
      <IngredientList
        ingredients={[
          { name: "nouilles de riz bánh phở", qty: 400, unit: "g" },
          { name: "œufs", qty: 1.33, unit: "œuf" },
        ]}
        baseServings={4}
        servings={8}
      />,
    );
    expect(screen.getByText("nouilles de riz bánh phở")).toBeInTheDocument();
    expect(screen.getByText(/800/)).toBeInTheDocument();
    // 1,33 × 2 = 2,66 → 3 œufs
    expect(screen.getByText("œufs", { selector: "em" })).toBeInTheDocument();
    expect(screen.getByText(/^3/)).toBeInTheDocument();
  });
});
