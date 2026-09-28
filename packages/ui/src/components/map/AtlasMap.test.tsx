import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AtlasMap, type AtlasView, type MapPlace } from "./AtlasMap";
import { registerWorldMap } from "./geo";
import { countryInk } from "./sheet";
import { WORLD_COUNTRIES } from "../../world-map";

registerWorldMap(WORLD_COUNTRIES);

const places: MapPlace[] = [
  {
    id: "pho-bo",
    label: "Phở bò",
    lat: 21.03,
    lon: 105.85,
    countryCode: "VN",
    country: "Việt Nam",
    region: "Hanoï",
  },
  {
    id: "bun-cha",
    label: "Bún chả",
    lat: 21.02,
    lon: 105.84,
    countryCode: "VN",
    country: "Việt Nam",
    region: "Hanoï",
  },
  {
    id: "banh-mi",
    label: "Bánh mì",
    lat: 10.78,
    lon: 106.7,
    countryCode: "VN",
    country: "Việt Nam",
    region: "Hồ Chí Minh-Ville",
  },
  {
    id: "mole-poblano",
    label: "Mole poblano",
    lat: 19.04,
    lon: -98.2,
    countryCode: "MX",
    country: "Mexique",
    region: "Puebla",
  },
];

describe("AtlasMap", () => {
  it("pins countries, not recipes, at world level", () => {
    render(<AtlasMap places={places} />);
    // Three Vietnamese recipes, a single pushpin — and it's the country that
    // is named, since that's what a click will open.
    expect(screen.getByText("Việt Nam")).toBeInTheDocument();
    expect(screen.getByText("+2")).toBeInTheDocument();
    expect(screen.queryByText("Phở bò")).not.toBeInTheDocument();
  });

  it("keeps the journal's spelling, never the dataset's", () => {
    render(<AtlasMap places={places} />);
    // Natural Earth writes « Viêt Nam »; the content writes « Việt Nam ».
    expect(screen.getByText("Việt Nam")).toBeInTheDocument();
    expect(screen.queryByText("Viêt Nam")).not.toBeInTheDocument();
  });

  it("names a country from the dataset when no recipe writes its name", () => {
    render(<AtlasMap places={[{ ...places[3], country: undefined }]} />);
    expect(screen.getByText("Mexique")).toBeInTheDocument();
  });

  it("goes down one rung per click, until it picks the recipe", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<AtlasMap places={places} onSelectPlace={onSelect} />);

    await user.click(screen.getByRole("button", { name: /Việt Nam, 3 recettes/ }));
    expect(screen.getByText("Asie")).toBeInTheDocument(); // breadcrumb

    await user.click(screen.getByRole("button", { name: /Việt Nam, 3 recettes/ }));
    expect(screen.getByText("Hanoï")).toBeInTheDocument(); // the country's regions

    await user.click(screen.getByRole("button", { name: /Hanoï, 2 recettes/ }));
    expect(screen.getByText("Phở bò")).toBeInTheDocument(); // the region's recipes
    expect(onSelect).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: /Phở bò/ }));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: "pho-bo" }));
  });

  it("the breadcrumb climbs back up the rungs passed", async () => {
    const user = userEvent.setup();
    render(
      <AtlasMap
        places={places}
        defaultView={{ level: "region", continent: "asia", countryCode: "VN", region: "Hanoï" }}
      />,
    );
    expect(screen.getByText("Phở bò")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Monde" }));
    expect(screen.getByText("Mexique")).toBeInTheDocument();
  });

  it("in controlled mode, the view only moves if the screen moves it", async () => {
    const user = userEvent.setup();
    const onViewChange = vi.fn();
    const view: AtlasView = { level: "world" };
    render(<AtlasMap places={places} view={view} onViewChange={onViewChange} />);

    await user.click(screen.getByRole("button", { name: /Việt Nam, 3 recettes/ }));
    expect(onViewChange).toHaveBeenCalledWith({ level: "continent", continent: "asia" });
    // The map didn't navigate on its own: it still shows the world.
    expect(screen.getByText("Mexique")).toBeInTheDocument();
  });

  it("shows only the requested continent", () => {
    render(<AtlasMap places={places} defaultView={{ level: "continent", continent: "asia" }} />);
    expect(screen.getByText("Việt Nam")).toBeInTheDocument();
    expect(screen.queryByText("Mexique")).not.toBeInTheDocument();
  });

  it("counts the recipes the frame left out", () => {
    render(<AtlasMap places={places} maxPins={1} />);
    // A single pin shown for two countries: the Mexican recipe is missing.
    expect(screen.getByText(/1 autre recette/)).toBeInTheDocument();
  });

  it("tints the countries that carry a recipe, and only those", () => {
    const { container } = render(<AtlasMap places={places} />);
    expect(container.querySelectorAll("path[data-visited]")).toHaveLength(2);
  });

  it("wear={false} removes the paper's fold", () => {
    const { container: worn } = render(<AtlasMap places={places} />);
    const { container: clean } = render(<AtlasMap places={places} wear={false} />);
    const fold = (c: HTMLElement) => c.querySelectorAll("span[aria-hidden]").length;
    expect(fold(worn)).toBeGreaterThan(fold(clean));
  });

  it("graduates the edges of the sheet in degrees", () => {
    render(<AtlasMap places={places} />);
    expect(screen.getByText("60°N")).toBeInTheDocument();
    expect(screen.getByText("30°E")).toBeInTheDocument();
  });

  it("plants each pin crooked, always at the same angle", () => {
    const rot = (c: HTMLElement) =>
      [...c.querySelectorAll("[data-side] g[transform]")].map((g) => g.getAttribute("transform"));
    const { container: a } = render(<AtlasMap places={places} />);
    const { container: b } = render(<AtlasMap places={places} />);
    expect(rot(a)).toEqual(rot(b));
    expect(rot(a).some((t) => !t?.startsWith("rotate(0 "))).toBe(true);
  });

  it("honors the angle set by the recipe", () => {
    const { container } = render(
      <AtlasMap places={[{ ...places[3], angle: 14 }]} defaultView={{ level: "world" }} />,
    );
    expect(container.querySelector('g[transform^="rotate(14 "]')).toBeInTheDocument();
  });

  it("holds the photo only where the pin stands for a single recipe", () => {
    const marked = places.map((p) => (p.id === "mole-poblano" ? { ...p, photo: true } : p));
    // At world level, the Mexican pin stands for the whole country: no photo.
    const { container: world } = render(<AtlasMap places={marked} />);
    expect(world.querySelectorAll("[data-photo]")).toHaveLength(0);

    const { container: country } = render(
      <AtlasMap places={marked} defaultView={{ level: "country", countryCode: "MX" }} />,
    );
    expect(country.querySelectorAll("[data-photo]")).toHaveLength(1);
  });

  it("holds no photo for a recipe that has none", () => {
    const { container } = render(
      <AtlasMap places={places} defaultView={{ level: "country", countryCode: "MX" }} />,
    );
    expect(container.querySelectorAll("[data-photo]")).toHaveLength(0);
  });

  it("gives each country its ink, stable and varied", () => {
    expect(countryInk("vn")).toBe(countryInk("vn"));
    const codes = ["vn", "mx", "ma", "gr", "pe", "jp", "th", "lb", "et", "it", "br", "za"];
    expect(new Set(codes.map(countryInk)).size).toBeGreaterThanOrEqual(4);
  });

  it("folds are deterministic: same seed, same folds", () => {
    const pos = (c: HTMLElement) =>
      (c.firstElementChild as HTMLElement).style.getPropertyValue("--fold-2");
    const { container: a } = render(<AtlasMap places={places} seed="journal" />);
    const { container: b } = render(<AtlasMap places={places} seed="journal" />);
    const { container: c } = render(<AtlasMap places={places} seed="other" />);
    expect(pos(a)).toBe(pos(b));
    expect(pos(a)).not.toBe(pos(c));
  });
});
