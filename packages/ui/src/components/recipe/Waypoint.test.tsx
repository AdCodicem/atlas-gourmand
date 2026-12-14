import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nextProvider } from "react-i18next";
import { createUiI18n } from "../../i18n/i18n";
import { Waypoint } from "./Waypoint";
import { pinAngle } from "../map/sheet";
import { outlineSpans, registerWorldMap } from "../map/geo";
import { waypointOutlines, WORLD_COUNTRIES } from "../../world-map";

registerWorldMap(WORLD_COUNTRIES);

const hanoi = {
  place: "Hanoï",
  countryCode: "VN",
  country: "Việt Nam",
  lat: 21.03,
  lon: 105.85,
} as const;

const puebla = { place: "Puebla", countryCode: "MX", lat: 19.04, lon: -98.2 } as const;

describe("Waypoint", () => {
  it("announces the place, the country and the reading", () => {
    render(<Waypoint {...hanoi} />);
    expect(screen.getByText("Hanoï")).toBeInTheDocument();
    expect(screen.getByText("Việt Nam")).toBeInTheDocument();
    expect(screen.getByText("21°02′N 105°51′E")).toBeInTheDocument();
    expect(screen.getByText("D'où ça vient")).toBeInTheDocument();
  });

  it("keeps the journal's spelling, never the dataset's", () => {
    render(<Waypoint {...hanoi} />);
    expect(screen.queryByText("Viêt Nam")).not.toBeInTheDocument();
  });

  it("names the country from the dataset when the content writes no name", () => {
    render(<Waypoint {...hanoi} country={undefined} />);
    expect(screen.getByText("Viêt Nam")).toBeInTheDocument();
  });

  it("stays silent when the eyebrow and the reading are removed", () => {
    render(<Waypoint {...hanoi} eyebrow="" coords={false} />);
    expect(screen.queryByText("D'où ça vient")).not.toBeInTheDocument();
    expect(screen.queryByText(/105°51′E/)).not.toBeInTheDocument();
  });

  it("is a button only if it leads somewhere", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(<Waypoint {...hanoi} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();

    rerender(<Waypoint {...hanoi} onClick={onClick} />);
    await user.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("becomes a link when given a destination", () => {
    render(<Waypoint {...hanoi} href="/map" />);
    expect(screen.getByRole("link")).toHaveAttribute("href", "/map");
  });

  it("carries the handwritten aside under the reading", () => {
    render(<Waypoint {...hanoi} note="rue Bát Đàn, 6 h du matin" />);
    expect(screen.getByText("rue Bát Đàn, 6 h du matin")).toBeInTheDocument();
  });

  it("plants the pin askew, at the same angle for the same place", () => {
    const angle = (c: HTMLElement) =>
      c.querySelector("g[transform^='rotate(']")?.getAttribute("transform");
    const { container: a } = render(<Waypoint {...hanoi} />);
    const { container: b } = render(<Waypoint {...hanoi} />);
    const { container: c } = render(<Waypoint {...hanoi} angle={-11} />);
    expect(angle(a)).toBe(angle(b));
    expect(angle(c)).toContain("rotate(-11 ");
  });

  it("frames wider on the country than on the region", () => {
    // The framing shows in the scale applied to the geography: the wider the
    // window, the less the map is magnified.
    const scale = (c: HTMLElement) =>
      Number(
        /scale\(([\d.]+)\)/.exec((c.querySelector("svg > g") as SVGGElement).style.transform)?.[1],
      );
    const { container: region } = render(<Waypoint {...hanoi} />);
    const { container: country } = render(<Waypoint {...hanoi} frame="country" />);
    expect(scale(country)).toBeLessThan(scale(region));
  });

  it("writes the west with an O in French", () => {
    render(<Waypoint {...puebla} />);
    expect(screen.getByText("19°02′N 98°12′O")).toBeInTheDocument();
  });
});

const inEnglish = (ui: ReactElement) => (
  <I18nextProvider i18n={createUiI18n("en")}>{ui}</I18nextProvider>
);

/** What the vignette draws from its seed: folds, crumple, the pin's lean. */
const randomness = (c: HTMLElement) => ({
  folds: ["--fold-1", "--fold-2", "--fold-3", "--fold-h"].map((v) =>
    (c.firstElementChild as HTMLElement).style.getPropertyValue(v),
  ),
  crumple: [...c.querySelectorAll("feTurbulence")].map((f) => f.getAttribute("seed")),
  pin: c.querySelector("g[transform^='rotate(']")?.getAttribute("transform"),
});

/** The countries a vignette draws, known by their outlines — whole, or not known at all. */
const byOutline = new Map(Object.entries(WORLD_COUNTRIES).map(([cc, c]) => [c.d, cc]));
const drawn = (c: HTMLElement) =>
  [...c.querySelectorAll("svg > g > path[transform]")].map((p) =>
    byOutline.get(p.getAttribute("d")!),
  );

/** The world's x the vignette shows across, read back from its `viewBox` and its camera. */
function across(c: HTMLElement): [number, number] {
  const svg = c.querySelector("svg")!;
  const [vx, , vw] = svg.getAttribute("viewBox")!.split(" ").map(Number);
  const cam = (svg.querySelector("svg > g") as SVGGElement).style.transform;
  const [, tx, scale] = /translate\(([-\d.]+)px, [-\d.]+px\) scale\(([\d.]+)\)/
    .exec(cam)!
    .map(Number);
  return [(vx - tx) / scale, (vx + vw - tx) / scale];
}

describe("Waypoint's geography", () => {
  it("draws only the countries around the place, not the world's", () => {
    const countries = drawn(render(<Waypoint {...hanoi} />).container);
    expect(countries).toEqual(expect.arrayContaining(["vn", "la", "cn", "th", "kh"]));
    for (const far of ["fr", "br", "us", "ma", "jp"]) expect(countries).not.toContain(far);
    expect(countries.length).toBeLessThan(Object.keys(WORLD_COUNTRIES).length / 10);
  });

  it("keeps exactly the countries one of whose rings reaches across the frame", () => {
    for (const place of [hanoi, puebla]) {
      const { container } = render(<Waypoint {...place} />);
      const [x0, x1] = across(container);
      const reaches = (cc: string, margin: number) => {
        const s = outlineSpans(WORLD_COUNTRIES[cc]);
        const [l, r] = [x0 - (x1 - x0) * margin, x1 + (x1 - x0) * margin];
        for (let i = 0; i < s.length; i += 2) if (s[i] <= r && s[i + 1] >= l) return true;
        return false;
      };
      const countries = drawn(container);
      for (const cc of Object.keys(WORLD_COUNTRIES)) {
        // Whatever reaches into the frame is drawn; nothing is drawn beyond a tenth of it.
        if (reaches(cc, 0)) expect(countries, cc).toContain(cc);
        if (!reaches(cc, 0.1)) expect(countries, cc).not.toContain(cc);
      }
    }
  });

  it("keeps what lies above and below: its reading can stretch the vignette taller", () => {
    // Australia and Russia, far from Hanoi but in its longitudes, would show on a vignette its
    // reading stretched tall enough; Fiji, whose rings sit at both edges of the map, never would.
    const countries = drawn(render(<Waypoint {...hanoi} />).container);
    expect(countries).toEqual(expect.arrayContaining(["au", "ru", "id"]));
    expect(countries).not.toContain("fj");
  });

  it("draws a country whole, from the one of its territories the frame reaches", () => {
    const { container } = render(
      <Waypoint place="Cayenne" countryCode="FR" country="France" lat={4.93} lon={-52.33} />,
    );
    // French Guiana is France's: the whole of France is drawn, mainland included.
    expect(drawn(container)).toContain("fr");
    expect(drawn(container)).not.toContain("de");
  });

  it("hands a page the outlines it draws, from which it draws the same (`waypointOutlines`)", () => {
    for (const place of [hanoi, puebla]) {
      const outlines = waypointOutlines(place);
      const { container } = render(<Waypoint {...place} />);
      expect(Object.keys(outlines)).toEqual(drawn(container));
      // As a page carries them: through its data.
      const given = JSON.parse(JSON.stringify(outlines)) as typeof outlines;
      const again = render(<Waypoint {...place} outlines={given} />).container;
      // The map itself — its frame, its countries, its graticule; the ids `useId` counts aside.
      const map = (c: HTMLElement) => c.querySelector("svg")!.outerHTML.replace(/<defs>.*/s, "");
      expect(map(again)).toBe(map(container));
    }
  });

  it("draws the same countries in every language", () => {
    const fr = drawn(render(<Waypoint {...puebla} country="Mexique" />).container);
    const en = drawn(render(inEnglish(<Waypoint {...puebla} country="Mexico" />)).container);
    expect(en).toEqual(fr);
  });
});

describe("Waypoint in English", () => {
  it("announces the place and the reading in English", () => {
    render(inEnglish(<Waypoint {...hanoi} place="Hanoi" />));
    expect(screen.getByText("Where it comes from")).toBeInTheDocument();
    expect(screen.getByText("21°02′N 105°51′E")).toBeInTheDocument();
    expect(screen.getByText("Việt Nam")).toBeInTheDocument();
  });

  it("writes the west with a W", () => {
    render(inEnglish(<Waypoint {...puebla} country="Mexico" />));
    expect(screen.getByText("19°02′N 98°12′W")).toBeInTheDocument();
  });

  it("names the country from CLDR when the content writes no name", () => {
    render(inEnglish(<Waypoint {...hanoi} country={undefined} />));
    expect(screen.getByText("Vietnam")).toBeInTheDocument();
  });

  it("grows the same paper and pin from the same seed in both languages", () => {
    const fr = render(<Waypoint {...puebla} country="Mexique" seed="mole-poblano" />).container;
    const en = render(
      inEnglish(<Waypoint {...puebla} country="Mexico" seed="mole-poblano" />),
    ).container;
    expect(randomness(en)).toEqual(randomness(fr));
    expect(randomness(fr).crumple.length).toBeGreaterThan(0);
  });

  it("leans the pin as the recipe's own pin leans on the world map", () => {
    const { container } = render(<Waypoint {...hanoi} seed="pho-bo" />);
    expect(randomness(container).pin).toBe(`rotate(${pinAngle("pho-bo")} 9 23.3)`);
  });
});
