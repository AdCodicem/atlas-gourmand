import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { createUiI18n } from "../../i18n/i18n";
import { Photo, type PhotoProps } from "./Photo";

const LAKE = "le lac, avant que la ville se réveille";

/** Renders a photo and returns its useful elements. */
function photo(props: PhotoProps) {
  const { container } = render(<Photo {...props} />);
  const figure = container.querySelector("figure") as HTMLElement;
  const q = (name: string) => figure.querySelector<HTMLElement>(`[class*="_${name}_"]`);
  return {
    figure,
    object: q("object"),
    paper: q("paper"),
    plate: q("plate"),
    print: q("print"),
    fibers: q("fibers"),
    crumple: q("crumple"),
    age: q("age"),
    printed: q("printed"),
  };
}

/**
 * The points of a given edge in a `polygon()`: [position %, depth px].
 * The top edge is written "x% Ypx", the left edge "Xpx y%".
 */
function edgePoints(clip: string, side: "top" | "left"): [number, number][] {
  const re = side === "top" ? /([\d.]+)% ([\d.]+)px/g : /(?:^|\(|, )([\d.]+)px ([\d.]+)%/g;
  return [...clip.matchAll(re)].map((m) =>
    side === "top" ? [Number(m[1]), Number(m[2])] : [Number(m[2]), Number(m[1])],
  );
}

/** Interpolated depth of a line of points at a given position. */
function depthAt(line: [number, number][], at: number): number {
  const pts = [...line].sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < pts.length; i++) {
    const [u0, d0] = pts[i - 1];
    const [u1, d1] = pts[i];
    if (at >= u0 && at <= u1) return u1 === u0 ? d0 : d0 + ((at - u0) / (u1 - u0)) * (d1 - d0);
  }
  return pts[pts.length - 1][1];
}

