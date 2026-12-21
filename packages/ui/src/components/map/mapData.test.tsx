import { act, render, screen, waitFor } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MapDataProvider, useSubdivisions, useWorldMap } from "./mapData";
import { registerWorldMap, worldMap, type WorldCountry } from "./geo";
import { allSubdivisions, registerSubdivisions, type CountrySubdivisions } from "./subdivisions";
import { FacetMap } from "./FacetMap";
import { Waypoint } from "../recipe/Waypoint";
// The files themselves, not the entries: this file starts with empty registries, as the site's
// pages do, and fills them as a fetch would.
import outlines from "./world-map.json";
import subdivisions from "./subdivisions.json";

const WORLD = outlines as unknown as Record<string, WorldCountry>;
const SUBDIVISIONS = subdivisions as unknown as Record<string, CountrySubdivisions>;

function Outlines({ need = true }: { need?: boolean }) {
  return <output data-testid="outlines">{Object.keys(useWorldMap(need)).length}</output>;
}

function Subdivisions({ need = true }: { need?: boolean }) {
  return <output data-testid="subdivisions">{Object.keys(useSubdivisions(need)).join(" ")}</output>;
}

/** A fetch that answers `body` for each address — or fails for those in `failing`. */
function stubFetch(bodies: Record<string, unknown>, failing = new Set<string>()) {
  const fetch = vi.fn(async (url: string) =>
    failing.has(url)
      ? new Response("", { status: 404 })
      : new Response(JSON.stringify(bodies[url]), { status: 200 }),
  );
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

afterEach(() => vi.unstubAllGlobals());

/*
 * The tests run in order on the same registries (vitest gives each file its own modules): empty
 * first, as on a page that imported no entry, then filled by a fetch.
 */
describe("the maps' data, loaded once hydrated", () => {
  it("draws nothing from the registries without them, and asks for nothing without an address", () => {
    const fetch = stubFetch({});
    render(<Outlines />);
    expect(screen.getByTestId("outlines")).toHaveTextContent("0");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("asks for nothing when the map is handed its own outlines", () => {
    const fetch = stubFetch({});
    render(
      <MapDataProvider worldMap="/assets/world.json" subdivisions="/assets/subdivisions.json">
        <Outlines need={false} />
        <Subdivisions need={false} />
      </MapDataProvider>,
    );
    expect(fetch).not.toHaveBeenCalled();
  });

  it("leaves a map as it was when the fetch fails, and the next map asks again", async () => {
    const fetch = stubFetch({}, new Set(["/assets/gone.json"]));
    const first = render(
      <MapDataProvider worldMap="/assets/gone.json">
        <Outlines />
      </MapDataProvider>,
    );
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
    await act(async () => {});
    expect(screen.getByTestId("outlines")).toHaveTextContent("0");
    first.unmount();
    render(
      <MapDataProvider worldMap="/assets/gone.json">
        <Outlines />
      </MapDataProvider>,
    );
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
  });

  it("fetches each file once, and every map reading it draws from it once it comes", async () => {
    const fetch = stubFetch({ "/assets/world.json": WORLD, "/assets/subs.json": SUBDIVISIONS });
    render(
      <MapDataProvider worldMap="/assets/world.json" subdivisions="/assets/subs.json">
        <Outlines />
        <Outlines />
        <Subdivisions />
      </MapDataProvider>,
    );
    const count = String(Object.keys(WORLD).length);
    await waitFor(() =>
      expect(screen.getAllByTestId("outlines").map((el) => el.textContent)).toEqual([count, count]),
    );
    await waitFor(() => expect(screen.getByTestId("subdivisions")).toHaveTextContent("fr"));
    expect(fetch.mock.calls.map(([url]) => url).sort()).toEqual([
      "/assets/subs.json",
      "/assets/world.json",
    ]);
    // A map mounted later draws at once, and asks for nothing more.
    render(
      <MapDataProvider worldMap="/assets/world.json" subdivisions="/assets/subs.json">
        <Subdivisions />
      </MapDataProvider>,
    );
    expect(screen.getAllByTestId("subdivisions").at(-1)).toHaveTextContent("fr");
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(worldMap()).toEqual(WORLD);
    expect(allSubdivisions()).toEqual(SUBDIVISIONS);
  });

  it("tells its readers when a registry fills again", () => {
    render(<Outlines />);
    const before = Number(screen.getByTestId("outlines").textContent);
    act(() => registerWorldMap({ "x-test": { ...WORLD.fr, n: "Terre de test", e: "Test land" } }));
    expect(screen.getByTestId("outlines")).toHaveTextContent(String(before + 1));
    act(() => registerSubdivisions({ XT: SUBDIVISIONS.fr }));
    render(<Subdivisions />);
    expect(screen.getAllByTestId("subdivisions").at(-1)).toHaveTextContent("fr xt");
  });

  it("reads empty registries on a server render, so a prerendered map draws no outline", () => {
    expect(Object.keys(worldMap()).length).toBeGreaterThan(200);
    expect(renderToString(<Outlines />)).toContain(">0<");
    expect(renderToString(<Subdivisions />)).not.toContain("fr");
    const facet = renderToString(<FacetMap countries={["VN"]} label="Viêt Nam" />);
    expect(facet).not.toContain(WORLD.vn.d);
    const waypoint = renderToString(
      <Waypoint place="Lille" countryCode="FR" country="France" lat={50.63} lon={3.06} />,
    );
    expect(waypoint).not.toContain(WORLD.fr.d);
    for (const line of SUBDIVISIONS.fr.l.flat()) expect(waypoint).not.toContain(line);
    // The same maps in the browser draw them.
    const { container } = render(<FacetMap countries={["VN"]} label="Viêt Nam" />);
    expect(container.innerHTML).toContain(WORLD.vn.d);
  });
});
