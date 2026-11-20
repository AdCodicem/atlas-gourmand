import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { createUiI18n } from "../../i18n/i18n";
import { Breadcrumb } from "./Breadcrumb";

describe("Breadcrumb", () => {
  it("links every step but the page itself", () => {
    render(
      <Breadcrumb
        items={[
          { label: "Asie du Sud-Est", href: "/fr/zones/asie-du-sud-est" },
          { label: "Việt Nam", href: "/fr/pays/viet-nam" },
          { label: "Phở bò", lang: "vi" },
        ]}
      />,
    );
    const nav = screen.getByRole("navigation", { name: "Fil d'Ariane" });
    expect(nav.querySelectorAll("li")).toHaveLength(3);
    expect(screen.getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual([
      "/fr/zones/asie-du-sud-est",
      "/fr/pays/viet-nam",
    ]);
    const here = screen.getByText("Phở bò");
    expect(here).toHaveAttribute("aria-current", "page");
    expect(here).toHaveAttribute("lang", "vi");
  });

  it("names its navigation in English on an English page", () => {
    render(
      <I18nextProvider i18n={createUiI18n("en")}>
        <Breadcrumb
          items={[
            { label: "Southeast Asia", href: "/en/zones/southeast-asia" },
            { label: "Phở bò", lang: "vi" },
          ]}
        />
      </I18nextProvider>,
    );
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeInTheDocument();
  });
});
