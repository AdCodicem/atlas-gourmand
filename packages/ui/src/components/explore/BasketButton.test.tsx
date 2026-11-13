import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { BasketButton } from "./BasketButton";

const icon = <svg data-testid="icon" />;

describe("BasketButton", () => {
  it("stands bare when the basket is empty", () => {
    const { container } = render(<BasketButton count={0} icon={icon} />);
    expect(screen.getByRole("button", { name: "Liste de courses, vide" })).toBeInTheDocument();
    expect(container.querySelector("[aria-hidden='true']")).toBeNull();
  });

  it("counts the lines, and puts the count in its name", () => {
    render(<BasketButton count={3} icon={icon} />);
    const button = screen.getByRole("button", { name: "Liste de courses, 3 lignes" });
    expect(button).toHaveTextContent("3");
  });

  it("reads « 9+ » past nine, while its name keeps the exact count", () => {
    render(<BasketButton count={12} icon={icon} />);
    const button = screen.getByRole("button", { name: "Liste de courses, 12 lignes" });
    expect(button).toHaveTextContent("9+");
  });

  it("pulses when the count grows, not on the first render nor when it shrinks", () => {
    const { rerender, container } = render(<BasketButton count={2} icon={icon} />);
    const badge = () => container.querySelector("span[aria-hidden='true']")!;
    expect(badge().className).not.toMatch(/pulse/);
    rerender(<BasketButton count={4} icon={icon} />);
    expect(badge().className).toMatch(/pulse/);
    const pulsing = badge();
    rerender(<BasketButton count={3} icon={icon} />);
    // Same element, same pulse: nothing restarts on a removal.
    expect(badge()).toBe(pulsing);
  });

  it("passes the dialog wiring through", () => {
    render(<BasketButton count={1} icon={icon} aria-expanded aria-controls="basket" />);
    const button = screen.getByRole("button");
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(button).toHaveAttribute("aria-controls", "basket");
  });
});
