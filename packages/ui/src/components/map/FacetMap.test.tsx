import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { createUiI18n } from "../../i18n/i18n";
import { FacetMap } from "./FacetMap";
import { registerWorldMap } from "./geo";
import { WORLD_COUNTRIES } from "../../world-map";

registerWorldMap(WORLD_COUNTRIES);

describe("FacetMap", () => {
  it("tints the countries kept and names what it shows", () => {
    const { container } = render(
      <FacetMap countries={["th", "VN"]} label="Carte : Thaïlande, Việt Nam" />,
    );
    expect(screen.getByRole("img", { name: "Carte : Thaïlande, Việt Nam" })).toBeInTheDocument();
    expect(container.querySelectorAll("path[data-visited]")).toHaveLength(2);
  });

  it("frames the world while nothing is kept, and closes in on a selection", () => {
    const transform = (el: HTMLElement) =>
      (el.querySelector("svg g") as SVGGElement).style.transform;
    const { container, rerender } = render(<FacetMap countries={[]} label="Carte : le monde" />);
    const world = transform(container);
    rerender(<FacetMap countries={["TH"]} label="Carte : Thaïlande" />);
    expect(transform(container)).not.toBe(world);
    expect(Number(/scale\(([\d.]+)\)/.exec(transform(container))?.[1])).toBeGreaterThan(1);
  });

  it("plants a pin per region", () => {
    const { container } = render(
      <FacetMap
        countries={["TH"]}
        pins={[{ id: "isan", lat: 15.2, lon: 104.8 }]}
        label="Carte : Isan"
      />,
    );
    expect(container.querySelectorAll("span[style*='left']")).toHaveLength(1);
  });

  it("keeps its paper still while the selection changes, given a seed", () => {
    const folds = (c: HTMLElement) =>
      (c.querySelector("[role='img']") as HTMLElement).style.getPropertyValue("--fold-2");
    const { container, rerender } = render(
      <FacetMap countries={["TH"]} label="Carte : Thaïlande" seed="search" />,
    );
    const before = folds(container);
    rerender(
      <FacetMap countries={["TH", "VN"]} label="Carte : Thaïlande, Việt Nam" seed="search" />,
    );
    expect(folds(container)).toBe(before);
    // Without one, the codes kept seed it — they are the same in every language.
    rerender(
      <I18nextProvider i18n={createUiI18n("en")}>
        <FacetMap countries={["TH"]} label="Map: Thailand" />
      </I18nextProvider>,
    );
    const english = folds(container);
    rerender(<FacetMap countries={["TH"]} label="Carte : Thaïlande" />);
    expect(folds(container)).toBe(english);
  });
});
