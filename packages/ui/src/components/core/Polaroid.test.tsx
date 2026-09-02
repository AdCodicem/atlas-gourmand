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

  it("ne pose aucune fixation par défaut", () => {
    const { container } = render(<Polaroid caption="phở bò" />);
    expect(container.querySelector("[data-attach]")).toBeNull();
  });

  it("pose le scotch en haut et l'agrafe dans l'angle", () => {
    const tape = render(<Polaroid caption="phở bò" attach="tape" />).container;
    expect(tape.querySelector('[data-attach="tape"]')?.getAttribute("data-at")).toBe("top");
    const staple = render(<Polaroid caption="phở bò" attach="staple" />).container;
    expect(staple.querySelector('[data-attach="staple"]')?.getAttribute("data-at")).toBe(
      "top-left",
    );
  });

  it("dédouble la fixation sur les deux angles", () => {
    const { container } = render(<Polaroid caption="phở bò" attach="pin" attachAt="corners" />);
    const pins = container.querySelectorAll('[data-attach="pin"]');
    expect(Array.from(pins).map((p) => p.getAttribute("data-at"))).toEqual([
      "top-left",
      "top-right",
    ]);
    // La punaise est ronde : elle ne suit pas la diagonale de l'angle.
    expect(pins[0].getAttribute("style")).toMatch(/rotate\(-?\d(\.\d)?deg\)/);
  });

  it("laisse la fixation hors du flux et hors du champ des lecteurs d'écran", () => {
    const { container } = render(<Polaroid caption="phở bò" attach="tape" />);
    const tape = container.querySelector('[data-attach="tape"]');
    expect(tape?.getAttribute("aria-hidden")).toBe("true");
    expect(tape?.parentElement?.tagName).toBe("FIGURE");
  });

  it("pose deux fixations en diagonale, haut gauche et bas droite", () => {
    const { container } = render(<Polaroid caption="phở bò" attach="staple" attachAt="diagonal" />);
    const staples = container.querySelectorAll('[data-attach="staple"]');
    expect(Array.from(staples).map((s) => s.getAttribute("data-at"))).toEqual([
      "top-left",
      "bottom-right",
    ]);
  });

  it("rend le scotch translucide par défaut, kraft sur demande", () => {
    const translucent = render(<Polaroid caption="phở bò" attach="tape" />).container;
    const inner = translucent.querySelector('[data-attach="tape"] > span');
    expect(inner?.getAttribute("class")).toMatch(/tapeTranslucent/);

    const kraft = render(
      <Polaroid caption="phở bò" attach="tape" attachFinish="kraft" />,
    ).container;
    const kraftInner = kraft.querySelector('[data-attach="tape"] > span');
    expect(kraftInner?.getAttribute("class")).toMatch(/tapeKraft/);
  });

  it("attachAngle remplace l'inclinaison déterministe, décalé de l'angle naturel", () => {
    const pin = render(<Polaroid caption="phở bò" attach="pin" attachAngle={18} />).container;
    expect(pin.querySelector('[data-attach="pin"]')?.getAttribute("style")).toContain(
      "rotate(18deg)",
    );
    const staple = render(
      <Polaroid caption="phở bò" attach="staple" attachAt="top-left" attachAngle={5} />,
    ).container;
    expect(staple.querySelector('[data-attach="staple"]')?.getAttribute("style")).toContain(
      "rotate(-40deg)",
    );
  });

  it("attachFinish n'a pas d'effet visible sur l'agrafe ou la punaise", () => {
    const { container } = render(<Polaroid caption="phở bò" attach="pin" attachFinish="kraft" />);
    expect(container.querySelector('[data-attach="pin"] svg')).toBeTruthy();
  });
});
