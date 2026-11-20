import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { grammarOf } from "../../i18n/grammar";
import { createUiI18n } from "../../i18n/i18n";
import { CUT_MM, CutGauge, cutGaugeSize, formatCutMeasure, formatCutRange } from "./CutGauge";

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

describe("formatCutRange", () => {
  it("writes both bounds in the upper one's unit — « 1 à 2 mm »", () => {
    expect(formatCutRange([1, 2])).toBe("1 à 2 mm");
    expect(formatCutRange([5, 15])).toBe("0,5 à 1,5 cm");
    expect(formatCutRange(10)).toBe("1 cm");
  });
});

describe("CutGauge — in English", () => {
  const en = grammarOf("en");

  it("writes a measure with a decimal point, a range with an en dash", () => {
    expect(formatCutMeasure([10, 15], en)).toBe("≈ 1.5 cm");
    expect(formatCutMeasure(1.5, en)).toBe("1.5 mm");
    expect(formatCutRange([1, 2], en)).toBe("1–2 mm");
    expect(formatCutRange([40, 50], en)).toBe("4–5 cm");
  });

  it("is an image named in English, and names its views in English", () => {
    const { container } = render(
      <I18nextProvider i18n={createUiI18n("en")}>
        <CutGauge shape="stick" section={[1, 2]} length={[40, 50]} />
        <CutGauge shape="bevel" section={[10, 15]} length={[20, 30]} angle={45} />
        <CutGauge shape="plate" section={10} thickness={[1, 2]} />
      </I18nextProvider>,
    );
    expect(
      screen.getByRole("img", { name: "Stick: cross-section ≈ 2 mm, length ≈ 5 cm" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", {
        name: "Bias-cut piece: thickness ≈ 1.5 cm, length ≈ 3 cm, faces cut at 45°",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "Thin square: side 1 cm, thickness ≈ 2 mm" }),
    ).toBeInTheDocument();
    const texts = [...container.querySelectorAll("text")].map((t) => t.textContent);
    expect(texts).toEqual(expect.arrayContaining(["face", "side", "edge", "≈ 1.5 cm"]));
  });

  it("draws the same size in both languages: the dimensions are as long", () => {
    const props = { shape: "stick", section: [10, 15], length: [40, 50] } as const;
    expect(cutGaugeSize(props, en)).toEqual(cutGaugeSize(props));
  });
});
