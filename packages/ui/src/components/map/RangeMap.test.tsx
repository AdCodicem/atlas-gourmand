import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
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

  it("can leave the legend out", () => {
    render(<RangeMap areas={CULANTRO} legend={false} />);
    expect(screen.queryByText("Cultivée : Asie du Sud-Est")).not.toBeInTheDocument();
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
