import { useState, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nextProvider } from "react-i18next";
import { createUiI18n } from "../../i18n/i18n";
import { FacetOptions } from "./FacetOptions";
import { FacetTree, type FacetTreeItem } from "./FacetTree";
import { FacetPanel } from "./FacetPanel";
import { ActiveFilters } from "./ActiveFilters";
import { SortMenu } from "./SortMenu";
import { TermFacet, type TermChoice } from "./TermFacet";

const say = (n: number) => `${n} recette${n > 1 ? "s" : ""}`;

describe("FacetOptions", () => {
  const options = [
    { value: "1", label: "Petit budget", count: 18 },
    { value: "2", label: "Raisonnable", count: 0 },
    { value: "3", label: "Grandes occasions", count: 4 },
  ];

  it("ticks a value and reads its count out whole", async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    render(
      <FacetOptions
        label="Coût"
        options={options}
        selected={["3"]}
        onToggle={onToggle}
        sayCount={say}
      />,
    );
    const cheap = screen.getByRole("checkbox", { name: /^Petit budget\W+18 recettes$/ });
    await user.click(cheap);
    expect(onToggle).toHaveBeenCalledWith("1");
    expect(screen.getByRole("checkbox", { name: /Grandes occasions/ })).toBeChecked();
  });

  it("folds a value leading nowhere: hidden and out of reach, still ticked", () => {
    render(<FacetOptions label="Coût" options={options} selected={["2"]} onToggle={() => {}} />);
    const box = screen.getByRole("checkbox", { name: /Raisonnable/, hidden: true });
    expect(box).toBeDisabled();
    expect(box).toBeChecked();
    expect(box.closest("[data-gone]")).toHaveAttribute("aria-hidden", "true");
  });

  it("says so when every value has folded", () => {
    render(
      <FacetOptions
        label="Coût"
        options={options.map((o) => ({ ...o, count: 0 }))}
        selected={[]}
        onToggle={() => {}}
      />,
    );
    expect(screen.getByText("Rien d'autre ici avec tes autres choix.")).toBeInTheDocument();
  });

  it("draws pills as toggle buttons, by group, with a hint", async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    render(
      <FacetOptions
        label="Temps"
        kind="pills"
        groups={[
          {
            id: "total",
            title: "Au total",
            options: [{ value: "20", label: "< 20 min", count: 5 }],
          },
          {
            id: "active",
            title: "Aux fourneaux",
            hint: "Le temps où tu t'actives.",
            options: [{ value: "45", label: "< 45 min", count: 9 }],
          },
        ]}
        selected={["20"]}
        onToggle={onToggle}
      />,
    );
    expect(screen.getByRole("group", { name: "Temps : Au total" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /< 20 min/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await user.click(screen.getByRole("button", { name: /< 45 min/ }));
    expect(onToggle).toHaveBeenCalledWith("45");
    expect(
      screen.getByRole("button", { name: "À propos de : Aux fourneaux" }),
    ).toHaveAccessibleDescription("Le temps où tu t'actives.");
  });
});

describe("FacetTree", () => {
  const items: FacetTreeItem[] = [
    {
      value: "c:asia",
      label: "Asie",
      count: 5,
      children: [
        {
          value: "k:TH",
          label: "Thaïlande",
          count: 2,
          children: [
            { value: "r:TH|Isan", label: "Isan", count: 1 },
            { value: "r:TH|Bangkok", label: "Bangkok", count: 1 },
          ],
        },
        {
          value: "k:JP",
          label: "Japon",
          count: 0,
          children: [{ value: "r:JP|Kyoto", label: "Kyoto", count: 0 }],
        },
      ],
    },
  ];
  function Tree({ initial = [] }: { initial?: string[] }) {
    const [sel, setSel] = useState<string[]>(initial);
    return (
      <FacetTree
        label="Pays et région"
        items={items}
        selected={sel}
        onChange={setSel}
        defaultExpanded={["c:asia", "k:TH"]}
      />
    );
  }

  it("ticks a whole country once its regions are all ticked", async () => {
    const user = userEvent.setup();
    render(<Tree />);
    await user.click(screen.getByRole("checkbox", { name: /Isan/ }));
    // a native box says « partly ticked » through its indeterminate property
    expect(screen.getByRole("checkbox", { name: /Thaïlande/ })).toBePartiallyChecked();
    await user.click(screen.getByRole("checkbox", { name: /Bangkok/ }));
    expect(screen.getByRole("checkbox", { name: /Thaïlande/ })).toBeChecked();
  });

  it("unticking a region of a ticked continent keeps the rest", async () => {
    const user = userEvent.setup();
    render(<Tree initial={["c:asia"]} />);
    expect(screen.getByRole("checkbox", { name: /Isan/ })).toBeChecked();
    await user.click(screen.getByRole("checkbox", { name: /Isan/ }));
    expect(screen.getByRole("checkbox", { name: /Bangkok/ })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: /Asie/ })).toBePartiallyChecked();
  });

  it("offers a chevron only where a child leads somewhere", async () => {
    const user = userEvent.setup();
    render(<Tree />);
    expect(screen.queryByRole("button", { name: /Japon/ })).toBeNull();
    const fold = screen.getByRole("button", { name: "Replier Thaïlande" });
    expect(fold).toHaveAttribute("aria-expanded", "true");
    await user.click(fold);
    expect(screen.queryByRole("checkbox", { name: /Isan/ })).toBeNull();
    expect(screen.getByRole("button", { name: "Déplier Thaïlande" })).toBeInTheDocument();
  });
});

