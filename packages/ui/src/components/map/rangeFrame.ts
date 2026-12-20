import { cameraOf, countriesInView, fitBox, type Camera } from "./camera";
import type { WorldCountry } from "./geo";
import { boxOfPoints, padBox, project, WORLD_VIEW } from "./projection";
import type { RangeMapProps } from "./RangeMap";

/*
 * What a range map frames, worked out from its props alone — pure, so that a loader can pick the
 * outlines it draws (`rangeMapOutlines`, `@atlas-gourmand/ui/world-map`) and the sheet draw the
 * same countries from them as from the registry.
 */

/** What decides a range map's frame: its areas' outlines, its framing and its aspect. */
export interface RangeFraming extends Pick<RangeMapProps, "frame" | "ratio"> {
  areas: ReadonlyArray<{ points: RangeMapProps["areas"][number]["points"] }>;
}

/**
 * The sheet's camera: the journal's whole-world crop, or a window fitted around the areas —
 * padded so the wash's soft edge isn't cut, and never tighter than a country's worth of coastline.
 */
export function rangeCamera({ areas, frame = "fit", ratio = 2 }: RangeFraming): Camera {
  const view = fitBox(WORLD_VIEW, ratio);
  const pts = areas.flatMap((a) => a.points.map(([lon, lat]) => project(lon, lat)));
  const target =
    frame === "world" || pts.length === 0
      ? view
      : fitBox(padBox(boxOfPoints(pts, 24), 0.22), ratio);
  return cameraOf(view, target);
}

/**
 * The outlines a range map draws, out of `world`, in its order: those its frame shows — across and
 * up and down, the sheet being drawn at its own aspect (`framed`).
 */
export function rangeOutlinesIn(
  framing: RangeFraming,
  world: Readonly<Record<string, WorldCountry>>,
): Record<string, WorldCountry> {
  const camera = rangeCamera(framing);
  const shown = new Set(countriesInView(camera, world, { framed: true }).map(([code]) => code));
  return Object.fromEntries(Object.entries(world).filter(([code]) => shown.has(code)));
}
