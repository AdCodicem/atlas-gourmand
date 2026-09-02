import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { Stamp, STAMP_SHAPES } from "./Stamp";
import { registerCountryMaps, resolveMotifId } from "./motifs";
import { COUNTRY_MAP_PATHS } from "../../country-maps";

describe("Stamp", () => {
  it("résout le motif du pays automatiquement", () => {
    const { container } = render(<Stamp country="Việt Nam" region="Hanoï" />);
    expect(container.querySelector('[data-motif="pho"]')).toBeTruthy();
  });

  it("retombe sur la rose des vents pour un pays inconnu", () => {
    expect(resolveMotifId("Atlantide")).toBe("boussole");
    const { container } = render(<Stamp country="Atlantide" />);
    expect(container.querySelector('[data-motif="boussole"]')).toBeTruthy();
  });

  it("accepte un motif explicite de la bibliothèque", () => {
    const { container } = render(<Stamp country="Việt Nam" motif="halong" />);
    expect(container.querySelector('[data-motif="halong"]')).toBeTruthy();
  });

  it("children remplace le motif illustré", () => {
    const { container } = render(
      <Stamp country="Việt Nam">
        <svg data-testid="custom" />
      </Stamp>,
    );
    expect(container.querySelector("[data-motif]")).toBeNull();
    expect(container.querySelector('[data-testid="custom"]')).toBeTruthy();
  });

  it("le symbole custom reçoit l'usure d'encre, double frappe comprise", () => {
    const marks = (c: Element) =>
      Array.from(c.querySelectorAll("span")).filter(
        (s) => s.firstElementChild?.getAttribute("data-testid") === "custom",
      );
    const sym = <svg data-testid="custom" />;
    const { container } = render(<Stamp country="Việt Nam">{sym}</Stamp>);
    expect(marks(container)).toHaveLength(1);
    expect(marks(container)[0].getAttribute("style")).toContain(`filter: url(#`);
    const { container: heavy } = render(
      <Stamp country="Việt Nam" worn="heavy">
        {sym}
      </Stamp>,
    );
    expect(heavy.querySelectorAll("filter")).toHaveLength(4); // tampon + symbole, encre + fantôme
    expect(marks(heavy)).toHaveLength(2);
    expect(marks(heavy).every((m) => m.getAttribute("style")?.includes("filter: url(#"))).toBe(
      true,
    );
    const { container: net } = render(
      <Stamp country="Việt Nam" worn={false}>
        {sym}
      </Stamp>,
    );
    expect(net.querySelectorAll("filter")).toHaveLength(0);
    expect(marks(net)[0].getAttribute("style")).not.toContain("filter");
  });

  it("chaque forme rend un motif et jamais le nom du site", () => {
    for (const shape of STAMP_SHAPES) {
      const { container, unmount } = render(<Stamp shape={shape} country="Maroc" region="Fès" />);
      expect(container.querySelector("[data-motif]"), shape).toBeTruthy();
      expect(container.textContent).not.toMatch(/atlas/i);
      unmount();
    }
  });

  it("un pays sans motif dessiné reçoit sa silhouette de carte enregistrée", () => {
    registerCountryMaps({ zz: "M10 10L90 10L50 90Z" });
    expect(Object.keys(COUNTRY_MAP_PATHS).length).toBeGreaterThan(200);
    expect(COUNTRY_MAP_PATHS.fr).toMatch(/^M/);
    const { container } = render(<Stamp country="Brésil" region="Bahia" />);
    expect(container.querySelector('[data-motif="carte-monde"]')).toBeTruthy();
    // le motif dessiné main garde la priorité sur la carte
    const { container: vn } = render(<Stamp country="Việt Nam" />);
    expect(vn.querySelector('[data-motif="pho"]')).toBeTruthy();
    // et le code ISO2 brut est accepté
    const { container: raw } = render(<Stamp country="zz" />);
    expect(raw.querySelector('[data-motif="carte-monde"]')).toBeTruthy();
  });

  it("l'usure est un filtre SVG à deux niveaux, désactivable", () => {
    const { container } = render(<Stamp country="Maroc" region="Fès" />);
    expect(container.querySelectorAll("filter")).toHaveLength(1);
    expect(container.querySelectorAll("use")).toHaveLength(1);
    const { container: heavy } = render(<Stamp country="Maroc" region="Fès" worn="heavy" />);
    expect(heavy.querySelectorAll("filter")).toHaveLength(2);
    expect(heavy.querySelectorAll("use")).toHaveLength(2); // frappe fantôme derrière
    const { container: net } = render(<Stamp country="Maroc" region="Fès" worn={false} />);
    expect(net.querySelector("filter")).toBeNull();
  });

  it("l'usure est déterministe : graine stable par pays/région, différente entre pays", () => {
    const seedOf = (c: Element) => c.querySelector("[seed]")?.getAttribute("seed");
    const a = render(<Stamp country="Maroc" region="Fès" />).container;
    const a2 = render(<Stamp country="Maroc" region="Fès" />).container;
    const b = render(<Stamp country="Japon" region="Tōkyō" />).container;
    expect(seedOf(a)).toBeTruthy();
    expect(seedOf(a2)).toBe(seedOf(a));
    expect(seedOf(b)).not.toBe(seedOf(a));
  });

  it("chaque encre pointe vers son token --visa-*", () => {
    for (const ink of ["sepia", "teal", "rust", "black", "bordeaux"] as const) {
      const { container, unmount } = render(<Stamp country="Maroc" ink={ink} />);
      expect(container.querySelector("span")?.getAttribute("style"), ink).toContain(
        `--visa-${ink}`,
      );
      unmount();
    }
  });

  it("le code fictif se dérive du pays et de la région et peut être masqué", () => {
    const { container } = render(<Stamp shape="hex" country="Việt Nam" region="Hanoï" />);
    expect(container.textContent).toContain("HAN · VN");
    const { container: sans } = render(
      <Stamp shape="hex" country="Việt Nam" region="Hanoï" code="" />,
    );
    expect(sans.textContent).not.toContain("· VN");
  });
});
