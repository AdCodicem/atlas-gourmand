import { cameraOf, countriesInView, fitBox } from "../map/camera";
import type { WorldCountry } from "../map/geo";
import { boxOfPoints, padBox, project, WORLD_VIEW } from "../map/projection";
import type { WaypointProps } from "./Waypoint";

/*
 * What a waypoint's vignette frames, worked out from its props alone — pure, so that a loader can
 * pick the outlines it draws (`waypointOutlines`, `@atlas-gourmand/ui/world-map`) and the vignette
 * frame the same countries from them as from the registry.
 */

/** What decides a vignette's frame: its country, its place, its framing and its aspect. */
export type WaypointFraming = Pick<
  WaypointProps,
  "countryCode" | "lat" | "lon" | "frame" | "ratio" | "terroir"
>;

/** A vignette's aspect, width / height, unless it is told another. */
export const WAYPOINT_RATIO = 1.6;

/**
 * The narrowest a vignette is drawn, width / height. Beside its reading it stretches as tall as
 * the reading — the map shows more above and below its frame —, never past twice as tall as wide
 * (`Waypoint.module.css` caps it there), and its graticule reaches that far.
 */
export const WAYPOINT_MIN_RATIO = 0.5;

/**
 * The vignette's camera, among `outlines`: the whole country (`frame="country"`), or a window
 * around the place wide enough for the coastline to keep the detail that was kept of it — or, for
 * a place that is an area, wide enough to show its terroir whole and what lies around it.
 */
export function waypointCamera(
  { countryCode, lat, lon, frame = "region", ratio = WAYPOINT_RATIO, terroir }: WaypointFraming,
  outlines: Readonly<Record<string, WorldCountry>>,
) {
  const cc = countryCode.toLowerCase();
  const geo: WorldCountry | undefined = outlines[cc];
  const at = project(lon, lat);
  const area = terroir?.length
    ? boxOfPoints(
        terroir.map(([x, y]) => project(x, y)),
        0,
      )
    : undefined;
  const span = area
    ? Math.max(6, 1.8 * Math.max(area[2], area[3]))
    : Math.max(6, (geo?.b[2] ?? 20) * 0.45);
  const camera = cameraOf(
    fitBox(WORLD_VIEW, ratio),
    fitBox(
      frame === "country" && geo ? padBox(geo.b, 0.16) : padBox(boxOfPoints([at], span), 0.3),
      ratio,
    ),
  );
  return { cc, geo, at, camera };
}

/**
 * The outlines a vignette draws, out of `world`, in its order: those its frame shows
 * (`countriesInView`), and its own country, which frames it, wherever it lies.
 */
export function waypointOutlinesIn(
  framing: WaypointFraming,
  world: Readonly<Record<string, WorldCountry>>,
): Record<string, WorldCountry> {
  const { cc, camera } = waypointCamera(framing, world);
  const shown = new Set(countriesInView(camera, world).map(([code]) => code));
  return Object.fromEntries(
    Object.entries(world).filter(([code]) => code === cc || shown.has(code)),
  );
}
