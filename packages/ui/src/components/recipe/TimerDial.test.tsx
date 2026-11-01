import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TimerDial } from "./TimerDial";

const field = () => screen.getByRole("textbox", { name: /Temps restant/ });

describe("TimerDial", () => {
  it("opens on the time left, for the step it names", () => {
    render(<TimerDial value={8700} step="Le bouillon" onApply={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.getByRole("heading", { name: "Ajuster le minuteur" })).toBeInTheDocument();
    expect(screen.getByText("Le bouillon")).toBeInTheDocument();
    expect(field()).toHaveValue("2:25:00");
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuetext", "2:25:00");
  });

  it("winds by the minute and the quarter, never below zero", async () => {
    const user = userEvent.setup();
    const onApply = vi.fn();
    render(<TimerDial value={600} onApply={onApply} onCancel={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: "Ajouter 15 min" }));
    await user.click(screen.getByRole("button", { name: "Retirer 1 min" }));
    expect(field()).toHaveValue("24:00");
    await user.click(screen.getByRole("button", { name: "Valider" }));
    expect(onApply).toHaveBeenCalledWith(1440);
  });

  it("disables the minus buttons at zero", async () => {
    const user = userEvent.setup();
    render(<TimerDial value={30} onApply={vi.fn()} onCancel={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: "Retirer 15 min" }));
    expect(field()).toHaveValue("0:00");
    expect(screen.getByRole("button", { name: "Retirer 1 min" })).toBeDisabled();
  });

  it("takes a time typed by hand", async () => {
    const user = userEvent.setup();
    const onApply = vi.fn();
    render(<TimerDial value={60} onApply={onApply} onCancel={vi.fn()} />);
    await user.clear(field());
    await user.type(field(), "1h30");
    await user.click(screen.getByRole("button", { name: "Valider" }));
    expect(onApply).toHaveBeenCalledWith(5400);
  });

  it("moves a minute per arrow key on the dial", () => {
    render(<TimerDial value={120} onApply={vi.fn()} onCancel={vi.fn()} />);
    fireEvent.keyDown(screen.getByRole("slider"), { key: "ArrowUp" });
    fireEvent.keyDown(screen.getByRole("slider"), { key: "PageUp" });
    expect(field()).toHaveValue("18:00");
  });

  it("closes without applying from « Annuler » or the cross", async () => {
    const user = userEvent.setup();
    const onApply = vi.fn();
    const onCancel = vi.fn();
    render(<TimerDial value={60} onApply={onApply} onCancel={onCancel} />);
    await user.click(screen.getByRole("button", { name: "Annuler" }));
    await user.click(screen.getByRole("button", { name: "Fermer sans changer" }));
    expect(onCancel).toHaveBeenCalledTimes(2);
    expect(onApply).not.toHaveBeenCalled();
  });
});
