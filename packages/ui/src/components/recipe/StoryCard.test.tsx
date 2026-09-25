import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { StoryCard } from "./StoryCard";

const RECIT = "J'ai goûté ce phở un matin de brume, rue Bát Đàn.";

describe("StoryCard", () => {
  it("titre « Carnet de route » par défaut, récit dans la zone réglée", () => {
    const { getByText } = render(<StoryCard>{RECIT}</StoryCard>);
    expect(getByText("Carnet de route").tagName).toBe("H3");
    const recit = getByText(RECIT);
    expect(recit.className).toMatch(/body/);
    // Le récit se cale sur les filets : c'est la zone réglée qui les porte.
    expect(recit.parentElement?.className).toMatch(/ruled/);
  });

  it("ne signe que si le lieu est donné, précédé du tiret", () => {
    const { queryByText } = render(<StoryCard>{RECIT}</StoryCard>);
    expect(queryByText(/^—/)).toBeNull();
    const { getByText } = render(<StoryCard place="Hà Nội, mars 2026">{RECIT}</StoryCard>);
    expect(getByText("— Hà Nội, mars 2026")).toBeTruthy();
  });

  it("écrit le récit à la main par défaut, en sérif sur demande", () => {
    const cls = (c: Element) => c.querySelector("p")?.className ?? "";
    expect(cls(render(<StoryCard>{RECIT}</StoryCard>).container)).toMatch(/hand/);
    const serif = render(<StoryCard hand={false}>{RECIT}</StoryCard>).container;
    expect(cls(serif)).toMatch(/serif/);
    expect(cls(serif)).not.toMatch(/hand/);
  });

  it("froisse et incline de façon déterministe, d'après le titre et le lieu", () => {
    const empreinte = (c: Element) => ({
      graine: c.querySelector("feTurbulence")?.getAttribute("seed"),
      angle: c.querySelector("aside")?.getAttribute("style"),
    });
    const a = render(<StoryCard place="Hà Nội">{RECIT}</StoryCard>).container;
    const b = render(<StoryCard place="Hà Nội">{RECIT}</StoryCard>).container;
    const c = render(<StoryCard place="Fès">{RECIT}</StoryCard>).container;
    expect(empreinte(a)).toEqual(empreinte(b));
    expect(empreinte(a)).not.toEqual(empreinte(c));
    expect(empreinte(a).angle).toMatch(/rotate\(-?\d(\.\d)?deg\)/);
  });

  it("découpe la feuille en bord déchiré, plus mordu à gauche", () => {
    const decoupe = (place: string) =>
      (
        render(<StoryCard place={place}>{RECIT}</StoryCard>).container.querySelector(
          "aside > div > div",
        ) as HTMLElement
      ).style.clipPath;

    const d = decoupe("Hà Nội");
    expect(d).toBe(decoupe("Hà Nội")); // même note, même déchirure
    expect(d).not.toBe(decoupe("Fès"));

    // Bord haut : « x% Ypx ». Bord gauche : « Xpx y% » — c'est par là que la
    // page a quitté le carnet, elle y mord donc plus profond.
    const morsures = (re: RegExp) =>
      [...d.matchAll(re)].map((m) => Number(m[1])).filter((n) => !Number.isNaN(n));
    const haut = morsures(/[\d.]+% ([\d.]+)px/g);
    const gauche = morsures(/(?:^|, )([\d.]+)px [\d.]+%/g);
    expect(haut.length).toBeGreaterThan(10);
    expect(gauche.length).toBeGreaterThan(5);
    expect(Math.max(...haut)).toBeLessThanOrEqual(3);
    expect(Math.max(...gauche)).toBeGreaterThan(3);
  });

  it("laisse dépasser un `tilt` explicite, `0` posant la feuille droite", () => {
    const incline = render(<StoryCard tilt={-3}>{RECIT}</StoryCard>).container;
    expect(incline.querySelector("aside")?.getAttribute("style")).toContain("rotate(-3deg)");
    const droit = render(<StoryCard tilt={0}>{RECIT}</StoryCard>).container;
    expect(droit.querySelector("aside")?.getAttribute("style") ?? "").not.toContain("rotate");
  });

  it("froisse « light » par défaut, « heavy » plus creusé, rien du tout si false", () => {
    const light = render(<StoryCard>{RECIT}</StoryCard>).container;
    const heavy = render(<StoryCard crumple="heavy">{RECIT}</StoryCard>).container;
    const lisse = render(<StoryCard crumple={false}>{RECIT}</StoryCard>).container;

    const octaves = (c: Element) => c.querySelector("feTurbulence")?.getAttribute("numOctaves");
    expect(Number(octaves(heavy))).toBeGreaterThan(Number(octaves(light)));
    expect(lisse.querySelector("filter")).toBeNull();
    expect(lisse.querySelector("[aria-hidden='true']")).toBeNull();
  });

  it("réfère le filtre par un identifiant valable en CSS", () => {
    const { container } = render(<StoryCard>{RECIT}</StoryCard>);
    const id = container.querySelector("filter")?.getAttribute("id") ?? "";
    expect(id).toMatch(/^sc[a-zA-Z0-9]+$/);
    expect(container.innerHTML).toContain(`url(#${id})`);
  });

  it("ne pose aucune fixation par défaut, le scotch en haut sinon", () => {
    expect(
      render(<StoryCard>{RECIT}</StoryCard>).container.querySelector("[data-attach]"),
    ).toBeNull();
    const { container } = render(<StoryCard attach="tape">{RECIT}</StoryCard>);
    const tape = container.querySelector('[data-attach="tape"]');
    expect(tape?.getAttribute("data-at")).toBe("top");
    // Hors de la feuille découpée, sinon la déchirure la rognerait.
    expect(tape?.parentElement?.tagName).toBe("ASIDE");
    expect(tape?.getAttribute("aria-hidden")).toBe("true");
  });

  it("se laisse pincer d'un trombone, debout en haut à gauche, hors de la feuille découpée", () => {
    const { container } = render(<StoryCard attach="paperclip">{RECIT}</StoryCard>);
    const clip = container.querySelector('[data-attach="paperclip"]');
    expect(clip?.getAttribute("data-at")).toBe("top-left");
    const deg = Number(/rotate\((-?[\d.]+)deg\)/.exec(clip?.getAttribute("style") ?? "")?.[1]);
    expect(Math.abs(deg)).toBeLessThanOrEqual(2.5);
    expect(clip?.parentElement?.tagName).toBe("ASIDE");
    expect(clip?.getAttribute("aria-hidden")).toBe("true");
  });
});
