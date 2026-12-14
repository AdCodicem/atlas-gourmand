import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { createUiI18n } from "../../i18n/i18n";
import { RangeMap } from "./RangeMap";
import { areaPath } from "./sheet";
import { registerWorldMap } from "./geo";
import { WORLD_COUNTRIES } from "../../world-map";

registerWorldMap(WORLD_COUNTRIES);

const CULANTRO = [
  {
    id: "origin",
    label: "Origine : Mexique, Amérique centrale, Caraïbes",
    points: [
      [-106, 22],
      [-90, 23],
      [-74, 22],
      [-59, 13],
      [-56, -7],
      [-77, -6],
      [-91, 13],
    ] as [number, number][],
  },
  {
    id: "grown",
    label: "Cultivée : Asie du Sud-Est",
    points: [
      [95, 29],
      [107, 23],
      [109.5, 12],
      [104, 1.5],
      [98.5, 9],
      [93, 20.5],
    ] as [number, number][],
  },
];

describe("RangeMap", () => {
  it("names every area in the legend — the map itself is decorative", () => {
    const { container } = render(<RangeMap areas={CULANTRO} frame="world" />);
    expect(screen.getByText("Origine : Mexique, Amérique centrale, Caraïbes")).toBeInTheDocument();
    expect(screen.getByText("Cultivée : Asie du Sud-Est")).toBeInTheDocument();
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("washes the areas over the countries and the graticule, blurred", () => {
    const { container } = render(<RangeMap areas={CULANTRO} />);
    const group = container.querySelector("g[filter]");
    expect(group).not.toBeNull();
    // last in the camera group: drawn after the countries and the grid
    expect(group?.nextElementSibling).toBeNull();
    expect(group?.querySelectorAll("path")).toHaveLength(2);
    expect(container.querySelector("feGaussianBlur")).not.toBeNull();
  });

  it("draws the countries across its frame, all of them on the world's", () => {
    const countries = (c: HTMLElement) => c.querySelectorAll("svg > g > path[transform]").length;
    const total = Object.keys(WORLD_COUNTRIES).length;
    const grown = render(<RangeMap areas={CULANTRO.slice(1)} />).container;
    expect(countries(grown)).toBeGreaterThan(0);
    expect(countries(grown)).toBeLessThan(total / 3);
    expect(countries(render(<RangeMap areas={CULANTRO} frame="world" />).container)).toBe(total);
  });

  it("can leave the legend out", () => {
    render(<RangeMap areas={CULANTRO} legend={false} />);
    expect(screen.queryByText("Cultivée : Asie du Sud-Est")).not.toBeInTheDocument();
  });

  it("grows the same paper from the same seed, whatever language the legend is in", () => {
    const paper = (c: HTMLElement) => ({
      folds: (c.querySelector("[style*='--fold-1']") as HTMLElement).getAttribute("style"),
      crumple: [...c.querySelectorAll("feTurbulence")].map((f) => f.getAttribute("seed")),
    });
    const english = CULANTRO.map((a, i) => ({
      ...a,
      label: ["Origin: Mexico, Central America, Caribbean", "Grown: Southeast Asia"][i],
    }));
    const fr = render(<RangeMap areas={CULANTRO} seed="culantro" />).container;
    const en = render(
      <I18nextProvider i18n={createUiI18n("en")}>
        <RangeMap areas={english} seed="culantro" />
      </I18nextProvider>,
    ).container;
    expect(paper(en)).toEqual(paper(fr));
    expect(paper(fr).crumple.length).toBeGreaterThan(0);
    // Without a seed the labels still seed it, as before.
    const unseeded = render(<RangeMap areas={english} />).container;
    expect(paper(unseeded).folds).not.toBe(paper(fr).folds);
  });
});

describe("areaPath", () => {
  it("draws a closed, cornerless outline through the projected points", () => {
    const d = areaPath(CULANTRO[1].points);
    expect(d.startsWith("M")).toBe(true);
    expect(d.endsWith("Z")).toBe(true);
    // one cubic segment per point, closing back onto the first
    expect(d.match(/C/g)).toHaveLength(CULANTRO[1].points.length);
  });

  it("draws nothing under three points", () => {
    expect(
      areaPath([
        [0, 0],
        [10, 10],
      ]),
    ).toBe("");
  });
});
