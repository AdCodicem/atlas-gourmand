import type { ReactElement } from "react";
import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { createUiI18n } from "../../i18n/i18n";
import { Polaroid } from "./Polaroid";

describe("Polaroid", () => {
  it("renders the caption in the film's bottom band", () => {
    const { container, getByText } = render(<Polaroid caption="le bouillon de Bát Đàn" />);
    expect(getByText("le bouillon de Bát Đàn").closest("figcaption")).toBeTruthy();
    expect(container.querySelector('[data-format="instax"]')).toBeTruthy();
  });

  it("keeps the film band even without a caption", () => {
    const { container } = render(<Polaroid format="wide" />);
    expect(container.querySelector("figcaption")).toBeNull();
    expect(container.querySelector("figure")?.lastElementChild?.childElementCount).toBe(2);
    expect(container.querySelector('[data-format="wide"]')).toBeTruthy();
  });

  it("shows the striped placeholder as long as there is no image", () => {
    const { container, getByText } = render(
      <Polaroid caption="phở bò" imageNote="bol, baguettes, herbes" />,
    );
    expect(container.querySelector("img")).toBeNull();
    expect(getByText("[croquis : bol, baguettes, herbes]")).toBeTruthy();
  });

  it("reuses the caption as alt text, unless alt is explicit", () => {
    const { container } = render(<Polaroid image="/pho.jpg" caption="phở bò" />);
    expect(container.querySelector("img")?.getAttribute("alt")).toBe("phở bò");
    const { container: c2 } = render(<Polaroid image="/pho.jpg" caption="phở bò" alt="" />);
    expect(c2.querySelector("img")?.getAttribute("alt")).toBe("");
  });

  it("tilts the caption deterministically", () => {
    const angle = (c: Element) => c.querySelector("figcaption > span")?.getAttribute("style") ?? "";
    const a = render(<Polaroid caption="marché de Fès" />).container;
    const b = render(<Polaroid caption="marché de Fès" />).container;
    const c = render(<Polaroid caption="rue Bát Đàn" />).container;
    expect(angle(a)).toBe(angle(b));
    expect(angle(a)).not.toBe(angle(c));
    // scaled by --tilt-scale, which « Matières retirées » sets to 0
    expect(angle(a)).toMatch(/rotate\(calc\(-?\d(\.\d)?deg \* var\(--tilt-scale, 1\)\)\)/);
  });

  it("places no fastener by default", () => {
    const { container } = render(<Polaroid caption="phở bò" />);
    expect(container.querySelector("[data-attach]")).toBeNull();
  });

  it("places the tape at the top and the staple in the corner", () => {
    const tape = render(<Polaroid caption="phở bò" attach="tape" />).container;
    expect(tape.querySelector('[data-attach="tape"]')?.getAttribute("data-at")).toBe("top");
    const staple = render(<Polaroid caption="phở bò" attach="staple" />).container;
    expect(staple.querySelector('[data-attach="staple"]')?.getAttribute("data-at")).toBe(
      "top-left",
    );
  });

  it("doubles the fastener on both corners", () => {
    const { container } = render(<Polaroid caption="phở bò" attach="pin" attachAt="corners" />);
    const pins = container.querySelectorAll('[data-attach="pin"]');
    expect(Array.from(pins).map((p) => p.getAttribute("data-at"))).toEqual([
      "top-left",
      "top-right",
    ]);
    // The pushpin is round: it doesn't follow the corner's diagonal.
    expect(pins[0].getAttribute("style")).toMatch(/rotate\(-?\d(\.\d)?deg\)/);
  });

  it("keeps the fastener out of the flow and hidden from screen readers", () => {
    const { container } = render(<Polaroid caption="phở bò" attach="tape" />);
    const tape = container.querySelector('[data-attach="tape"]');
    expect(tape?.getAttribute("aria-hidden")).toBe("true");
    expect(tape?.parentElement?.tagName).toBe("FIGURE");
  });

  it("places two fasteners diagonally, top left and bottom right", () => {
    const { container } = render(<Polaroid caption="phở bò" attach="staple" attachAt="diagonal" />);
    const staples = container.querySelectorAll('[data-attach="staple"]');
    expect(Array.from(staples).map((s) => s.getAttribute("data-at"))).toEqual([
      "top-left",
      "bottom-right",
    ]);
  });

  it("renders the tape translucent by default, kraft on request", () => {
    const translucent = render(<Polaroid caption="phở bò" attach="tape" />).container;
    const inner = translucent.querySelector('[data-attach="tape"] > span');
    expect(inner?.getAttribute("class")).toMatch(/tapeTranslucent/);

    const kraft = render(
      <Polaroid caption="phở bò" attach="tape" attachFinish="kraft" />,
    ).container;
    const kraftInner = kraft.querySelector('[data-attach="tape"] > span');
    expect(kraftInner?.getAttribute("class")).toMatch(/tapeKraft/);
  });

  it("attachAngle replaces the deterministic tilt, offset by the natural angle", () => {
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

  it("attachFinish has no visible effect on the staple or the pushpin", () => {
    const { container } = render(<Polaroid caption="phở bò" attach="pin" attachFinish="kraft" />);
    expect(container.querySelector('[data-attach="pin"] svg')).toBeTruthy();
  });

  describe("paperclip", () => {
    /** A fastener's rotation angle, read from its style. */
    const rotation = (el: Element | null | undefined) =>
      Number(/rotate\((-?[\d.]+)deg\)/.exec(el?.getAttribute("style") ?? "")?.[1]);

    it("sits at the top left by default, upright on the edge despite the corner", () => {
      const { container } = render(<Polaroid caption="phở bò" attach="paperclip" />);
      const clip = container.querySelector('[data-attach="paperclip"]');
      expect(clip?.getAttribute("data-at")).toBe("top-left");
      // It doesn't follow the corner's diagonal like the tape or the staple.
      expect(Math.abs(rotation(clip))).toBeLessThanOrEqual(2.5);
    });

    it("flips over on the bottom edge", () => {
      for (const at of ["bottom-left", "bottom-right"] as const) {
        const { container } = render(
          <Polaroid caption="phở bò" attach="paperclip" attachAt={at} />,
        );
        const deg = rotation(container.querySelector('[data-attach="paperclip"]'));
        expect(deg).toBeGreaterThanOrEqual(177.5);
        expect(deg).toBeLessThanOrEqual(182.5);
      }
    });

    it("doubles on the top edge with corners, with no diagonal angle", () => {
      const { container } = render(
        <Polaroid caption="phở bò" attach="paperclip" attachAt="corners" />,
      );
      const clips = Array.from(container.querySelectorAll('[data-attach="paperclip"]'));
      expect(clips.map((c) => c.getAttribute("data-at"))).toEqual(["top-left", "top-right"]);
      for (const c of clips) expect(Math.abs(rotation(c))).toBeLessThanOrEqual(2.5);
    });

    it("adds attachAngle to the natural angle, flipped at the bottom", () => {
      const top = render(<Polaroid caption="phở bò" attach="paperclip" attachAngle={-12} />);
      expect(rotation(top.container.querySelector("[data-attach]"))).toBe(-12);
      const bottom = render(
        <Polaroid caption="phở bò" attach="paperclip" attachAt="bottom-right" attachAngle={10} />,
      );
      expect(rotation(bottom.container.querySelector("[data-attach]"))).toBe(190);
    });

    it("clips the back tongue on the edge line, brought into its own frame", () => {
      const { container } = render(
        <Polaroid caption="phở bò" attach="paperclip" attachAngle={-12} />,
      );
      const clipPath = container.querySelector('[data-attach="paperclip"] clipPath');
      const id = clipPath?.getAttribute("id") ?? "";
      expect(id).toMatch(/^att[a-zA-Z0-9]+$/);
      // The real edge, seen from the paperclip tilted by −12°, tilts by +12°.
      expect(clipPath?.querySelector("rect")?.getAttribute("transform")).toBe("rotate(12)");
      expect(container.querySelectorAll(`[clip-path="url(#${id})"]`).length).toBeGreaterThan(0);
    });

    it("is bare steel by default, plastic-coated in the requested ink", () => {
      const steel = render(<Polaroid caption="phở bò" attach="paperclip" />).container;
      const bare = steel.querySelector('[data-attach="paperclip"]');
      expect(bare?.getAttribute("class")).not.toMatch(/red/);
      const red = render(
        <Polaroid caption="phở bò" attach="paperclip" attachInk="red" />,
      ).container;
      const coated = red.querySelector('[data-attach="paperclip"]');
      expect(coated?.getAttribute("class")).toMatch(/red/);
      // Plastic-coated wire is a little thicker than bare steel.
      const wire = (c: Element) => Number(c.querySelector("svg > g")?.getAttribute("stroke-width"));
      expect(wire(red)).toBeGreaterThan(wire(steel));
    });

    it("stays hidden from screen readers, and attachFinish changes nothing", () => {
      const { container } = render(
        <Polaroid caption="phở bò" attach="paperclip" attachFinish="kraft" />,
      );
      const clip = container.querySelector('[data-attach="paperclip"]');
      expect(clip?.getAttribute("aria-hidden")).toBe("true");
      expect(clip?.querySelector("svg")).toBeTruthy();
      expect(clip?.parentElement?.tagName).toBe("FIGURE");
    });
  });

  describe("languages", () => {
    const english = (el: ReactElement) =>
      render(<I18nextProvider i18n={createUiI18n("en")}>{el}</I18nextProvider>).container;

    it("writes the striped placeholder in English on an English page", () => {
      expect(english(<Polaroid imageNote="bowl, chopsticks, herbs" />).textContent).toBe(
        "[sketch: bowl, chopsticks, herbs]",
      );
      expect(english(<Polaroid />).textContent).toBe("[sketch: photo]");
      expect(render(<Polaroid />).container.textContent).toBe("[croquis : photo]");
    });

    it("leans the same way in every language when given a seed", () => {
      const lean = (c: Element) => ({
        caption: c.querySelector<HTMLElement>("figcaption > span")?.style.transform,
        fasteners: Array.from(c.querySelectorAll<HTMLElement>("[data-attach]")).map(
          (a) => a.style.transform,
        ),
      });
      const fr = render(
        <Polaroid caption="marché de Fès" attach="tape" attachAt="corners" seed="fez-souk" />,
      ).container;
      const en = english(
        <Polaroid caption="Fez market" attach="tape" attachAt="corners" seed="fez-souk" />,
      );
      expect(lean(fr).caption).toMatch(/^rotate\(calc\(/);
      expect(lean(fr).fasteners).toHaveLength(2);
      expect(lean(en)).toEqual(lean(fr));
      // The seed is the only input: without it, the words decide.
      expect(lean(english(<Polaroid caption="Fez market" />)).caption).not.toBe(
        lean(render(<Polaroid caption="marché de Fès" />).container).caption,
      );
    });
  });
});
