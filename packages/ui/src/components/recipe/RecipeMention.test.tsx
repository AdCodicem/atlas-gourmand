import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RecipeMention } from "./RecipeMention";

describe("RecipeMention", () => {
  it("names the dish in its language, its country and the role played", () => {
    render(
      <RecipeMention
        title="Phở bò"
        lang="vi"
        country="Việt Nam"
        note="Sur le plateau d'herbes, avec le basilic thaï."
        href="#pho-bo"
      />,
    );
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "#pho-bo");
    expect(link).toHaveTextContent("Việt NamPhở bòSur le plateau d'herbes");
    expect(screen.getByText("Phở bò")).toHaveAttribute("lang", "vi");
  });

  it("is a button without a link, with the sketch placeholder without a picture", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<RecipeMention title="Recaíto" country="Porto Rico" onClick={onClick} />);
    expect(screen.getByText("[croquis : Recaíto]")).toBeInTheDocument();
    await user.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalled();
  });
});