describe("FacetPanel", () => {
  it("folds and unfolds, badges a folded choice, clears its facet", async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    render(
      <FacetPanel title="Coût" selected={2} onClear={onClear}>
        <p>dedans</p>
      </FacetPanel>,
    );
    const toggle = screen.getByRole("button", { name: /^Coût/ });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveTextContent("2");
    expect(screen.queryByText("dedans")).toBeNull();
    await user.click(toggle);
    expect(screen.getByText("dedans")).toBeInTheDocument();
    expect(toggle).not.toHaveTextContent("2");
    await user.click(screen.getByRole("button", { name: "Effacer « Coût »" }));
    expect(onClear).toHaveBeenCalled();
  });

  it("has no « Effacer » while nothing is ticked", () => {
    render(<FacetPanel title="Coût" onClear={() => {}} defaultOpen />);
    expect(screen.queryByRole("button", { name: /Effacer/ })).toBeNull();
  });
});

describe("ActiveFilters", () => {
  it("joins a facet's values by its logic and removes one", async () => {
    const user = userEvent.setup();
    const remove = vi.fn();
    const clear = vi.fn();
    render(
      <ActiveFilters
        groups={[
          {
            id: "type",
            label: "Au menu",
            filters: [
              { id: "soup", label: "Soupe", onRemove: remove },
              { id: "main", label: "Plat", onRemove: () => {} },
            ],
          },
          {
            id: "diet",
            label: "Régime",
            join: "and",
            filters: [
              { id: "veg", label: "Végétarien", onRemove: () => {} },
              { id: "gf", label: "Sans gluten", onRemove: () => {} },
            ],
          },
          { id: "empty", label: "Rien", filters: [] },
        ]}
        onClearAll={clear}
        end={<span>12 recettes trouvées</span>}
      />,
    );
    expect(
      within(screen.getByRole("group", { name: "Au menu" })).getByText("OU"),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole("group", { name: "Régime" })).getByText("ET"),
    ).toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Rien" })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Retirer le filtre « Soupe »" }));
    expect(remove).toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Tout effacer" }));
    expect(clear).toHaveBeenCalled();
    expect(screen.getByText("12 recettes trouvées")).toBeInTheDocument();
  });

  it("renders nothing without a filter", () => {
    const { container } = render(<ActiveFilters groups={[]} onClearAll={() => {}} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("SortMenu", () => {
  const options = [
    { value: "relevance", label: "Pertinence" },
    { value: "quick", label: "Rapidité" },
    { value: "easy", label: "Facilité" },
  ];

  it("opens on the current order, moves with the arrows, picks", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<SortMenu options={options} value="quick" onChange={onChange} />);
    const button = screen.getByRole("button", { name: "Trier Rapidité" });
    await user.click(button);
    expect(screen.getByRole("menuitemradio", { name: "Rapidité" })).toHaveFocus();
    expect(screen.getByRole("menuitemradio", { name: "Rapidité" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenCalledWith("easy");
    expect(screen.queryByRole("menu")).toBeNull();
    expect(button).toHaveFocus();
  });

  it("puts the menu away on Escape, focus back on the button", async () => {
    const user = userEvent.setup();
    render(<SortMenu options={options} value="relevance" onChange={() => {}} />);
    await user.click(screen.getByRole("button", { name: /Trier/ }));
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).toBeNull();
    expect(screen.getByRole("button", { name: /Trier/ })).toHaveFocus();
  });
});

describe("TermFacet", () => {
  const options = [
    { value: "lime", label: "citron vert" },
    { value: "lemon", label: "citron" },
    { value: "pork", label: "porc" },
    { value: "beef", label: "bœuf" },
  ];
  function Picker({ onChange }: { onChange?: (c: TermChoice[]) => void }) {
    const [chosen, setChosen] = useState<TermChoice[]>([]);
    return (
      <TermFacet
        label="Ingrédients"
        options={options}
        chosen={chosen}
        onChange={(c) => {
          setChosen(c);
          onChange?.(c);
        }}
        countOf={(v, m) => (m === "with" ? v.length : 10 - v.length)}
        suggestions={[{ value: "beef", label: "bœuf", count: 3 }]}
      />
    );
  }

  it("finds a term case and accents aside, adds it with the switch's mode", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Picker onChange={onChange} />);
    await user.click(screen.getByRole("button", { name: "Sans" }));
    await user.type(
      screen.getByRole("textbox", { name: "Un ingrédient à éviter…" }),
      "PORC{Enter}",
    );
    expect(onChange).toHaveBeenLastCalledWith([{ value: "pork", mode: "without" }]);
    expect(screen.getByText("sans porc")).toBeInTheDocument();
  });

  it("adds a suggestion in one click, then leaves it out of the suggestions", async () => {
    const user = userEvent.setup();
    render(<Picker />);
    await user.click(screen.getByRole("button", { name: /bœuf/ }));
    expect(screen.getByText("avec bœuf")).toBeInTheDocument();
    expect(screen.queryByText("Dans ces recettes")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Retirer « avec bœuf »" }));
    expect(screen.getByText("Dans ces recettes")).toBeInTheDocument();
  });

  it("proposes matches with what they would show", async () => {
    const user = userEvent.setup();
    render(<Picker />);
    await user.type(screen.getByRole("textbox"), "citr");
    expect(screen.getByRole("button", { name: /citron vert/ })).toHaveTextContent("4");
    expect(screen.getByRole("button", { name: /^avec citron\W+5/ })).toHaveTextContent("5");
  });
});

describe("the search's parts in English", () => {
  const english = (ui: ReactNode) =>
    render(<I18nextProvider i18n={createUiI18n("en")}>{ui}</I18nextProvider>);

  it("FacetOptions reads counts, groups and hints in English", () => {
    english(
      <FacetOptions
        label="Time"
        groups={[
          {
            id: "active",
            title: "Hands-on",
            hint: "The time you’re busy.",
            options: [{ value: "45", label: "Under 45 min", count: 1 }],
          },
        ]}
        selected={[]}
        onToggle={() => {}}
      />,
    );
    expect(screen.getByRole("group", { name: "Time: Hands-on" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: /^Under 45 min\W+1 result$/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "About: Hands-on" })).toHaveAccessibleDescription(
      "The time you’re busy.",
    );
  });

  it("FacetOptions says so when every value has folded", () => {
    english(
      <FacetOptions
        label="Cost"
        options={[{ value: "1", label: "Cheap", count: 0 }]}
        selected={[]}
        onToggle={() => {}}
      />,
    );
    expect(screen.getByText("Nothing else here with your other choices.")).toBeInTheDocument();
  });

  it("FacetTree unfolds in English", () => {
    english(
      <FacetTree
        label="Country and region"
        items={[
          {
            value: "k:TH",
            label: "Thailand",
            count: 2,
            children: [{ value: "r:TH|Isan", label: "Isan", count: 2 }],
          },
        ]}
        selected={[]}
        onChange={() => {}}
      />,
    );
    expect(screen.getByRole("button", { name: "Expand Thailand" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: /^Thailand\W+2 results$/ })).toBeInTheDocument();
  });

  it("FacetPanel badges and clears in English", () => {
    english(<FacetPanel title="Cost" selected={2} onClear={() => {}} />);
    expect(screen.getByRole("button", { name: /^Cost\W+2 chosen$/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Clear “Cost”" })).toHaveTextContent("Clear");
  });

  it("ActiveFilters joins with OR and AND", () => {
    english(
      <ActiveFilters
        groups={[
          {
            id: "type",
            label: "On the menu",
            filters: [
              { id: "soup", label: "Soup", onRemove: () => {} },
              { id: "main", label: "Main", onRemove: () => {} },
            ],
          },
          {
            id: "diet",
            label: "Diet",
            join: "and",
            filters: [
              { id: "veg", label: "Vegetarian", onRemove: () => {} },
              { id: "gf", label: "Gluten-free", onRemove: () => {} },
            ],
          },
        ]}
        onClearAll={() => {}}
      />,
    );
    expect(screen.getByRole("group", { name: "Active filters" })).toBeInTheDocument();
    expect(
      within(screen.getByRole("group", { name: "On the menu" })).getByText("OR"),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole("group", { name: "Diet" })).getByText("AND"),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Remove the filter “Soup”" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Clear all" })).toBeInTheDocument();
  });

  it("SortMenu names itself in English", () => {
    english(
      <SortMenu options={[{ value: "quick", label: "Speed" }]} value="quick" onChange={() => {}} />,
    );
    expect(screen.getByRole("button", { name: "Sort Speed" })).toBeInTheDocument();
  });

  it("TermFacet writes each term as one English phrase", async () => {
    const user = userEvent.setup();
    function Picker() {
      const [chosen, setChosen] = useState<TermChoice[]>([]);
      return (
        <TermFacet
          label="Ingredients"
          options={[
            { value: "lime", label: "lime" },
            { value: "pork", label: "pork" },
            { value: "beef", label: "beef" },
          ]}
          chosen={chosen}
          onChange={setChosen}
          countOf={() => 5}
          suggestions={[{ value: "beef", label: "beef", count: 3 }]}
        />
      );
    }
    english(<Picker />);
    expect(screen.getByRole("group", { name: "With or without" })).toBeInTheDocument();
    expect(screen.getByText("In these recipes")).toBeInTheDocument();
    // « with » is said, not shown, before the suggestion
    expect(screen.getByRole("button", { name: /^with\s*beef\W+3 results$/ })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Without" }));
    await user.type(screen.getByRole("textbox", { name: "An ingredient to avoid…" }), "li");
    expect(screen.getByRole("button", { name: /^without lime\W+5 results$/ })).toBeInTheDocument();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("group", { name: "Ingredients chosen" })).toHaveTextContent(
      "without lime",
    );
    expect(screen.getByRole("button", { name: "Remove “without lime”" })).toBeInTheDocument();
  });
});
