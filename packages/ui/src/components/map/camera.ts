import { outlineSpans, type WorldCountry } from "./geo";
import type { Box } from "./projection";

/*
 * The camera a sheet of the map looks through, and what a still one shows — pure, so that what a
 * vignette frames can be worked out where nothing is drawn (`waypointOutlines`, in a loader).
 */

/** Widens a frame to the display aspect ratio, never cropping it. */
export function fitBox(b: Box, ratio: number): Box {
  const [x, y, w, h] = b;
  if (w / h > ratio) {
    const nh = w / ratio;
    return [x, y - (nh - h) / 2, w, nh];
  }
  const nw = h * ratio;
  return [x - (nw - w) / 2, y, nw, h];
}

export interface Camera {
  /** Fixed frame of the `viewBox` — the whole world, at the sheet's aspect ratio */
  viewBox: Box;
  scale: number;
  tx: number;
  ty: number;
  /** World space → percentages of the sheet */
  toSheet(pt: readonly [number, number]): [number, number];
}

/** The translation that brings `frame` to the center of `viewBox`. */
export function cameraOf(viewBox: Box, frame: Box): Camera {
  const scale = viewBox[2] / frame[2];
  const tx = viewBox[0] + viewBox[2] / 2 - scale * (frame[0] + frame[2] / 2);
  const ty = viewBox[1] + viewBox[3] / 2 - scale * (frame[1] + frame[3] / 2);
  return {
    viewBox,
    scale,
    tx,
    ty,
    toSheet: ([x, y]) => [
      ((x * scale + tx - viewBox[0]) / viewBox[2]) * 100,
      ((y * scale + ty - viewBox[1]) / viewBox[3]) * 100,
    ],
  };
}

/**
 * What a still frame may show beyond its width, as a share of it, on either side: the strokes
 * (1.4 px at most, laid on the outline's edge) and the sliver a sheet's border leaves when the
 * `viewBox` is fitted by its height (`ratio` − 1 px) — a few pixels, which a tenth of the frame
 * still covers on a sheet 30 px wide.
 */
const STILL_MARGIN = 0.1;

/**
 * The countries a still frame can show, each one whole. A sheet always shows its frame's width
 * — never more, but for the margin above —, while its height is the host's: a `Waypoint` in a row
 * stretches as tall as its reading (half as tall again on the recipe pages), and the map then
 * shows more above and below. So the countries are culled across, never up and down: a country
 * is drawn as soon as one of its rings reaches the frame's width — Australia under Hanoi's
 * vignette, France for a far-flung territory —, and dropping the others changes no pixel. Among
 * `outlines`, in their order: the registry's, or those a page carries.
 */
export function countriesInView(
  camera: Camera,
  outlines: Readonly<Record<string, WorldCountry>>,
): Array<[string, WorldCountry]> {
  const { viewBox, scale, tx } = camera;
  const x0 = (viewBox[0] - tx) / scale;
  const x1 = (viewBox[0] + viewBox[2] - tx) / scale;
  const left = x0 - (x1 - x0) * STILL_MARGIN;
  const right = x1 + (x1 - x0) * STILL_MARGIN;
  return Object.entries(outlines).filter(([, c]) => {
    const s = outlineSpans(c);
    for (let i = 0; i < s.length; i += 2) if (s[i] <= right && s[i + 1] >= left) return true;
    return false;
  });
}
