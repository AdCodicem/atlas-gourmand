import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { Stamp, STAMP_SHAPES } from "./Stamp";
import { registerCountryMaps, resolveMotifId } from "./motifs";
import { COUNTRY_MAP_PATHS } from "../../country-maps";

describe("Stamp", () => {
  it("resolves the country's motif automatically", () => {
    const { container } = render(<Stamp countryCode="VN" country="Việt Nam" region="Hanoï" />);
    expect(container.querySelector('[data-motif="pho"]')).toBeTruthy();
  });

  it("falls back to the compass rose for an unknown country", () => {
    expect(resolveMotifId("XA")).toBe("compass");
    const { container } = render(<Stamp countryCode="XA" country="Atlantide" />);
    expect(container.querySelector('[data-motif="compass"]')).toBeTruthy();
  });

  it("accepts an explicit motif from the library", () => {
    const { container } = render(<Stamp countryCode="VN" country="Việt Nam" motif="halong" />);
    expect(container.querySelector('[data-motif="halong"]')).toBeTruthy();
  });

  it("children replaces the illustrated motif", () => {
    const { container } = render(
      <Stamp countryCode="VN" country="Việt Nam">
        <svg data-testid="custom" />
      </Stamp>,
    );
    expect(container.querySelector("[data-motif]")).toBeNull();
    expect(container.querySelector('[data-testid="custom"]')).toBeTruthy();
  });

  it("the custom symbol gets the ink wear, double strike included", () => {
    const marks = (c: Element) =>
      Array.from(c.querySelectorAll("span")).filter(
        (s) => s.firstElementChild?.getAttribute("data-testid") === "custom",
      );
    const sym = <svg data-testid="custom" />;
    const { container } = render(
      <Stamp countryCode="VN" country="Việt Nam">
        {sym}
      </Stamp>,
    );
    expect(marks(container)).toHaveLength(1);
    expect(marks(container)[0].getAttribute("style")).toContain(`filter: url("#`);
    const { container: heavy } = render(
      <Stamp countryCode="VN" country="Việt Nam" worn="heavy">
        {sym}
      </Stamp>,
    );
    expect(heavy.querySelectorAll("filter")).toHaveLength(4); // stamp + symbol, ink + ghost
    expect(marks(heavy)).toHaveLength(2);
    expect(marks(heavy).every((m) => m.getAttribute("style")?.includes('filter: url("#'))).toBe(
      true,
    );
    const { container: clean } = render(
      <Stamp countryCode="VN" country="Việt Nam" worn={false}>
        {sym}
      </Stamp>,
    );
    expect(clean.querySelectorAll("filter")).toHaveLength(0);
    expect(marks(clean)[0].getAttribute("style")).not.toContain("filter");
  });

  it("every shape renders a motif and never the site's name", () => {
    for (const shape of STAMP_SHAPES) {
      const { container, unmount } = render(
        <Stamp shape={shape} countryCode="MA" country="Maroc" region="Fès" />,
      );
      expect(container.querySelector("[data-motif]"), shape).toBeTruthy();
      expect(container.textContent).not.toMatch(/atlas/i);
      unmount();
    }
  });

  it("a country with no drawn motif gets its registered map silhouette", () => {
    registerCountryMaps({ zz: "M10 10L90 10L50 90Z" });
    expect(Object.keys(COUNTRY_MAP_PATHS).length).toBeGreaterThan(200);
    expect(COUNTRY_MAP_PATHS.fr).toMatch(/^M/);
    const { container } = render(<Stamp countryCode="BR" country="Brésil" region="Bahia" />);
    expect(container.querySelector('[data-motif="country-map"]')).toBeTruthy();
    // the hand-drawn motif keeps priority over the map
    const { container: vn } = render(<Stamp countryCode="VN" country="Việt Nam" />);
    expect(vn.querySelector('[data-motif="pho"]')).toBeTruthy();
    // and the code is case-insensitive
    const { container: raw } = render(<Stamp countryCode="zz" country="Zédland" />);
    expect(raw.querySelector('[data-motif="country-map"]')).toBeTruthy();
  });

  it("wear is a two-level SVG filter that can be turned off", () => {
    const { container } = render(<Stamp countryCode="MA" country="Maroc" region="Fès" />);
    expect(container.querySelectorAll("filter")).toHaveLength(1);
    expect(container.querySelectorAll("use")).toHaveLength(1);
    const { container: heavy } = render(
      <Stamp countryCode="MA" country="Maroc" region="Fès" worn="heavy" />,
    );
    expect(heavy.querySelectorAll("filter")).toHaveLength(2);
    expect(heavy.querySelectorAll("use")).toHaveLength(2); // ghost strike behind
    const { container: clean } = render(
      <Stamp countryCode="MA" country="Maroc" region="Fès" worn={false} />,
    );
    expect(clean.querySelector("filter")).toBeNull();
  });

  it("wear is deterministic: stable seed per country/region, different between countries", () => {
    const seedOf = (c: Element) => c.querySelector("[seed]")?.getAttribute("seed");
    const a = render(<Stamp countryCode="MA" country="Maroc" region="Fès" />).container;
    const a2 = render(<Stamp countryCode="MA" country="Maroc" region="Fès" />).container;
    const b = render(<Stamp countryCode="JP" country="Japon" region="Tōkyō" />).container;
    expect(seedOf(a)).toBeTruthy();
    expect(seedOf(a2)).toBe(seedOf(a));
    expect(seedOf(b)).not.toBe(seedOf(a));
  });

  it("each ink points to its --visa-* token", () => {
    for (const ink of ["sepia", "teal", "rust", "black", "bordeaux"] as const) {
      const { container, unmount } = render(<Stamp countryCode="MA" country="Maroc" ink={ink} />);
      expect(container.querySelector("span")?.getAttribute("style"), ink).toContain(
        `--visa-${ink}`,
      );
      unmount();
    }
  });

  it("the fictional code derives from the country and region and can be hidden", () => {
    const { container } = render(
      <Stamp shape="hex" countryCode="VN" country="Việt Nam" region="Hanoï" />,
    );
    expect(container.textContent).toContain("HAN · VN");
    const { container: noCode } = render(
      <Stamp shape="hex" countryCode="VN" country="Việt Nam" region="Hanoï" code="" />,
    );
    expect(noCode.textContent).not.toContain("· VN");
  });
});
