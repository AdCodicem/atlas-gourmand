import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FilterChips } from "./FilterChips";

describe("FilterChips", () => {
  it("reports the id when a chip is clicked", async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    render(
      <FilterChips
        label="Régime"
        options={[
          { id: "veg", label: "Végétarien", ink: "green" },
          { id: "easy", label: "Facile" },
        ]}
        selected={["veg"]}
        onToggle={onToggle}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Facile" }));
    expect(onToggle).toHaveBeenCalledWith("easy");
    await user.click(screen.getByRole("button", { name: "Végétarien" }));
    expect(onToggle).toHaveBeenCalledWith("veg");
  });
});
