import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FilterChips } from "./FilterChips";

describe("FilterChips", () => {
  it("notifie l'id au clic sur une chip", async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    render(
      <FilterChips
        label="Régime"
        options={[
          { id: "veg", label: "Végétarien", ink: "green" },
          "Facile",
        ]}
        selected={["veg"]}
        onToggle={onToggle}
      />
    );
    await user.click(screen.getByRole("button", { name: "Facile" }));
    expect(onToggle).toHaveBeenCalledWith("Facile");
    await user.click(screen.getByRole("button", { name: "Végétarien" }));
    expect(onToggle).toHaveBeenCalledWith("veg");
  });
});
