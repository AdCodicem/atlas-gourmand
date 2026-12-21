import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nextProvider } from "react-i18next";
import { BasketDrawer } from "./BasketDrawer";
import {
  basketEntry,
  demoBasket,
  type BasketEntry,
  type BasketLine,
  type BasketOptions,
} from "./basket";
import type { Ingredient, Pantry } from "../recipe/scaling";
import { DEMO_PANTRY } from "../recipe/scaling";
import { createUiI18n } from "../../i18n/i18n";

/** Pours and dresses at once: the lines the components draw. */
const addToBasket = (
  start: readonly BasketEntry[],
  items: Ingredient[],
  options: BasketOptions & { pantry: Pantry },
): BasketLine[] => demoBasket(items, options, start.map(basketEntry));

const BASKET = addToBasket(
  [],
  [
    { ref: "banh-pho-noodles", qty: 400, unit: "g" },
    { ref: "fish-sauce", qty: 3, unit: "tbsp" },
  ],
  { pantry: DEMO_PANTRY },
);

describe("BasketDrawer", () => {
  it("shows the list only while it is open", () => {
    const { rerender, container } = render(
      <BasketDrawer open={false} onClose={() => {}} items={BASKET} />,
    );
    const dialog = container.querySelector("dialog")!;
    expect(dialog).not.toHaveAttribute("open");
    expect(screen.queryByText("Liste de courses")).toBeNull();
    rerender(<BasketDrawer open onClose={() => {}} items={BASKET} />);
    expect(dialog).toHaveAttribute("open");
    expect(dialog).toHaveAccessibleName("Liste de courses");
    expect(screen.getByText("0 / 2 dans le panier")).toBeInTheDocument();
  });

  it("leads to the shopping page from under its title, only when asked to", async () => {
    const user = userEvent.setup();
    const onShop = vi.fn();
    const { rerender } = render(<BasketDrawer open onClose={() => {}} items={BASKET} />);
    expect(screen.queryByRole("button", { name: /Faire les courses/, hidden: true })).toBeNull();
    rerender(<BasketDrawer open onClose={() => {}} onShop={onShop} items={BASKET} />);
    await user.click(screen.getByRole("button", { name: /Faire les courses/, hidden: true }));
    expect(onShop).toHaveBeenCalledTimes(1);
  });

  it("leads there by a link when given the page's address, putting itself away first", async () => {
    const user = userEvent.setup();
    const onShop = vi.fn();
    render(
      <BasketDrawer
        open
        onClose={() => {}}
        shopHref="/fr/courses"
        onShop={onShop}
        items={BASKET}
      />,
    );
    const link = screen.getByRole("link", { name: /Faire les courses/, hidden: true });
    expect(link).toHaveAttribute("href", "/fr/courses");
    link.addEventListener("click", (e) => e.preventDefault());
    await user.click(link);
    expect(onShop).toHaveBeenCalledTimes(1);
  });

  it("draws what the app says in place of the list while it can't show it", () => {
    render(
      <BasketDrawer open onClose={() => {}} items={BASKET} status={<p>Ta liste arrive…</p>} />,
    );
    expect(screen.getByText("Ta liste arrive…")).toBeInTheDocument();
    expect(screen.queryByText("0 / 2 dans le panier")).toBeNull();
  });

  it("closes from its cross, from Escape and from a press outside the paper", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const { container } = render(<BasketDrawer open onClose={onClose} items={BASKET} />);
    await user.click(screen.getByRole("button", { name: "Fermer la liste", hidden: true }));
    expect(onClose).toHaveBeenCalledTimes(1);

    const dialog = container.querySelector("dialog")!;
    const cancel = new Event("cancel", { cancelable: true });
    fireEvent(dialog, cancel);
    expect(onClose).toHaveBeenCalledTimes(2);
    expect(cancel.defaultPrevented).toBe(true);

    // On the backdrop the target is the dialog itself; inside, it is the paper.
    fireEvent.click(dialog);
    expect(onClose).toHaveBeenCalledTimes(3);
    fireEvent.click(screen.getByText("0 / 2 dans le panier"));
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it("keeps the checks its parent holds across a closing", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { rerender } = render(
      <BasketDrawer open onClose={() => {}} items={BASKET} checked={[]} onChange={onChange} />,
    );
    await user.click(screen.getByLabelText("400 g nouilles de riz bánh phở"));
    expect(onChange).toHaveBeenLastCalledWith(["banh-pho-noodles"]);
    rerender(
      <BasketDrawer
        open={false}
        onClose={() => {}}
        items={BASKET}
        checked={["banh-pho-noodles"]}
        onChange={onChange}
      />,
    );
    rerender(
      <BasketDrawer
        open
        onClose={() => {}}
        items={BASKET}
        checked={["banh-pho-noodles"]}
        onChange={onChange}
      />,
    );
    expect(screen.getByText("1 / 2 dans le panier")).toBeInTheDocument();
  });

  it("holds the page still while it is open", () => {
    const { rerender } = render(<BasketDrawer open onClose={() => {}} items={BASKET} />);
    expect(document.documentElement.style.overflow).toBe("hidden");
    rerender(<BasketDrawer open={false} onClose={() => {}} items={BASKET} />);
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("speaks the page's language", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const { container } = render(
      <I18nextProvider i18n={createUiI18n("en")}>
        <BasketDrawer open onClose={onClose} onShop={() => {}} items={BASKET} />
      </I18nextProvider>,
    );
    expect(container.querySelector("dialog")).toHaveAccessibleName("Shopping list");
    expect(
      screen.getByRole("button", {
        name: /^Go shopping\s*aisle by aisle, in your store’s order$/,
        hidden: true,
      }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Close the list", hidden: true }));
    expect(onClose).toHaveBeenCalled();
  });
});
