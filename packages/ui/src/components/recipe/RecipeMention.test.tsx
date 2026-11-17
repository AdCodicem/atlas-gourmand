import { I18nextProvider } from "react-i18next";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createUiI18n } from "../../i18n/i18n";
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

  it("writes the placeholder in the reader's language", () => {
    render(
      <I18nextProvider i18n={createUiI18n("en")}>
        <RecipeMention title="Recaíto" country="Puerto Rico" note="The base of the stew." />
      </I18nextProvider>,
    );
    expect(screen.getByText("[sketch: Recaíto]")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("button")).toHaveTextContent("Puerto RicoRecaítoThe base of the stew.");
  });
});
