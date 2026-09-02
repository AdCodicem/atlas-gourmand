import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { Polaroid } from "./Polaroid";

describe("Polaroid", () => {
  it("rend la légende dans la bande basse du film", () => {
    const { container, getByText } = render(<Polaroid caption="le bouillon de Bát Đàn" />);
    expect(getByText("le bouillon de Bát Đàn").closest("figcaption")).toBeTruthy();
    expect(container.querySelector('[data-format="instax"]')).toBeTruthy();
  });

  it("garde la bande du film même sans légende", () => {
    const { container } = render(<Polaroid format="wide" />);
    expect(container.querySelector("figcaption")).toBeNull();
    expect(container.querySelector("figure")?.lastElementChild?.childElementCount).toBe(2);
    expect(container.querySelector('[data-format="wide"]')).toBeTruthy();
  });

  it("affiche le placeholder rayé tant qu'il n'y a pas d'image", () => {
    const { container, getByText } = render(
      <Polaroid caption="phở bò" imageNote="bol, baguettes, herbes" />,
    );
    expect(container.querySelector("img")).toBeNull();
    expect(getByText("[croquis : bol, baguettes, herbes]")).toBeTruthy();
  });

  it("reprend la légende comme texte alternatif, sauf alt explicite", () => {
    const { container } = render(<Polaroid image="/pho.jpg" caption="phở bò" />);
    expect(container.querySelector("img")?.getAttribute("alt")).toBe("phở bò");
    const { container: c2 } = render(<Polaroid image="/pho.jpg" caption="phở bò" alt="" />);
    expect(c2.querySelector("img")?.getAttribute("alt")).toBe("");
  });

  it("incline la légende de façon déterministe", () => {
    const angle = (c: Element) => c.querySelector("figcaption > span")?.getAttribute("style") ?? "";
    const a = render(<Polaroid caption="marché de Fès" />).container;
    const b = render(<Polaroid caption="marché de Fès" />).container;
    const c = render(<Polaroid caption="rue Bát Đàn" />).container;
    expect(angle(a)).toBe(angle(b));
    expect(angle(a)).not.toBe(angle(c));
    expect(angle(a)).toMatch(/rotate\(-?\d(\.\d)?deg\)/);
  });
});
