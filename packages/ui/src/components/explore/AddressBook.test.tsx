import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { AddressBook, type PartnerOffer } from "./AddressBook";
import { createUiI18n } from "../../i18n/i18n";

const OFFERS: PartnerOffer[] = [
  {
    id: "fresh",
    partner: "L'Épicerie du Mékong",
    product: "Botte fraîche, environ 50 g",
    details: "Livraison en Île-de-France sous 24 h",
    kind: { label: "Frais", ink: "green" },
    price: 2.4,
    href: "https://example.com/ngo-gai",
  },
  {
    id: "seeds",
    partner: "Graineterie des Tropiques",
    product: "Sachet d'environ 200 graines",
    note: "lève lentement, à l'ombre",
    price: 3.2,
    href: "https://example.com/graines",
    sponsored: false,
  },
];

describe("AddressBook", () => {
  it("writes the price in French and links out in a new tab", () => {
    render(<AddressBook offers={OFFERS} />);
    expect(screen.getByText(/^2,40\s€$/)).toBeInTheDocument();
    const link = screen.getByRole("link", { name: /Botte fraîche, environ 50 g/ });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveTextContent("Voir l'offre");
  });

  it("labels and marks paid links — and only those", () => {
    render(<AddressBook offers={OFFERS} />);
    expect(screen.getAllByText("partenaire")).toHaveLength(1);
    expect(screen.getByRole("link", { name: /Botte fraîche/ })).toHaveAttribute(
      "rel",
      "sponsored noopener noreferrer",
    );
    expect(screen.getByRole("link", { name: /200 graines/ })).toHaveAttribute(
      "rel",
      "noopener noreferrer",
    );
  });

  it("says what « partenaire » means as soon as one link is paid", () => {
    const { rerender } = render(<AddressBook offers={OFFERS} />);
    expect(screen.getByText(/Atlas Gourmand touche une commission/)).toBeInTheDocument();
    rerender(<AddressBook offers={[OFFERS[1]]} />);
    expect(screen.queryByText(/touche une commission/)).not.toBeInTheDocument();
  });

  it("speaks English on an English page, the price written there in euros", () => {
    render(
      <I18nextProvider i18n={createUiI18n("en")}>
        <AddressBook offers={OFFERS} />
      </I18nextProvider>,
    );
    expect(screen.getByRole("heading", { name: "Address book" })).toBeInTheDocument();
    expect(screen.getByText("€2.40")).toBeInTheDocument();
    expect(screen.getAllByText("partner")).toHaveLength(1);
    const link = screen.getByRole("link", {
      name: "See the offer: Botte fraîche, environ 50 g, L'Épicerie du Mékong (new tab)",
    });
    expect(link).toHaveTextContent("See the offer");
    expect(screen.getByText(/Atlas Gourmand earns a commission/)).toBeInTheDocument();
  });
});
