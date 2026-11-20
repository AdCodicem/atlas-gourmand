import type { ReactElement } from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { createUiI18n } from "../../i18n/i18n";
import { CatalogCard } from "./CatalogCard";

const ROWS = [
  { label: "Famille", value: "Apiaceae" },
  { label: "Det.", value: "Eryngium foetidum L.", latin: true },
  { label: "Nom local", value: "ngò gai", lang: "vi" },
];

describe("CatalogCard", () => {
  it("reads as field / value pairs under its title and reference", () => {
    render(<CatalogCard reference="n° 027" rows={ROWS} />);
    expect(screen.getByRole("region", { name: "Fiche technique, n° 027" })).toBeInTheDocument();
    expect(screen.getByText("Famille").tagName).toBe("DT");
    expect(screen.getByText("Apiaceae").tagName).toBe("DD");
  });

  it("marks the language of a value that isn't French", () => {
    render(<CatalogCard rows={ROWS} />);
    expect(screen.getByText("ngò gai")).toHaveAttribute("lang", "vi");
  });

  it("is printed flat as a label, pasted with a stable tilt as a bristol card", () => {
    const { container, rerender } = render(<CatalogCard rows={ROWS} />);
    expect((container.firstChild as HTMLElement).style.transform).toBe("");
    rerender(<CatalogCard variant="bristol" reference="Objet n° 012" rows={ROWS} />);
    const tilt = (container.firstChild as HTMLElement).style.transform;
    expect(tilt).toMatch(/^rotate\(calc\(-?\d/);
    expect(screen.getByText("Inventaire du voyageur")).toBeInTheDocument();
    rerender(<CatalogCard variant="bristol" reference="Objet n° 012" rows={ROWS} />);
    expect((container.firstChild as HTMLElement).style.transform).toBe(tilt);
  });

  it("prints its default titles in English on an English page", () => {
    const { rerender } = render(
      <I18nextProvider i18n={createUiI18n("en")}>
        <CatalogCard reference="No. 027" rows={ROWS} />
      </I18nextProvider>,
    );
    expect(screen.getByRole("region", { name: "Technical sheet, No. 027" })).toBeInTheDocument();
    rerender(
      <I18nextProvider i18n={createUiI18n("en")}>
        <CatalogCard variant="bristol" rows={ROWS} />
      </I18nextProvider>,
    );
    expect(screen.getByRole("region", { name: "Traveler’s inventory" })).toBeInTheDocument();
  });

  it("leans by its seed alone, whatever language its words are in", () => {
    const tilt = (el: ReactElement) =>
      (render(el).container.firstChild as HTMLElement).style.transform;
    const french = tilt(
      <CatalogCard
        variant="bristol"
        title="Mortier"
        reference="Objet n° 012"
        rows={ROWS}
        seed="krok"
      />,
    );
    const english = tilt(
      <I18nextProvider i18n={createUiI18n("en")}>
        <CatalogCard
          variant="bristol"
          title="Mortar"
          reference="Item No. 012"
          rows={ROWS}
          seed="krok"
        />
      </I18nextProvider>,
    );
    expect(french).toMatch(/^rotate\(calc\(-?\d/);
    expect(english).toBe(french);
    expect(
      tilt(<CatalogCard variant="bristol" title="Mortar" reference="Item No. 012" rows={ROWS} />),
    ).not.toBe(
      tilt(<CatalogCard variant="bristol" title="Mortier" reference="Objet n° 012" rows={ROWS} />),
    );
    // Without a seed, a default title doesn't move it from one language to the other.
    const fallback = tilt(<CatalogCard variant="bristol" reference="012" rows={ROWS} />);
    expect(
      tilt(
        <I18nextProvider i18n={createUiI18n("en")}>
          <CatalogCard variant="bristol" reference="012" rows={ROWS} />
        </I18nextProvider>,
      ),
    ).toBe(fallback);
  });
});
