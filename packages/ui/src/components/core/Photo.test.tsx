import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { Photo, type PhotoProps } from "./Photo";

const LAC = "le lac, avant que la ville se réveille";

/** Rend une photo et renvoie ses éléments utiles. */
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
    fibres: q("fibres"),
    crumple: q("crumple"),
    age: q("age"),
    printed: q("printed"),
  };
}

/**
 * Les points d'un bord donné dans un `polygon()` : [position %, profondeur px].
 * Le bord haut s'écrit « x% Ypx », le bord gauche « Xpx y% ».
 */
function edgePoints(clip: string, side: "top" | "left"): [number, number][] {
  const re = side === "top" ? /([\d.]+)% ([\d.]+)px/g : /(?:^|\(|, )([\d.]+)px ([\d.]+)%/g;
  return [...clip.matchAll(re)].map((m) =>
    side === "top" ? [Number(m[1]), Number(m[2])] : [Number(m[2]), Number(m[1])],
  );
}

/** Profondeur interpolée d'une ligne de points à une position donnée. */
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
  it("affiche le placeholder rayé tant qu'il n'y a pas d'image", () => {
    const { figure, print } = photo({ caption: LAC, imageNote: "la tour au milieu du lac" });
    expect(figure.querySelector("img")).toBeNull();
    expect(figure.textContent).toContain("[croquis : la tour au milieu du lac]");
    // Sans image ni ratio, le placeholder prend le format 3 / 2.
    expect(print?.style.aspectRatio).toBe("3 / 2");
  });

  it("reprend la légende comme texte alternatif, sauf alt explicite", () => {
    const img = (p: PhotoProps) => photo(p).figure.querySelector("img");
    expect(img({ image: "/lac.jpg", caption: LAC })?.getAttribute("alt")).toBe(LAC);
    expect(img({ image: "/lac.jpg", caption: LAC, alt: "" })?.getAttribute("alt")).toBe("");
    expect(img({ image: "/lac.jpg", caption: <em>{LAC}</em> })?.getAttribute("alt")).toBe("");
  });

  it("garde les proportions naturelles de l'image, sauf ratio imposé", () => {
    expect(photo({ image: "/lac.jpg" }).print?.style.aspectRatio).toBe("");
    const recadree = photo({ image: "/lac.jpg", ratio: "4 / 5" }).print;
    expect(recadree?.style.aspectRatio).toBe("4 / 5");
    expect(recadree?.className).toMatch(/fill/);
  });

  it("fait 300 px de large par défaut, une rotation seulement si on la demande", () => {
    const droite = photo({ image: "/lac.jpg" });
    expect(droite.figure.style.width).toBe("300px");
    expect(droite.object?.style.transform ?? "").not.toContain("rotate");
    const collee = photo({ image: "/lac.jpg", width: 420, tilt: -1.5 });
    expect(collee.figure.style.width).toBe("420px");
    expect(collee.object?.style.transform).toBe("rotate(-1.5deg)");
  });

  it("écrit la légende manuscrite sur la page, sous l'objet collé", () => {
    const { figure, object } = photo({ image: "/lac.jpg", caption: LAC });
    const caption = figure.querySelector("figcaption");
    expect(caption?.textContent).toBe(LAC);
    expect(caption?.parentElement).toBe(figure);
    expect(object?.contains(caption as Node)).toBe(false);
    // Inclinaison tirée du texte : la même légende penche toujours pareil.
    const angle = (el: Element | null) =>
      el?.querySelector("figcaption > span")?.getAttribute("style");
    expect(angle(figure)).toBe(angle(photo({ caption: LAC }).figure));
    expect(angle(figure)).toMatch(/rotate\(-?\d(\.\d)?deg\)/);
  });

  describe("fixations", () => {
    it("n'en pose aucune par défaut", () => {
      expect(photo({ image: "/lac.jpg" }).figure.querySelector("[data-attach]")).toBeNull();
    });

    it("pose le trombone en haut à gauche par défaut, hors du champ des lecteurs d'écran", () => {
      const { figure, object } = photo({ image: "/lac.jpg", attach: "paperclip" });
      const clip = figure.querySelector('[data-attach="paperclip"]');
      expect(clip?.getAttribute("data-at")).toBe("top-left");
      expect(clip?.getAttribute("aria-hidden")).toBe("true");
      // Sur l'objet collé, pas sur la figure qui porte aussi la légende.
      expect(clip?.parentElement).toBe(object);
    });

    it("pose les fixations du bas sur le bord de l'objet, et écarte la légende", () => {
      const { figure, object } = photo({
        image: "/lac.jpg",
        caption: LAC,
        attach: "paperclip",
        attachAt: "diagonal",
      });
      const clips = Array.from(figure.querySelectorAll('[data-attach="paperclip"]'));
      expect(clips.map((c) => c.getAttribute("data-at"))).toEqual(["top-left", "bottom-right"]);
      for (const c of clips) expect(c.parentElement).toBe(object);
      expect(figure.hasAttribute("data-attach-low")).toBe(true);
      const haut = photo({ image: "/lac.jpg", caption: LAC, attach: "tape" }).figure;
      expect(haut.hasAttribute("data-attach-low")).toBe(false);
    });

    it("reprend l'API du Polaroid : encre, angle, deux fixations du même type", () => {
      const { figure } = photo({
        image: "/lac.jpg",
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

  describe("bords", () => {
    it("coupe net par défaut, sans découpe ni niveau", () => {
      const { figure, paper, plate } = photo({ image: "/lac.jpg" });
      expect(figure.getAttribute("data-edge")).toBe("cut");
      expect(figure.hasAttribute("data-edge-level")).toBe(false);
      expect(paper?.style.clipPath).toBe("");
      expect(plate?.style.clipPath).toBe("");
      expect(figure.querySelector("filter")).toBeNull();
    });

    it("froisse les bords de façon déterministe, contour gondolé compris", () => {
      const empreinte = (p: PhotoProps) => {
        const r = photo(p);
        return {
          graine: r.figure.querySelector("feTurbulence")?.getAttribute("seed"),
          contour: r.paper?.style.clipPath,
        };
      };
      const a = empreinte({ image: "/lac.jpg", caption: LAC, edge: "crumpled" });
      expect(a).toEqual(empreinte({ image: "/lac.jpg", caption: LAC, edge: "crumpled" }));
      expect(a).not.toEqual(
        empreinte({ image: "/lac.jpg", caption: "rue Bát Đàn", edge: "crumpled" }),
      );
      expect(a.graine).toBeTruthy();
      expect(a.contour).toMatch(/^polygon\(/);
    });

    it("froisse léger par défaut, plus creusé en heavy, en couche décorative", () => {
      const light = photo({ image: "/lac.jpg", caption: LAC, edge: "crumpled" });
      const heavy = photo({
        image: "/lac.jpg",
        caption: LAC,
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

    it("arrache un seul côté, tiré de la graine — même contenu, même déchirure", () => {
      const a = photo({ image: "/lac.jpg", caption: LAC, edge: "torn" });
      const b = photo({ image: "/lac.jpg", caption: LAC, edge: "torn" });
      const c = photo({ image: "/lac.jpg", caption: "le souk des dinandiers", edge: "torn" });
      const side = a.figure.getAttribute("data-torn-side");
      expect(["top", "right", "bottom", "left"]).toContain(side);
      expect(b.figure.getAttribute("data-torn-side")).toBe(side);
      expect(b.paper?.style.clipPath).toBe(a.paper?.style.clipPath);
      expect(c.paper?.style.clipPath).not.toBe(a.paper?.style.clipPath);
    });

    it("respecte tornSide, et laisse les trois autres côtés nets", () => {
      const { figure, paper } = photo({
        image: "/lac.jpg",
        caption: LAC,
        edge: "torn",
        tornSide: "left",
      });
      expect(figure.getAttribute("data-torn-side")).toBe("left");
      const clip = paper?.style.clipPath ?? "";
      expect(edgePoints(clip, "left").length).toBeGreaterThan(40);
      // Les côtés nets ne posent que leur angle d'arrivée.
      expect(edgePoints(clip, "top")).toEqual([[100, 0]]);
      expect(clip).toContain("calc(100% - 0px) 100%");
      expect(clip).toContain("0% calc(100% - 0px)");
    });

    it("laisse la frange entre les deux déchirures : l'encre part plus loin que le papier", () => {
      for (const edgeLevel of ["light", "heavy"] as const) {
        const { paper, plate, fibres } = photo({
          image: "/lac.jpg",
          caption: LAC,
          edge: "torn",
          tornSide: "top",
          edgeLevel,
        });
        const papier = edgePoints(paper?.style.clipPath ?? "", "top");
        const encre = edgePoints(plate?.style.clipPath ?? "", "top");
        expect(encre.length).toBeGreaterThan(20);
        for (const [u, d] of encre) expect(d).toBeGreaterThan(depthAt(papier, u));
        // Les fibres ne vivent que dans la frange, et restent décoratives.
        expect(fibres?.style.clipPath).toMatch(/^polygon\(/);
        expect(fibres?.getAttribute("aria-hidden")).toBe("true");
      }
    });

    it("mord plus profond et frange plus large en heavy", () => {
      const morsure = (edgeLevel: "light" | "heavy") => {
        const { plate } = photo({ caption: LAC, edge: "torn", tornSide: "top", edgeLevel });
        return Math.max(...edgePoints(plate?.style.clipPath ?? "", "top").map(([, d]) => d));
      };
      expect(morsure("heavy")).toBeGreaterThan(morsure("light"));
    });
  });

  describe("carte postale", () => {
    it("n'imprime sa légende que sur une carte postale", () => {
      const sans = photo({ image: "/lac.jpg", postcardCaption: "HÀ NỘI — Le lac Hoàn Kiếm" });
      expect(sans.printed).toBeNull();
      expect(sans.figure.hasAttribute("data-postcard")).toBe(false);
      expect(sans.figure.textContent).not.toContain("HÀ NỘI");

      const carte = photo({
        image: "/lac.jpg",
        postcard: true,
        postcardCaption: "HÀ NỘI — Le lac Hoàn Kiếm",
      });
      expect(carte.figure.getAttribute("data-postcard")).toBe("light");
      // Vrai texte, lu tel qu'écrit, dans la marge sous l'image.
      expect(carte.printed?.textContent).toBe("HÀ NỘI — Le lac Hoàn Kiếm");
      expect(carte.printed?.getAttribute("aria-hidden")).toBeNull();
      expect(carte.print?.nextElementSibling).toBe(carte.printed);
    });

    it("vieillit en heavy, rousseurs tirées de la graine", () => {
      const rousseurs = (p: PhotoProps) => photo(p).paper?.style.getPropertyValue("--foxing");
      const a = rousseurs({ image: "/lac.jpg", postcard: "heavy", postcardCaption: "HÀ NỘI" });
      expect(a).toMatch(/radial-gradient/);
      expect(a).toBe(
        rousseurs({ image: "/lac.jpg", postcard: "heavy", postcardCaption: "HÀ NỘI" }),
      );
      expect(a).not.toBe(
        rousseurs({ image: "/lac.jpg", postcard: "heavy", postcardCaption: "FÈS" }),
      );
      const heavy = photo({ image: "/lac.jpg", postcard: "heavy", postcardCaption: "HÀ NỘI" });
      expect(heavy.figure.getAttribute("data-postcard")).toBe("heavy");
      expect(heavy.age?.getAttribute("aria-hidden")).toBe("true");
      // Plus de taches sur une carte plus vieille.
      const n = (s = "") => (s.match(/radial-gradient/g) ?? []).length;
      expect(n(a)).toBeGreaterThan(
        n(rousseurs({ image: "/lac.jpg", postcard: true, postcardCaption: "HÀ NỘI" })),
      );
    });

    it("arrachée par le bas, la légende imprimée remonte dans la marge haute", () => {
      const { print, printed } = photo({
        image: "/lac.jpg",
        postcard: true,
        postcardCaption: "HÀ NỘI — Le lac Hoàn Kiếm",
        edge: "torn",
        tornSide: "bottom",
      });
      expect(printed?.nextElementSibling).toBe(print);
    });

    it("se froisse sans gondoler : le carton garde son contour", () => {
      const { figure, paper, crumple } = photo({
        image: "/lac.jpg",
        postcard: true,
        edge: "crumpled",
      });
      expect(figure.getAttribute("data-edge")).toBe("crumpled");
      expect(crumple).toBeTruthy();
      expect(paper?.style.clipPath).toBe("");
    });
  });

  it("dérive ses identifiants de filtre de useId, lisibles dans un url()", () => {
    const { figure, crumple, fibres } = photo({ caption: LAC, edge: "torn" });
    expect(crumple).toBeNull();
    const id = figure.querySelector("filter")?.getAttribute("id") ?? "";
    expect(id).toMatch(/^ph[a-zA-Z0-9]+$/);
    expect(fibres?.style.filter).toBe(`url(#${id})`);
  });
});
