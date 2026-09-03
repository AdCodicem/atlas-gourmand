import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { RecipeSteps } from "./RecipeSteps";

const STEPS = [
  { title: "Le bouillon", body: "Trois heures de frémissement.", duration: "3 h" },
  { title: "L'écume", body: "Écume régulièrement.", note: "un bouillon se juge à sa clarté" },
  { body: "Sers sans attendre." },
];

describe("RecipeSteps", () => {
  it("numérote les étapes et rend durée, aparté et étape sans titre", () => {
    render(<RecipeSteps steps={STEPS} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Le bouillon" })).toBeInTheDocument();
    expect(screen.getByText("3 h")).toBeInTheDocument();
    expect(screen.getByText("un bouillon se juge à sa clarté")).toBeInTheDocument();
    expect(screen.getByText("Sers sans attendre.")).toBeInTheDocument();
  });

  it("pose l'objet collé sous la consigne, hors de sa mesure", () => {
    render(
      <RecipeSteps
        steps={[{ ...STEPS[0], aside: <figure data-testid="polaroid">photo</figure> }]}
      />,
    );
    const aside = screen.getByTestId("polaroid").parentElement;
    expect(aside).toBeInTheDocument();
    expect(aside?.previousElementSibling).toHaveTextContent("Trois heures de frémissement.");
  });

  it("décale la numérotation quand la route reprend en cours de chemin", () => {
    render(<RecipeSteps steps={STEPS} start={4} />);
    expect(screen.getByText("4")).toBeInTheDocument();
    expect(screen.getByText("6")).toBeInTheDocument();
    expect(screen.queryByText("1")).not.toBeInTheDocument();
  });
});
