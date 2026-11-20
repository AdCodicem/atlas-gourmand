import { I18nextProvider } from "react-i18next";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createUiI18n } from "../../i18n/i18n";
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

  it("writes « pers. » whatever the count, in French", () => {
    render(<PortionCalculator defaultValue={1} />);
    expect(screen.getByText("Explorateurs à table")).toBeInTheDocument();
    expect(screen.getByText("pers.")).toBeInTheDocument();
  });
});

describe("PortionCalculator in English", () => {
  it("names its buttons and agrees its unit with the count", async () => {
    const user = userEvent.setup();
    render(
      <I18nextProvider i18n={createUiI18n("en")}>
        <PortionCalculator defaultValue={1} />
      </I18nextProvider>,
    );
    expect(screen.getByText("Explorers at the table")).toBeInTheDocument();
    expect(screen.getByText("serving")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Fewer" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "More" }));
    expect(screen.getByText("servings")).toBeInTheDocument();
  });
});
