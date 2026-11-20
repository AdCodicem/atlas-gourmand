import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nextProvider } from "react-i18next";
import { createUiI18n } from "../../i18n/i18n";
import { Waypoint } from "./Waypoint";
import { pinAngle } from "../map/sheet";
import { registerWorldMap } from "../map/geo";
import { WORLD_COUNTRIES } from "../../world-map";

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
