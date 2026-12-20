import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AtlasMap, type MapPlace } from "./AtlasMap";
import { registerWorldMap } from "./geo";
import { cameraOf, fitBox } from "./camera";
import { padBox, project, WORLD_VIEW } from "./projection";
import { bordersInView, subdivisionPath, subdivisionPathAt } from "./subdivisions";
import { WORLD_COUNTRIES } from "../../world-map";
import { SUBDIVISIONS, waypointBorders } from "../../subdivisions";
import { Waypoint } from "../recipe/Waypoint";

registerWorldMap(WORLD_COUNTRIES);
const FR = SUBDIVISIONS.fr;

const REGIONS = [
  "FR-ARA",
  "FR-BFC",
  "FR-BRE",
  "FR-CVL",
  "FR-20R",
  "FR-GES",
  "FR-HDF",
  "FR-IDF",
  "FR-NAQ",
  "FR-NOR",
  "FR-OCC",
  "FR-PDL",
  "FR-PAC",
];

describe("France's subdivisions", () => {
  it("are metropolitan France's 96 departments under its 13 regions", () => {
    const codes = Object.keys(FR.u);
    const departments = codes.filter((c) => FR.u[c].p);
    expect(departments).toHaveLength(96);
    expect(codes.filter((c) => !FR.u[c].p).sort()).toEqual([...REGIONS].sort());
    for (const d of departments) expect(REGIONS).toContain(FR.u[d].p);
    // The overseas regions are countries of their own on the map, never departments of France.
    expect(codes).not.toContain("FR-971");
    expect(codes).not.toContain("FR-GP");
  });

  it("frame each region around its departments", () => {
    for (const [code, u] of Object.entries(FR.u)) {
      if (!u.p) continue;
      const [x, y, w, h] = u.b;
      const [rx, ry, rw, rh] = FR.u[u.p].b;
      expect(x, code).toBeGreaterThanOrEqual(rx - 2e-3);
      expect(y, code).toBeGreaterThanOrEqual(ry - 2e-3);
      expect(x + w, code).toBeLessThanOrEqual(rx + rw + 2e-3);
      expect(y + h, code).toBeLessThanOrEqual(ry + rh + 2e-3);
    }
  });

  // The generator mirrors the projection, as the world map's does: known towns must land in their
  // own department, and the departments inside France's frame on the world map.
  it("lay known towns in their department and region (the projection mirrored)", () => {
    const towns: Array<[string, number, number, string[]]> = [
      ["Lille", 50.63, 3.06, ["FR-HDF", "FR-59"]],
      ["Maroilles", 50.1358, 3.7617, ["FR-HDF", "FR-59"]],
      ["Paris", 48.857, 2.352, ["FR-IDF", "FR-75"]],
      ["Lyon", 45.76, 4.84, ["FR-ARA", "FR-69"]],
      ["Marseille", 43.3, 5.37, ["FR-PAC", "FR-13"]],
      ["Zonza", 41.75, 9.17, ["FR-20R", "FR-2A"]],
      ["Corte", 42.31, 9.15, ["FR-20R", "FR-2B"]],
      ["Strasbourg", 48.58, 7.75, ["FR-GES", "FR-67"]],
      ["Rennes", 48.11, -1.68, ["FR-BRE", "FR-35"]],
      ["Bordeaux", 44.84, -0.58, ["FR-NAQ", "FR-33"]],
    ];
    for (const [town, lat, lon, path] of towns) {
      expect(subdivisionPathAt(FR, lon, lat), town).toEqual(path);
    }
    expect(subdivisionPathAt(FR, -3, 47), "the Atlantic").toEqual([]);
    expect(subdivisionPathAt(FR, 4.35, 50.85), "Brussels").toEqual([]);
    const [fx, fy, fw, fh] = padBox(WORLD_COUNTRIES.fr.b, 0.02);
    for (const [code, u] of Object.entries(FR.u)) {
      const [x, y, w, h] = u.b;
      expect(x >= fx && y >= fy && x + w <= fx + fw && y + h <= fy + fh, code).toBe(true);
    }
  });

  it("climb from a department to its region", () => {
    expect(subdivisionPath(FR, "FR-59")).toEqual(["FR-HDF", "FR-59"]);
    expect(subdivisionPath(FR, "FR-HDF")).toEqual(["FR-HDF"]);
    expect(subdivisionPath(FR, "FR-XX")).toEqual([]);
  });

  it("draw a region's boundaries coarser than a department's, and cull them across a still frame", () => {
    expect(FR.l).toHaveLength(2);
    expect(FR.l[0].length).toBeGreaterThan(20);
    expect(FR.l[1].length).toBeGreaterThan(FR.l[0].length);
    const at = project(3.76, 50.14);
    const camera = cameraOf(
      fitBox(WORLD_VIEW, 1.6),
      fitBox(padBox([at[0] - 3, at[1] - 3, 6, 6], 0.3), 1.6),
    );
    const seen = bordersInView(camera, FR);
    expect(seen.l[0].length).toBeGreaterThan(0);
    expect(seen.l[0].length + seen.l[1].length).toBeLessThan(FR.l[0].length + FR.l[1].length);
  });
});

/** The inner boundary paths a sheet draws, per rung. */
const borderPaths = (container: HTMLElement) =>
  [...container.querySelectorAll("g[clip-path] path")].map((p) => p.getAttribute("d") ?? "");

