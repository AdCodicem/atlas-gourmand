import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { RecipeSteps } from "./RecipeSteps";

const STEPS = [
  { title: "Le bouillon", body: "Trois heures de frémissement.", duration: "3 h" },
  { title: "L'écume", body: "Écumer régulièrement.", note: "un bouillon se juge à sa clarté" },
  { body: "Servir sans attendre." },
];

describe("RecipeSteps", () => {
  it("numbers the steps and renders duration, aside and an untitled step", () => {
    render(<RecipeSteps steps={STEPS} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Le bouillon" })).toBeInTheDocument();
    expect(screen.getByText("3 h")).toBeInTheDocument();
    expect(screen.getByText("un bouillon se juge à sa clarté")).toBeInTheDocument();
    expect(screen.getByText("Servir sans attendre.")).toBeInTheDocument();
  });

  it("lays the pasted object under the instruction, outside its measure", () => {
    render(
      <RecipeSteps
        steps={[{ ...STEPS[0], aside: <figure data-testid="polaroid">photo</figure> }]}
      />,
    );
    const aside = screen.getByTestId("polaroid").parentElement;
    expect(aside).toBeInTheDocument();
    expect(aside?.previousElementSibling).toHaveTextContent("Trois heures de frémissement.");
  });

  it("offsets the numbering when the route resumes partway along", () => {
    render(<RecipeSteps steps={STEPS} start={4} />);
    expect(screen.getByText("4")).toBeInTheDocument();
    expect(screen.getByText("6")).toBeInTheDocument();
    expect(screen.queryByText("1")).not.toBeInTheDocument();
  });
});
