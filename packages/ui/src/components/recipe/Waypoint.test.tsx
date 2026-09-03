import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Waypoint } from "./Waypoint";
import { registerWorldMap } from "../map/geo";
import { WORLD_COUNTRIES } from "../../world-map";

registerWorldMap(WORLD_COUNTRIES);

const hanoi = { place: "Hanoï", country: "Việt Nam", lat: 21.03, lon: 105.85 } as const;

describe("Waypoint", () => {
  it("annonce le lieu, le pays et le relevé", () => {
    render(<Waypoint {...hanoi} />);
    expect(screen.getByText("Hanoï")).toBeInTheDocument();
    expect(screen.getByText("Việt Nam")).toBeInTheDocument();
    expect(screen.getByText("21°02′N 105°51′E")).toBeInTheDocument();
    expect(screen.getByText("D'où ça vient")).toBeInTheDocument();
  });

  it("garde la graphie du carnet, jamais celle du jeu de données", () => {
    render(<Waypoint {...hanoi} />);
    expect(screen.queryByText("Viêt Nam")).not.toBeInTheDocument();
  });

  it("nomme le pays à partir du jeu de données quand on lui donne un code", () => {
    render(<Waypoint {...hanoi} country="VN" />);
    expect(screen.getByText("Viêt Nam")).toBeInTheDocument();
  });

  it("se tait quand on lui retire le sur-titre et le relevé", () => {
    render(<Waypoint {...hanoi} eyebrow="" coords={false} />);
    expect(screen.queryByText("D'où ça vient")).not.toBeInTheDocument();
    expect(screen.queryByText(/105°51′E/)).not.toBeInTheDocument();
  });

  it("n'est un bouton que s'il mène quelque part", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(<Waypoint {...hanoi} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();

    rerender(<Waypoint {...hanoi} onClick={onClick} />);
    await user.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("devient un lien quand on lui donne une destination", () => {
    render(<Waypoint {...hanoi} href="/carte" />);
    expect(screen.getByRole("link")).toHaveAttribute("href", "/carte");
  });

  it("porte l'aparté manuscrit sous le relevé", () => {
    render(<Waypoint {...hanoi} note="rue Bát Đàn, 6 h du matin" />);
    expect(screen.getByText("rue Bát Đàn, 6 h du matin")).toBeInTheDocument();
  });

  it("plante l'épingle de travers, du même angle pour un même lieu", () => {
    const angle = (c: HTMLElement) =>
      c.querySelector("g[transform^='rotate(']")?.getAttribute("transform");
    const { container: a } = render(<Waypoint {...hanoi} />);
    const { container: b } = render(<Waypoint {...hanoi} />);
    const { container: c } = render(<Waypoint {...hanoi} angle={-11} />);
    expect(angle(a)).toBe(angle(b));
    expect(angle(c)).toContain("rotate(-11 ");
  });

  it("cadre plus large sur le pays que sur la région", () => {
    // Le cadrage se lit dans l'échelle appliquée à la géographie : plus la
    // fenêtre est large, moins la carte est agrandie.
    const scale = (c: HTMLElement) =>
      Number(
        /scale\(([\d.]+)\)/.exec((c.querySelector("svg > g") as SVGGElement).style.transform)?.[1],
      );
    const { container: region } = render(<Waypoint {...hanoi} />);
    const { container: country } = render(<Waypoint {...hanoi} frame="country" />);
    expect(scale(country)).toBeLessThan(scale(region));
  });
});