describe("Photo", () => {
  it("shows the striped placeholder as long as there is no image", () => {
    const { figure, print } = photo({ caption: LAKE, imageNote: "la tour au milieu du lac" });
    expect(figure.querySelector("img")).toBeNull();
    expect(figure.textContent).toContain("[croquis : la tour au milieu du lac]");
    // With neither image nor ratio, the placeholder takes the 3 / 2 format.
    expect(print?.style.aspectRatio).toBe("3 / 2");
  });

  it("reuses the caption as alt text, unless alt is explicit", () => {
    const img = (p: PhotoProps) => photo(p).figure.querySelector("img");
    expect(img({ image: "/lake.jpg", caption: LAKE })?.getAttribute("alt")).toBe(LAKE);
    expect(img({ image: "/lake.jpg", caption: LAKE, alt: "" })?.getAttribute("alt")).toBe("");
    expect(img({ image: "/lake.jpg", caption: <em>{LAKE}</em> })?.getAttribute("alt")).toBe("");
  });

  it("keeps the picture's natural proportions, unless a ratio is forced", () => {
    expect(photo({ image: "/lake.jpg" }).print?.style.aspectRatio).toBe("");
    const cropped = photo({ image: "/lake.jpg", ratio: "4 / 5" }).print;
    expect(cropped?.style.aspectRatio).toBe("4 / 5");
    expect(cropped?.className).toMatch(/fill/);
  });

  it("is 300 px wide by default, rotated only when asked", () => {
    const upright = photo({ image: "/lake.jpg" });
    expect(upright.figure.style.width).toBe("300px");
    expect(upright.object?.style.transform ?? "").not.toContain("rotate");
    const pasted = photo({ image: "/lake.jpg", width: 420, tilt: -1.5 });
    expect(pasted.figure.style.width).toBe("420px");
    expect(pasted.object?.style.transform).toBe("rotate(calc(-1.5deg * var(--tilt-scale, 1)))");
  });

  it("writes the handwritten caption on the page, below the pasted object", () => {
    const { figure, object } = photo({ image: "/lake.jpg", caption: LAKE });
    const caption = figure.querySelector("figcaption");
    expect(caption?.textContent).toBe(LAKE);
    expect(caption?.parentElement).toBe(figure);
    expect(object?.contains(caption as Node)).toBe(false);
    // Tilt drawn from the text: the same caption always leans the same way.
    const angle = (el: Element | null) =>
      el?.querySelector("figcaption > span")?.getAttribute("style");
    expect(angle(figure)).toBe(angle(photo({ caption: LAKE }).figure));
    expect(angle(figure)).toMatch(/rotate\(calc\(-?\d(\.\d)?deg \* var\(--tilt-scale, 1\)\)\)/);
  });

  describe("fasteners", () => {
    it("places none by default", () => {
      expect(photo({ image: "/lake.jpg" }).figure.querySelector("[data-attach]")).toBeNull();
    });

    it("places the paperclip at the top left by default, hidden from screen readers", () => {
      const { figure, object } = photo({ image: "/lake.jpg", attach: "paperclip" });
      const clip = figure.querySelector('[data-attach="paperclip"]');
      expect(clip?.getAttribute("data-at")).toBe("top-left");
      expect(clip?.getAttribute("aria-hidden")).toBe("true");
      // On the pasted object, not on the figure that also carries the caption.
      expect(clip?.parentElement).toBe(object);
    });

    it("places bottom fasteners on the object's edge, and pushes the caption down", () => {
      const { figure, object } = photo({
        image: "/lake.jpg",
        caption: LAKE,
        attach: "paperclip",
        attachAt: "diagonal",
      });
      const clips = Array.from(figure.querySelectorAll('[data-attach="paperclip"]'));
      expect(clips.map((c) => c.getAttribute("data-at"))).toEqual(["top-left", "bottom-right"]);
      for (const c of clips) expect(c.parentElement).toBe(object);
      expect(figure.hasAttribute("data-attach-low")).toBe(true);
      const top = photo({ image: "/lake.jpg", caption: LAKE, attach: "tape" }).figure;
      expect(top.hasAttribute("data-attach-low")).toBe(false);
    });

    it("reuses the Polaroid's API: ink, angle, two fasteners of the same kind", () => {
      const { figure } = photo({
        image: "/lake.jpg",
        attach: "pin",
        attachAt: "corners",
        attachInk: "red",
        attachAngle: 12,
      });
      const pins = Array.from(figure.querySelectorAll('[data-attach="pin"]'));
      expect(pins).toHaveLength(2);
      for (const p of pins) {
        expect(p.getAttribute("class")).toMatch(/red/);
        expect(p.getAttribute("style")).toContain("rotate(12deg)");
      }
    });
  });

  describe("edges", () => {
    it("cuts cleanly by default, with no clip or level", () => {
      const { figure, paper, plate } = photo({ image: "/lake.jpg" });
      expect(figure.getAttribute("data-edge")).toBe("cut");
      expect(figure.hasAttribute("data-edge-level")).toBe(false);
      expect(paper?.style.clipPath).toBe("");
      expect(plate?.style.clipPath).toBe("");
      expect(figure.querySelector("filter")).toBeNull();
    });

    it("crumples the edges deterministically, rippled outline included", () => {
      const fingerprint = (p: PhotoProps) => {
        const r = photo(p);
        return {
          seed: r.figure.querySelector("feTurbulence")?.getAttribute("seed"),
          outline: r.paper?.style.clipPath,
        };
      };
      const a = fingerprint({ image: "/lake.jpg", caption: LAKE, edge: "crumpled" });
      expect(a).toEqual(fingerprint({ image: "/lake.jpg", caption: LAKE, edge: "crumpled" }));
      expect(a).not.toEqual(
        fingerprint({ image: "/lake.jpg", caption: "rue Bát Đàn", edge: "crumpled" }),
      );
      expect(a.seed).toBeTruthy();
      expect(a.outline).toMatch(/^polygon\(/);
    });

    it("crumples lightly by default, deeper in heavy, as a decorative layer", () => {
      const light = photo({ image: "/lake.jpg", caption: LAKE, edge: "crumpled" });
      const heavy = photo({
        image: "/lake.jpg",
        caption: LAKE,
        edge: "crumpled",
        edgeLevel: "heavy",
      });
      expect(light.figure.getAttribute("data-edge-level")).toBe("light");
      expect(heavy.figure.getAttribute("data-edge-level")).toBe("heavy");
      const relief = (r: ReturnType<typeof photo>) =>
        Number(r.figure.querySelector("feDiffuseLighting")?.getAttribute("surfaceScale"));
      expect(relief(heavy)).toBeGreaterThan(relief(light));
      expect(light.crumple?.getAttribute("aria-hidden")).toBe("true");
    });

    it("tears a single side, drawn from the seed — same content, same tear", () => {
      const a = photo({ image: "/lake.jpg", caption: LAKE, edge: "torn" });
      const b = photo({ image: "/lake.jpg", caption: LAKE, edge: "torn" });
      const c = photo({ image: "/lake.jpg", caption: "le souk des dinandiers", edge: "torn" });
      const side = a.figure.getAttribute("data-torn-side");
      expect(["top", "right", "bottom", "left"]).toContain(side);
      expect(b.figure.getAttribute("data-torn-side")).toBe(side);
      expect(b.paper?.style.clipPath).toBe(a.paper?.style.clipPath);
      expect(c.paper?.style.clipPath).not.toBe(a.paper?.style.clipPath);
    });

    it("honors tornSide, and leaves the other three sides clean", () => {
      const { figure, paper } = photo({
        image: "/lake.jpg",
        caption: LAKE,
        edge: "torn",
        tornSide: "left",
      });
      expect(figure.getAttribute("data-torn-side")).toBe("left");
      const clip = paper?.style.clipPath ?? "";
      expect(edgePoints(clip, "left").length).toBeGreaterThan(40);
      // Clean sides only set their end corner.
      expect(edgePoints(clip, "top")).toEqual([[100, 0]]);
      // jsdom 31 serializes `calc(100% - 0px)` as `calc(100% + 0px)`: both are the corner.
      expect(clip).toMatch(/calc\(100% [-+] 0px\) 100%/);
      expect(clip).toMatch(/0% calc\(100% [-+] 0px\)/);
    });

    it("leaves the fringe between the two tears: the ink comes away further in than the paper", () => {
      for (const edgeLevel of ["light", "heavy"] as const) {
        const { paper, plate, fibers } = photo({
          image: "/lake.jpg",
          caption: LAKE,
          edge: "torn",
          tornSide: "top",
          edgeLevel,
        });
        const paperLine = edgePoints(paper?.style.clipPath ?? "", "top");
        const inkLine = edgePoints(plate?.style.clipPath ?? "", "top");
        expect(inkLine.length).toBeGreaterThan(20);
        for (const [u, d] of inkLine) expect(d).toBeGreaterThan(depthAt(paperLine, u));
        // The fibers live only in the fringe, and stay decorative.
        expect(fibers?.style.clipPath).toMatch(/^polygon\(/);
        expect(fibers?.getAttribute("aria-hidden")).toBe("true");
      }
    });

    it("bites deeper, with a wider fringe, in heavy", () => {
      const bite = (edgeLevel: "light" | "heavy") => {
        const { plate } = photo({ caption: LAKE, edge: "torn", tornSide: "top", edgeLevel });
        return Math.max(...edgePoints(plate?.style.clipPath ?? "", "top").map(([, d]) => d));
      };
      expect(bite("heavy")).toBeGreaterThan(bite("light"));
    });
  });

  describe("postcard", () => {
    it("prints its caption only on a postcard", () => {
      const plain = photo({ image: "/lake.jpg", postcardCaption: "HÀ NỘI — Le lac Hoàn Kiếm" });
      expect(plain.printed).toBeNull();
      expect(plain.figure.hasAttribute("data-postcard")).toBe(false);
      expect(plain.figure.textContent).not.toContain("HÀ NỘI");

      const card = photo({
        image: "/lake.jpg",
        postcard: true,
        postcardCaption: "HÀ NỘI — Le lac Hoàn Kiếm",
      });
      expect(card.figure.getAttribute("data-postcard")).toBe("light");
      // Real text, read out as written, in the margin below the picture.
      expect(card.printed?.textContent).toBe("HÀ NỘI — Le lac Hoàn Kiếm");
      expect(card.printed?.getAttribute("aria-hidden")).toBeNull();
      expect(card.print?.nextElementSibling).toBe(card.printed);
    });

    it("ages in heavy, with foxing drawn from the seed", () => {
      const foxing = (p: PhotoProps) => photo(p).paper?.style.getPropertyValue("--foxing");
      const a = foxing({ image: "/lake.jpg", postcard: "heavy", postcardCaption: "HÀ NỘI" });
      expect(a).toMatch(/radial-gradient/);
      expect(a).toBe(foxing({ image: "/lake.jpg", postcard: "heavy", postcardCaption: "HÀ NỘI" }));
      expect(a).not.toBe(foxing({ image: "/lake.jpg", postcard: "heavy", postcardCaption: "FÈS" }));
      const heavy = photo({ image: "/lake.jpg", postcard: "heavy", postcardCaption: "HÀ NỘI" });
      expect(heavy.figure.getAttribute("data-postcard")).toBe("heavy");
      expect(heavy.age?.getAttribute("aria-hidden")).toBe("true");
      // More spots on an older card.
      const n = (s = "") => (s.match(/radial-gradient/g) ?? []).length;
      expect(n(a)).toBeGreaterThan(
        n(foxing({ image: "/lake.jpg", postcard: true, postcardCaption: "HÀ NỘI" })),
      );
    });

    it("torn along the bottom, the printed caption moves up into the top margin", () => {
      const { print, printed } = photo({
        image: "/lake.jpg",
        postcard: true,
        postcardCaption: "HÀ NỘI — Le lac Hoàn Kiếm",
        edge: "torn",
        tornSide: "bottom",
      });
      expect(printed?.nextElementSibling).toBe(print);
    });

    it("crumples without rippling: the card stock keeps its outline", () => {
      const { figure, paper, crumple } = photo({
        image: "/lake.jpg",
        postcard: true,
        edge: "crumpled",
      });
      expect(figure.getAttribute("data-edge")).toBe("crumpled");
      expect(crumple).toBeTruthy();
      expect(paper?.style.clipPath).toBe("");
    });
  });

  it("derives its filter ids from useId, readable in a url()", () => {
    const { figure, crumple, fibers } = photo({ caption: LAKE, edge: "torn" });
    expect(crumple).toBeNull();
    const id = figure.querySelector("filter")?.getAttribute("id") ?? "";
    expect(id).toMatch(/^ph[a-zA-Z0-9]+$/);
    // CSSOM serializes a url() quoted, as browsers do.
    expect(fibers?.style.filter).toBe(`url("#${id}")`);
  });

  describe("languages", () => {
    const english = (props: PhotoProps) => {
      const { container } = render(
        <I18nextProvider i18n={createUiI18n("en")}>
          <Photo {...props} />
        </I18nextProvider>,
      );
      const figure = container.querySelector("figure") as HTMLElement;
      return { figure, paper: figure.querySelector<HTMLElement>('[class*="_paper_"]') };
    };

    it("writes the striped placeholder in English on an English page", () => {
      expect(english({ imageNote: "the tower in the middle of the lake" }).figure.textContent).toBe(
        "[sketch: the tower in the middle of the lake]",
      );
      expect(english({}).figure.textContent).toBe("[sketch: photo]");
      expect(photo({}).figure.textContent).toBe("[croquis : photo]");
    });

    it("wears the same way in every language when given a seed", () => {
      const props: PhotoProps = {
        image: "/lake.jpg",
        edge: "torn",
        postcard: "heavy",
        attach: "paperclip",
        attachAt: "diagonal",
        seed: "hoan-kiem",
      };
      const fr = photo({ ...props, caption: LAKE, postcardCaption: "HÀ NỘI — Le lac Hoàn Kiếm" });
      const en = english({
        ...props,
        caption: "the lake, before the city wakes up",
        postcardCaption: "HANOI — Hoàn Kiếm Lake",
      });
      const wear = ({ figure, paper }: { figure: HTMLElement; paper: HTMLElement | null }) => ({
        side: figure.getAttribute("data-torn-side"),
        clip: paper?.style.clipPath,
        foxing: paper?.style.getPropertyValue("--foxing"),
        deckle: paper?.style.getPropertyValue("--dk-k"),
        fasteners: Array.from(figure.querySelectorAll<HTMLElement>("[data-attach]")).map(
          (a) => a.style.transform,
        ),
        caption: figure.querySelector<HTMLElement>("figcaption > span")?.style.transform,
      });
      expect(wear(fr).clip).toMatch(/^polygon\(/);
      expect(wear(fr).foxing).toMatch(/radial-gradient/);
      expect(wear(en)).toEqual(wear(fr));
      // The seed is the only input: without it, the words decide.
      const unseeded = { ...props, seed: undefined };
      expect(wear(photo({ ...unseeded, caption: LAKE })).clip).not.toBe(
        wear(photo({ ...unseeded, caption: "the lake, before the city wakes up" })).clip,
      );
    });
  });
});
