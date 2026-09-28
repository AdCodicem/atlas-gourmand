import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PortionCalculator } from "./PortionCalculator";

describe("PortionCalculator", () => {
  it("starts at 4 by default and increments/decrements", async () => {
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

  it("disables « Moins » at min and « Plus » at max", async () => {
    const user = userEvent.setup();
    render(<PortionCalculator defaultValue={1} min={1} max={2} />);
    expect(screen.getByRole("button", { name: "Moins" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Plus" }));
    expect(screen.getByRole("button", { name: "Plus" })).toBeDisabled();
  });

  it("honors controlled mode (value)", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<PortionCalculator value={8} onChange={onChange} />);
    await user.click(screen.getByRole("button", { name: "Plus" }));
    // controlled value: the display doesn't move, the parent is notified
    expect(screen.getByText("8")).toBeInTheDocument();
    expect(onChange).toHaveBeenCalledWith(9);
  });
});
