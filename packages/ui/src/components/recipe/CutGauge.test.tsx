import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { CUT_MM, CutGauge, cutGaugeSize, formatCutMeasure } from "./CutGauge";

describe("formatCutMeasure", () => {
  it("writes a range by its upper bound, approximate, and a fixed value as is", () => {
    expect(formatCutMeasure([1, 2])).toBe("≈ 2 mm");
    expect(formatCutMeasure(10)).toBe("1 cm");
  });

  it("goes to centimeters from 10 mm, with a French decimal comma", () => {
    expect(formatCutMeasure([40, 50])).toBe("≈ 5 cm");
    expect(formatCutMeasure([10, 15])).toBe("≈ 1,5 cm");
    expect(formatCutMeasure(1.5)).toBe("1,5 mm");
  });
});

describe("CutGauge", () => {
  it("is an image named by its shape and measures", () => {
    render(<CutGauge shape="stick" section={[1, 2]} length={[40, 50]} />);
    expect(
      screen.getByRole("img", { name: "Bâtonnet : section ≈ 2 mm, longueur ≈ 5 cm" }),
    ).toBeInTheDocument();
  });

  it("draws life size: a 1 cm die alone is 1 cm plus its margins", () => {
    const { width } = cutGaugeSize({ shape: "cube", section: 10, dimensions: false });
    expect(width).toBe(Math.ceil(10 * CUT_MM + 16));
    const { container } = render(<CutGauge shape="cube" section={10} dimensions={false} />);
    expect(container.querySelector("svg")).toHaveAttribute("width", String(width));
  });

  it("writes the dimensions and names the two views of a stick", () => {
    const { container } = render(<CutGauge shape="stick" section={[1, 2]} length={[40, 50]} />);
    const texts = [...container.querySelectorAll("text")].map((t) => t.textContent);
    expect(texts).toEqual(expect.arrayContaining(["face", "côté", "≈ 2 mm", "≈ 5 cm"]));
  });

  it("ties two views with dashed projection lines, even without dimensions", () => {
    const { container } = render(
      <CutGauge shape="plate" section={10} thickness={[1, 2]} dimensions={false} />,
    );
    expect(container.querySelectorAll("text")).toHaveLength(0);
    expect(container.querySelectorAll("path")).toHaveLength(1);
  });

  it("dashes the smallest piece inside the largest only when it shows", () => {
    const { container, rerender } = render(<CutGauge shape="cube" section={[10, 15]} />);
    expect(container.querySelectorAll("rect[class*='tolerance']")).toHaveLength(1);
    rerender(<CutGauge shape="cube" section={[1, 2]} />);
    expect(container.querySelectorAll("rect[class*='tolerance']")).toHaveLength(0);
  });

  it("marks a bevel's angle, and its length is the bottom edge's", () => {
    render(<CutGauge shape="bevel" section={[10, 15]} length={[20, 30]} angle={45} />);
    expect(screen.getByText("45°")).toBeInTheDocument();
    expect(screen.getByText("≈ 3 cm")).toBeInTheDocument();
    const wide = cutGaugeSize({
      shape: "bevel",
      section: 15,
      length: 30,
      angle: 45,
      dimensions: false,
    });
    const steep = cutGaugeSize({
      shape: "bevel",
      section: 15,
      length: 30,
      angle: 63,
      dimensions: false,
    });
    expect(wide.width).toBeGreaterThan(steep.width);
  });
});
