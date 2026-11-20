import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { ExplorerBadge } from "./ExplorerBadge";
import { createUiI18n } from "../../i18n/i18n";

describe("ExplorerBadge", () => {
  it("counts the recipes tasted, agreed to the count", () => {
    const { rerender } = render(<ExplorerBadge countryCode="VN" country="Việt Nam" count={4} />);
    expect(screen.getByText("4 recettes goûtées")).toBeInTheDocument();
    rerender(<ExplorerBadge countryCode="VN" country="Việt Nam" count={1} />);
    expect(screen.getByText("1 recette goûtée")).toBeInTheDocument();
  });

  it("leaves a slot still to explore", () => {
    render(<ExplorerBadge countryCode="PE" country="Pérou" explored={false} />);
    expect(screen.getByText("à explorer…")).toBeInTheDocument();
  });

  it("speaks English on an English page", () => {
    render(
      <I18nextProvider i18n={createUiI18n("en")}>
        <ExplorerBadge countryCode="VN" country="Việt Nam" count={4} seed="VN" />
        <ExplorerBadge countryCode="MA" country="Morocco" count={1} seed="MA" />
        <ExplorerBadge countryCode="PE" country="Peru" explored={false} />
      </I18nextProvider>,
    );
    expect(screen.getByText("4 recipes tasted")).toBeInTheDocument();
    expect(screen.getByText("1 recipe tasted")).toBeInTheDocument();
    expect(screen.getByText("to explore…")).toBeInTheDocument();
  });
});
