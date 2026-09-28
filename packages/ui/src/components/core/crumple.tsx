/**
 * Crumpled-paper relief, shared by the objects pasted into the journal — the
 * `StoryCard` note, the map sheet of `AtlasMap` and `Waypoint`, the `Photo`
 * print. Internal to the package, never exported.
 *
 * `turbulence` (not `fractalNoise`) because its zero crossings form ridges,
 * which is exactly what creases are. Lit at a grazing angle, it gives dark
 * hollows and light crests, which the layer carrying the filter composites
 * over whatever it covers.
 *
 * Two dosages. On paper (the default), the layer multiplies:
 * `diffuseConstant` brings the flat surface back to ~1 so the unfolded paper
 * isn't darkened, `feComponentTransfer` raises the floor to dose the depth of
 * the creases. On a photo (`midtone`), a multiply alone gets lost in the
 * picture — the hollows of a dark photo don't show, and a glossy print catches
 * the light on its ridges: the flat surface is brought back to mid-gray, which
 * the layer composites in `soft-light`, so the crests lighten and the hollows
 * darken around the true colors.
 */

/** A crumple: crease size, relief, shadow depth. */
export interface CrumpleSettings {
  /** The turbulence's `baseFrequency` — lower means wider creases */
  freq: string;
  octaves: number;
  /** `surfaceScale`: height of the ridges under the grazing light */
  relief: number;
  /**
   * Paper: share of shadow kept in the hollows, from 0 (none) to 1 (all of it).
   * `midtone`: gain around mid-gray (≈ 1; above that the creases harden).
   */
  depth: number;
  /** Relief centered on mid-gray, for a `soft-light` layer (photo) */
  midtone?: boolean;
}

/* More grazing light on a photo: the flat surface there is worth sin(40°),
   which the transfer brings back to 0.5. */
const MID_ELEVATION = 40;
const MID_FLAT = Math.sin((MID_ELEVATION * Math.PI) / 180);

export function CrumpleFilter({
  id,
  seed,
  freq,
  octaves,
  relief,
  depth,
  midtone = false,
}: CrumpleSettings & { id: string; seed: number }) {
  const slope = depth;
  const intercept = midtone ? Math.round((0.5 - depth * MID_FLAT) * 1000) / 1000 : 1 - depth;
  return (
    <filter id={id} x="0" y="0" width="100%" height="100%">
      <feTurbulence
        type="turbulence"
        baseFrequency={freq}
        numOctaves={octaves}
        seed={seed % 9973}
        result="folds"
      />
      <feDiffuseLighting
        in="folds"
        surfaceScale={relief}
        diffuseConstant={midtone ? "1" : "1.12"}
        lightingColor="#ffffff"
        result="lit"
      >
        <feDistantLight azimuth="228" elevation={midtone ? MID_ELEVATION : 58} />
      </feDiffuseLighting>
      <feComponentTransfer in="lit" result="soft">
        <feFuncR type="linear" slope={slope} intercept={intercept} />
        <feFuncG type="linear" slope={slope} intercept={intercept} />
        <feFuncB type="linear" slope={slope} intercept={intercept} />
      </feComponentTransfer>
      <feComposite in="soft" in2="SourceGraphic" operator="in" />
    </filter>
  );
}
