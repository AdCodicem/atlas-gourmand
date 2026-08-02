import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PortionCalculator } from "./PortionCalculator";

describe("PortionCalculator", () => {
  it("démarre à 4 par défaut et incrémente/décrémente", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<PortionCalculator onChange={onChange} />);
    expect(screen.getByText("4")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Plus" }));
    expect(screen.getByText("5")).toBeInTheDocument();
    expect(onChange).toHaveBeenLastCalledWith(5);
    await user.click(screen.getByRole("button", { name: "Moins" }));
    expect(screen.getByText("4")).toBeInTheDocument();
    expect(onChange).toHaveBeenLastCalledWith(4);
  });

  it("désactive Moins au min et Plus au max", async () => {
    const user = userEvent.setup();
    render(<PortionCalculator defaultValue={1} min={1} max={2} />);
    expect(screen.getByRole("button", { name: "Moins" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Plus" }));
    expect(screen.getByRole("button", { name: "Plus" })).toBeDisabled();
  });

  it("respecte le mode contrôlé (value)", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<PortionCalculator value={8} onChange={onChange} />);
    await user.click(screen.getByRole("button", { name: "Plus" }));
    // valeur contrôlée : l'affichage ne bouge pas, le parent est notifié
    expect(screen.getByText("8")).toBeInTheDocument();
    expect(onChange).toHaveBeenCalledWith(9);
  });
});
