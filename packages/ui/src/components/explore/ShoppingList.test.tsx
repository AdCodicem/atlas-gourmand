import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ShoppingList } from "./ShoppingList";

const ITEMS = [
  { id: "1", label: "400 g de nouilles bánh phở" },
  { id: "2", label: "3 c. à s. de nuoc-mâm" },
];

describe("ShoppingList", () => {
  it("suit la progression des articles cochés", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ShoppingList items={ITEMS} onChange={onChange} />);
    expect(screen.getByText("0 / 2 dans le panier")).toBeInTheDocument();
    await user.click(screen.getByLabelText("400 g de nouilles bánh phở"));
    expect(screen.getByText("1 / 2 dans le panier")).toBeInTheDocument();
    expect(onChange).toHaveBeenLastCalledWith(["1"]);
    await user.click(screen.getByLabelText("400 g de nouilles bánh phở"));
    expect(screen.getByText("0 / 2 dans le panier")).toBeInTheDocument();
    expect(onChange).toHaveBeenLastCalledWith([]);
  });
});
