import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nextProvider } from "react-i18next";
import { SearchSuggestions, summarizeSuggestions, type SuggestionGroup } from "./SearchSuggestions";
import { createUiI18n } from "../../i18n/i18n";
import { isPseudo, PSEUDO } from "../../i18n/pseudo";

const groups = (onPick = () => {}): SuggestionGroup[] => [
  {
    id: "ingredients",
    title: "Ingrédients",
    items: [
      {
        id: "pork",
        label: "porc",
        withPrefix: true,
        count: 3,
        onPick,
        alt: { label: "sans", ariaLabel: "sans porc", onPick: () => {} },
      },
    ],
  },
  {
    id: "recipes",
    title: "Recettes",
    items: [{ id: "pho-bo", label: "Phở bò", lang: "vi", title: true, onPick: () => {} }],
  },
];

describe("SearchSuggestions", () => {
  it("offers each filter, then the words as they are, then the full search", async () => {
    const user = userEvent.setup();
    const onPick = vi.fn();
    const onFree = vi.fn();
    render(
      <SearchSuggestions
        groups={groups(onPick)}
        query=" porc "
        onFree={onFree}
        filters={{ onOpen: () => {} }}
      />,
    );
    expect(screen.getByRole("region", { name: "Suggestions" })).toBeInTheDocument();
    // the green « avec » keeps its space inside its own span, as it always has
    const pick = screen.getByRole("button", { name: /^avec\s*porc\s*3$/ });
    expect(pick.firstElementChild?.textContent).toBe("avec ");
    await user.click(pick);
    expect(onPick).toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Chercher « porc » dans tout le texte" }));
    expect(onFree).toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Recherche avancée" })).toBeInTheDocument();
  });

  it("speaks English on an English page", () => {
    render(
      <I18nextProvider i18n={createUiI18n("en")}>
        <SearchSuggestions
          groups={groups()}
          query="pork"
          onFree={() => {}}
          filters={{ onOpen: () => {} }}
        />
      </I18nextProvider>,
    );
    expect(screen.getByRole("button", { name: /^with\s*porc\s*3$/ })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Search all the text for “pork”" }),
    ).toHaveTextContent("Search all the text for “pork”Enter");
    expect(screen.getByRole("button", { name: "Advanced search" })).toBeInTheDocument();
  });
});

describe("summarizeSuggestions", () => {
  it("counts the filters offered for the live region, French by default", () => {
    expect(summarizeSuggestions(groups())).toBe(
      "2 suggestions sous le champ, flèche bas pour les parcourir.",
    );
    expect(summarizeSuggestions(groups().slice(0, 1))).toBe(
      "1 suggestion sous le champ, flèche bas pour les parcourir.",
    );
    expect(summarizeSuggestions([])).toBe("Aucune suggestion de filtre.");
  });

  it("speaks the reader's locale", () => {
    expect(summarizeSuggestions(groups(), "en")).toBe(
      "2 suggestions below the field, down arrow to browse them.",
    );
    expect(summarizeSuggestions([], "en")).toBe("No filter suggestions.");
    expect(isPseudo(summarizeSuggestions(groups(), PSEUDO))).toBe(true);
  });
});
