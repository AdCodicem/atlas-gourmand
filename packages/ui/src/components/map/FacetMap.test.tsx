import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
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
});
