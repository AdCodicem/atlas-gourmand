import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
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
});
