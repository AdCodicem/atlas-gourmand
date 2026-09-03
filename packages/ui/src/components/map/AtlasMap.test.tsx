import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AtlasMap, type AtlasView, type MapPlace } from "./AtlasMap";
import { registerWorldMap } from "./geo";
import { countryInk } from "./sheet";
import { WORLD_COUNTRIES } from "../../world-map";

registerWorldMap(WORLD_COUNTRIES);

const places: MapPlace[] = [
  { id: "pho", label: "Phở bò", lat: 21.03, lon: 105.85, country: "Việt Nam", region: "Hanoï" },
  { id: "buncha", label: "Bún chả", lat: 21.02, lon: 105.84, country: "Việt Nam", region: "Hanoï" },
  {
    id: "banhmi",
    label: "Bánh mì",
    lat: 10.78,
    lon: 106.7,
    country: "Việt Nam",
    region: "Hồ Chí Minh-Ville",
  },
  {
    id: "mole",
    label: "Mole poblano",
    lat: 19.04,
    lon: -98.2,
    country: "Mexique",
    region: "Puebla",
  },
];

describe("AtlasMap", () => {
  it("épingle un pays par recette au niveau du monde, pas une recette", () => {
    render(<AtlasMap places={places} />);
    // Trois recettes vietnamiennes, une seule punaise — et c'est le pays qui
    // est nommé, puisque c'est lui qu'un clic ouvrira.
    expect(screen.getByText("Việt Nam")).toBeInTheDocument();
    expect(screen.getByText("+2")).toBeInTheDocument();
    expect(screen.queryByText("Phở bò")).not.toBeInTheDocument();
  });

  it("garde la graphie du carnet, jamais celle du jeu de données", () => {
    render(<AtlasMap places={places} />);
    // Natural Earth écrit « Viêt Nam » ; le contenu écrit « Việt Nam ».
    expect(screen.getByText("Việt Nam")).toBeInTheDocument();
    expect(screen.queryByText("Viêt Nam")).not.toBeInTheDocument();
  });

  it("descend d'un cran à chaque clic, jusqu'à choisir la recette", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<AtlasMap places={places} onSelectPlace={onSelect} />);

    await user.click(screen.getByRole("button", { name: /Việt Nam, 3 recettes/ }));
    expect(screen.getByText("Asie")).toBeInTheDocument(); // fil d'Ariane

    await user.click(screen.getByRole("button", { name: /Việt Nam, 3 recettes/ }));
    expect(screen.getByText("Hanoï")).toBeInTheDocument(); // les régions du pays

    await user.click(screen.getByRole("button", { name: /Hanoï, 2 recettes/ }));
    expect(screen.getByText("Phở bò")).toBeInTheDocument(); // les recettes de la région
    expect(onSelect).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: /Phở bò/ }));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: "pho" }));
  });

  it("le fil d'Ariane remonte les crans franchis", async () => {
    const user = userEvent.setup();
    render(
      <AtlasMap
        places={places}
        defaultView={{ level: "region", continent: "asia", country: "Việt Nam", region: "Hanoï" }}
      />,
    );
    expect(screen.getByText("Phở bò")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Monde" }));
    expect(screen.getByText("Mexique")).toBeInTheDocument();
  });

  it("en mode contrôlé, la vue ne bouge que si l'écran la fait bouger", async () => {
    const user = userEvent.setup();
    const onViewChange = vi.fn();
    const view: AtlasView = { level: "world" };
    render(<AtlasMap places={places} view={view} onViewChange={onViewChange} />);

    await user.click(screen.getByRole("button", { name: /Việt Nam, 3 recettes/ }));
    expect(onViewChange).toHaveBeenCalledWith({ level: "continent", continent: "asia" });
    // La carte n'a pas navigué toute seule : elle montre toujours le monde.
    expect(screen.getByText("Mexique")).toBeInTheDocument();
  });

  it("ne montre que le continent demandé", () => {
    render(<AtlasMap places={places} defaultView={{ level: "continent", continent: "asia" }} />);
    expect(screen.getByText("Việt Nam")).toBeInTheDocument();
    expect(screen.queryByText("Mexique")).not.toBeInTheDocument();
  });

  it("compte les recettes que le cadre n'a pas prises", () => {
    render(<AtlasMap places={places} maxPins={1} />);
    // Une seule épingle affichée sur deux pays : la recette mexicaine manque.
    expect(screen.getByText(/1 autre recette/)).toBeInTheDocument();
  });

  it("teinte les pays qui portent une recette, et seulement eux", () => {
    const { container } = render(<AtlasMap places={places} />);
    expect(container.querySelectorAll("path[data-visited]")).toHaveLength(2);
  });

  it("wear={false} retire le pli du papier", () => {
    const { container: worn } = render(<AtlasMap places={places} />);
    const { container: clean } = render(<AtlasMap places={places} wear={false} />);
    const fold = (c: HTMLElement) => c.querySelectorAll("span[aria-hidden]").length;
    expect(fold(worn)).toBeGreaterThan(fold(clean));
  });

  it("gradue les bords de la feuille en degrés", () => {
    render(<AtlasMap places={places} />);
    expect(screen.getByText("60°N")).toBeInTheDocument();
    expect(screen.getByText("30°E")).toBeInTheDocument();
  });

  it("plante chaque épingle de travers, toujours du même angle", () => {
    const rot = (c: HTMLElement) =>
      [...c.querySelectorAll("[data-side] g[transform]")].map((g) => g.getAttribute("transform"));
    const { container: a } = render(<AtlasMap places={places} />);
    const { container: b } = render(<AtlasMap places={places} />);
    expect(rot(a)).toEqual(rot(b));
    expect(rot(a).some((t) => !t?.startsWith("rotate(0 "))).toBe(true);
  });

  it("respecte l'angle imposé par la recette", () => {
    const { container } = render(
      <AtlasMap places={[{ ...places[3], angle: 14 }]} defaultView={{ level: "world" }} />,
    );
    expect(container.querySelector('g[transform^="rotate(14 "]')).toBeInTheDocument();
  });

  it("ne tient la photo que là où l'épingle vaut une seule recette", () => {
    const marked = places.map((p) => (p.id === "mole" ? { ...p, photo: true } : p));
    // Au monde, l'épingle mexicaine vaut tout le pays : pas de photo.
    const { container: world } = render(<AtlasMap places={marked} />);
    expect(world.querySelectorAll("[data-photo]")).toHaveLength(0);

    const { container: pays } = render(
      <AtlasMap places={marked} defaultView={{ level: "country", country: "Mexique" }} />,
    );
    expect(pays.querySelectorAll("[data-photo]")).toHaveLength(1);
  });

  it("ne tient pas de photo à une recette qui n'en porte pas", () => {
    const { container } = render(
      <AtlasMap places={places} defaultView={{ level: "country", country: "Mexique" }} />,
    );
    expect(container.querySelectorAll("[data-photo]")).toHaveLength(0);
  });

  it("donne à chaque pays son encre, stable et variée", () => {
    expect(countryInk("vn")).toBe(countryInk("vn"));
    const codes = ["vn", "mx", "ma", "gr", "pe", "jp", "th", "lb", "et", "it", "br", "za"];
    expect(new Set(codes.map(countryInk)).size).toBeGreaterThanOrEqual(4);
  });

  it("les plis sont déterministes : même graine, mêmes plis", () => {
    const pos = (c: HTMLElement) =>
      (c.firstElementChild as HTMLElement).style.getPropertyValue("--fold-2");
    const { container: a } = render(<AtlasMap places={places} seed="carnet" />);
    const { container: b } = render(<AtlasMap places={places} seed="carnet" />);
    const { container: c } = render(<AtlasMap places={places} seed="autre" />);
    expect(pos(a)).toBe(pos(b));
    expect(pos(a)).not.toBe(pos(c));
  });
});