describe("Waypoint in a detailed country", () => {
  const flamiche = {
    place: "Avesnois",
    countryCode: "FR",
    country: "France",
    lat: 50.1358,
    lon: 3.7617,
  } as const;

  it("draws its country's boundaries, clipped to its coast, and hands a page the same (`waypointBorders`)", () => {
    const { container } = render(<Waypoint {...flamiche} />);
    const drawn = borderPaths(container);
    expect(drawn.length).toBe(2);
    expect(container.querySelector("clipPath path")).not.toBeNull();
    const borders = waypointBorders(flamiche);
    const { container: carried } = render(<Waypoint {...flamiche} borders={borders} />);
    const lines = borderPaths(carried);
    expect(lines).toHaveLength(2);
    // The page carries the lines across the frame alone — here most of France's.
    expect(lines.join("").length).toBeLessThanOrEqual(drawn.join("").length);
    expect(waypointBorders({ ...flamiche, countryCode: "VN" })).toEqual({});
  });

  it("washes its terroir in its ink, and a town stays a pin alone", () => {
    const terroir: Array<[number, number]> = [
      [3.6, 50.3],
      [4.2, 50.3],
      [4.2, 49.9],
      [3.6, 49.9],
    ];
    const { container } = render(<Waypoint {...flamiche} ink="sepia" terroir={terroir} />);
    expect(container.querySelectorAll("svg g[filter] path")).toHaveLength(1);
    const { container: town } = render(<Waypoint {...flamiche} />);
    expect(town.querySelector("svg g[filter]")).toBeNull();
  });
});

describe("AtlasMap in a detailed country", () => {
  const nord = { id: "FR-59", name: "Nord" };
  const hdf = { id: "FR-HDF", name: "Hauts-de-France" };
  const places: MapPlace[] = [
    {
      id: "flamiche-au-maroilles",
      label: "Flamiche au maroilles",
      lat: 50.1358,
      lon: 3.7617,
      countryCode: "FR",
      country: "France",
      region: "Avesnois",
      regionId: "avesnois",
      subdivisions: [hdf, nord],
      terroir: [
        [3.6, 50.3],
        [4.2, 50.3],
        [4.2, 49.9],
        [3.6, 49.9],
      ],
      ink: "sepia",
    },
    {
      id: "carbonade",
      label: "Carbonade",
      lat: 50.63,
      lon: 3.06,
      countryCode: "FR",
      country: "France",
      region: "Lille",
      subdivisions: [hdf, nord],
    },
    {
      id: "bouillabaisse",
      label: "Bouillabaisse",
      lat: 43.3,
      lon: 5.37,
      countryCode: "FR",
      country: "France",
      region: "Marseille",
      subdivisions: [
        { id: "FR-PAC", name: "Provence-Alpes-Côte d'Azur" },
        { id: "FR-13", name: "Bouches-du-Rhône" },
      ],
    },
  ];

  it("goes down country › region › department › recipes, its boundaries drawn at every rung", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onView = vi.fn();
    const { container } = render(
      <AtlasMap
        places={places}
        defaultView={{ level: "country", continent: "europe", countryCode: "FR" }}
        onSelectPlace={onSelect}
        onViewChange={onView}
      />,
    );
    // The country pins its regions, never the terroir.
    expect(screen.queryByText("Avesnois")).not.toBeInTheDocument();
    expect(borderPaths(container)).toHaveLength(2);
    // The terroir is washed from the country's rung.
    expect(container.querySelectorAll("svg g[filter] path")).toHaveLength(1);

    await user.click(screen.getByRole("button", { name: /Hauts-de-France, 2 recettes/ }));
    expect(onView).toHaveBeenLastCalledWith({
      level: "subdivision",
      continent: "europe",
      countryCode: "FR",
      subdivision: "FR-HDF",
    });
    expect(borderPaths(container)).toHaveLength(2);

    await user.click(screen.getByRole("button", { name: /Nord, 2 recettes/ }));
    expect(onView).toHaveBeenLastCalledWith(expect.objectContaining({ subdivision: "FR-59" }));
    // The breadcrumb names every rung passed.
    expect(screen.getByRole("button", { name: "Hauts-de-France" })).toBeInTheDocument();
    expect(screen.getByText("Nord", { selector: "[aria-current]" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Flamiche au maroilles/ }));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: "flamiche-au-maroilles" }));

    await user.click(screen.getByRole("button", { name: "Hauts-de-France" }));
    expect(screen.getByRole("button", { name: /Nord, 2 recettes/ })).toBeInTheDocument();
  });

  it("draws no inner boundary above the country's rung", () => {
    const { container } = render(<AtlasMap places={places} />);
    expect(borderPaths(container)).toHaveLength(0);
    expect(container.querySelector("svg g[filter]")).toBeNull();
  });

  it("files an overseas region as a country of its own, never grouped with France", () => {
    const gp: MapPlace = {
      id: "colombo",
      label: "Colombo",
      lat: 16.24,
      lon: -61.53,
      countryCode: "GP",
      country: "Guadeloupe",
    };
    render(<AtlasMap places={[...places, gp]} />);
    expect(screen.getByText("Guadeloupe")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /France, 3 recettes/ })).toBeInTheDocument();
  });
});
