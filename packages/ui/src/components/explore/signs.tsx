import type { CSSProperties } from "react";
import type { WorldZone } from "./aisles";

/** An icon as Lucide stores it: its shapes on the 24 grid. */
type Shape =
  | ["path", { d: string }]
  | ["circle", { cx: string; cy: string; r: string }]
  | ["rect", Record<string, string>];

/**
 * Copies of the Lucide shapes the shopping components draw for themselves — the door and the
 * flag of the route, the grip, the chevrons, the eye, the basket… — at the brand's pen line.
 * `packages/ui` doesn't depend on lucide-react: like `ShoppingList`'s cross, they are inline.
 */
export const PEN = {
  door: [
    ["path", { d: "M11 20H2" }],
    [
      "path",
      {
        d: "M11 4.562v16.157a1 1 0 0 0 1.242.97L19 20V5.562a2 2 0 0 0-1.515-1.94l-4-1A2 2 0 0 0 11 4.561z",
      },
    ],
    ["path", { d: "M11 4H8a2 2 0 0 0-2 2v14" }],
    ["path", { d: "M14 12h.01" }],
    ["path", { d: "M22 20h-3" }],
  ],
  flag: [
    [
      "path",
      {
        d: "M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528",
      },
    ],
  ],
  grip: [
    ["circle", { cx: "9", cy: "12", r: "1" }],
    ["circle", { cx: "9", cy: "5", r: "1" }],
    ["circle", { cx: "9", cy: "19", r: "1" }],
    ["circle", { cx: "15", cy: "12", r: "1" }],
    ["circle", { cx: "15", cy: "5", r: "1" }],
    ["circle", { cx: "15", cy: "19", r: "1" }],
  ],
  down: [["path", { d: "m6 9 6 6 6-6" }]],
  up: [["path", { d: "m18 15-6-6-6 6" }]],
  right: [["path", { d: "m9 18 6-6-6-6" }]],
  eye: [
    [
      "path",
      {
        d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",
      },
    ],
    ["circle", { cx: "12", cy: "12", r: "3" }],
  ],
  eyeOff: [
    [
      "path",
      {
        d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
      },
    ],
    ["path", { d: "M14.084 14.158a3 3 0 0 1-4.242-4.242" }],
    [
      "path",
      {
        d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
      },
    ],
    ["path", { d: "m2 2 20 20" }],
  ],
  swap: [
    ["path", { d: "m16 3 4 4-4 4" }],
    ["path", { d: "M20 7H4" }],
    ["path", { d: "m8 21-4-4 4-4" }],
    ["path", { d: "M4 17h16" }],
  ],
  undo: [
    ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" }],
    ["path", { d: "M3 3v5h5" }],
  ],
  basket: [
    ["path", { d: "m15 11-1 9" }],
    ["path", { d: "m19 11-4-7" }],
    ["path", { d: "M2 11h20" }],
    ["path", { d: "m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4" }],
    ["path", { d: "M4.5 15.5h15" }],
    ["path", { d: "m5 11 4-7" }],
    ["path", { d: "m9 11 1 9" }],
  ],
  check: [["path", { d: "M20 6 9 17l-5-5" }]],
} satisfies Record<string, Shape[]>;

/**
 * Signs Lucide doesn't have, drawn here on the same 24 grid with the same pen line — like
 * `Peek`'s mortar and pestle: a salt shaker for « sel, poivre et épices », a squeeze bottle for
 * « sauces et condiments ».
 */
const DRAWN = {
  "salt-shaker": [
    ["path", { d: "M8 8V7a4 4 0 0 1 8 0v1" }],
    ["path", { d: "M7 8h10" }],
    ["path", { d: "M8 8l-1.3 11.5A1.5 1.5 0 0 0 8.2 21h7.6a1.5 1.5 0 0 0 1.5-1.5L16 8" }],
    ["path", { d: "M10.5 5.8h.01" }],
    ["path", { d: "M13.5 5.8h.01" }],
  ],
  "ketchup-bottle": [
    ["path", { d: "M10 5l1-3h2l1 3" }],
    ["rect", { width: "8", height: "3", x: "8", y: "5", rx: "1" }],
    ["path", { d: "M9 8c-2 1.5-3 3-3 5.5V19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-5.5c0-2.5-1-4-3-5.5" }],
    ["path", { d: "M6 13.5h12" }],
    ["path", { d: "M6 18h12" }],
  ],
} satisfies Record<string, Shape[]>;

/**
 * Each world zone's outline, traced from the world map's own Natural Earth borders (the
 * `world-map` data): the zone's countries merged, straits closed, islands dropped, the coast
 * simplified to the 24 grid. Drawn from the zone's core so it still reads at 20 px — Indochina,
 * China with Mongolia and Korea, the Arabian peninsula, the contiguous United States, Mexico,
 * mainland Western Europe; India, Africa and South America whole.
 */
const ZONE_OUTLINES: Record<WorldZone, string> = {
  "southeast-asia":
    "M8.1 2.4L8.7 3.1L8.9 4.1L8.7 5.3L8.9 5.9L9.3 5.9L9.8 6.4L10.5 7.6L11.2 8.2L11.8 8.4L12.0 8.1L11.9 7.6L12.5 7.1L13.7 6.7L14.9 6.9L16.0 7.7L16.3 8.7L15.7 9.8L16.2 11.5L17.9 13.7L18.7 15.4L18.7 16.4L18.0 17.6L16.7 18.8L16.0 19.1L15.9 18.5L14.8 17.4L12.8 16.0L11.7 16.0L11.5 17.7L12.0 19.3L13.1 21.0L13.6 21.9L13.3 22.0L12.6 21.4L11.5 20.3L11.0 19.0L11.0 17.5L10.7 15.6L10.1 13.6L9.6 12.4L9.3 12.2L8.9 12.3L8.4 12.9L7.9 13.1L7.5 13.0L7.2 12.4L7.2 11.5L6.7 10.4L5.6 9.0L5.4 7.2L6.1 4.8L6.7 3.2L7.4 2.4z",
  "east-asia":
    "M17.0 5.0L19.0 6.2L20.3 6.8L20.9 6.7L21.1 7.7L20.8 9.5L21.0 10.8L21.7 11.6L21.8 12.1L21.3 12.4L21.0 12.2L20.8 11.5L20.4 11.0L19.8 10.4L19.3 10.3L18.8 10.5L18.5 10.4L18.5 9.9L18.2 9.9L17.6 10.3L17.5 10.7L17.9 11.2L18.4 11.3L19.0 11.3L19.1 11.5L18.7 12.1L19.0 13.1L19.9 14.5L20.0 15.8L19.3 16.9L18.5 17.7L17.5 18.1L16.9 18.7L16.9 19.3L16.8 19.3L16.8 18.6L16.4 18.1L15.7 17.7L15.0 17.6L14.3 17.7L13.9 17.9L13.8 18.2L13.6 18.2L13.1 18.0L12.7 17.7L12.2 17.2L12.0 16.6L12.1 15.9L11.8 15.4L11.3 15.0L10.4 15.0L9.2 15.4L7.6 15.1L5.6 14.3L4.5 13.6L4.4 12.9L3.8 12.1L2.6 11.0L2.5 10.2L3.4 9.5L3.8 8.9L3.6 8.3L3.7 7.8L4.0 7.3L4.8 6.7L5.9 5.9L7.0 5.7L8.0 5.9L8.5 5.7L8.6 5.2L9.5 5.3L11.5 5.9L13.2 6.2L14.7 6.1L15.4 5.7L15.3 5.0L15.5 4.6L15.8 4.5z",
  "south-asia":
    "M9.1 2.4L10.4 3.3L11.2 4.2L11.4 5.2L12.4 6.1L14.3 7.1L16.2 7.7L18.2 7.8L19.7 7.7L20.5 7.2L21.2 7.1L21.6 7.6L21.6 8.0L21.1 8.5L20.7 9.6L20.2 11.4L19.9 12.2L19.7 11.8L19.0 11.7L17.7 11.9L16.3 12.9L14.6 14.8L13.8 16.7L13.9 18.6L14.2 19.9L14.8 20.7L14.9 21.3L14.6 21.8L14.3 21.5L14.0 20.4L13.6 20.1L13.0 20.5L12.5 20.5L12.3 20.2L11.4 18.1L10.1 14.2L9.1 12.3L8.4 12.4L7.5 11.7L6.2 10.2L4.9 9.5L3.6 9.5L3.1 9.1L3.3 8.2L3.1 7.5L2.5 6.9L2.9 6.7L4.2 6.7L5.0 6.4L5.1 5.9L5.4 5.6L6.0 5.4L6.5 4.6L6.8 3.1L7.3 2.3L8.1 2.1z",
  "middle-east":
    "M6.2 3.6L8.5 5.0L10.3 5.5L11.6 5.1L12.8 6.0L13.8 8.2L14.6 9.1L15.0 8.9L15.3 9.2L15.6 10.1L16.2 10.5L17.1 10.3L17.9 9.8L18.6 8.8L19.1 8.8L19.4 9.8L20.1 10.7L21.4 11.5L21.8 12.4L21.5 13.4L21.2 14.0L20.8 14.0L20.7 14.3L20.7 14.9L20.2 15.6L19.2 16.5L18.3 17.1L17.3 17.3L16.7 17.7L16.4 18.2L14.7 19.1L11.5 20.3L9.6 19.9L9.0 17.7L7.0 14.1L3.7 9.2L2.0 6.4L2.1 5.8L2.4 5.5L2.8 5.6L3.4 5.4L4.0 4.8L4.1 4.3L3.7 3.8L3.9 3.4L4.7 3.1z",
  africa:
    "M10.5 2.4L11.2 3.3L11.9 3.6L12.6 3.3L13.6 3.3L15.0 3.6L16.0 4.6L16.5 6.3L17.1 7.7L17.9 8.7L18.7 9.2L19.6 9.1L19.9 9.6L19.6 10.6L19.0 11.6L18.0 12.6L17.5 14.0L17.5 15.8L17.2 17.0L16.5 17.6L16.0 18.5L15.6 19.7L14.9 20.7L14.0 21.5L13.2 21.8L12.5 21.8L12.0 21.3L11.6 20.3L11.2 17.8L10.6 13.6L10.0 11.2L9.3 10.8L8.3 10.7L6.8 11.0L5.5 10.4L4.4 9.0L4.0 7.6L4.2 6.4L4.8 4.9L6.0 3.3L7.5 2.3L9.2 2.1zM19.6 15.7L19.9 16.6L18.4 19.4L18.3 17.2z",
  "north-america":
    "M14.2 7.1L15.6 7.6L16.4 8.3L16.5 9.4L18.0 9.4L20.7 8.3L22.0 8.0L21.9 8.5L21.3 9.1L20.0 9.9L18.9 11.0L18.1 12.3L17.2 13.3L16.3 13.9L15.7 15.0L15.6 16.4L15.3 16.6L14.9 15.6L13.8 15.1L11.9 15.2L10.6 15.6L9.8 16.4L9.2 16.4L8.7 15.5L8.3 15.2L7.9 15.4L7.5 15.2L7.1 14.6L6.0 14.2L4.2 14.0L3.1 13.7L2.6 13.3L2.3 12.5L2.1 11.2L2.5 9.8L3.2 8.1L6.1 7.2L11.0 7.0z",
  "central-america":
    "M4.1 4.3L5.3 4.9L6.8 5.1L8.6 4.9L9.9 5.4L10.6 6.6L11.4 7.1L12.3 6.8L13.0 7.4L13.4 8.8L14.0 9.6L14.7 9.9L14.7 10.8L14.2 12.3L14.2 13.8L14.6 15.5L15.1 16.4L15.6 16.7L16.4 16.8L17.6 16.7L18.5 16.0L19.1 14.9L20.0 14.2L21.2 14.0L21.6 14.6L21.1 16.0L20.2 16.9L19.0 17.1L18.5 17.6L18.6 18.3L18.4 18.7L17.9 18.7L17.6 19.0L17.3 19.7L16.9 19.7L16.2 19.0L15.5 18.8L14.5 19.0L12.8 18.5L10.4 17.4L8.9 16.5L8.4 16.0L8.1 15.0L8.1 13.6L7.6 12.2L6.5 10.9L6.1 10.0L6.2 9.6L5.9 8.9L5.1 7.8L4.7 6.8L4.6 5.8L4.2 5.2L3.7 4.9L3.4 5.2L3.2 6.0L3.7 7.9L4.8 10.9L5.0 12.1L4.3 11.5L3.9 10.8L3.9 10.1L3.5 9.4L2.7 8.7L2.5 8.2L2.9 7.8L2.8 6.8L2.3 5.0L2.4 4.1L3.1 4.0z",
  "south-america":
    "M9.2 2.1L10.4 2.4L11.5 2.9L12.5 3.6L13.0 4.2L13.0 4.7L13.2 4.9L13.5 4.6L13.7 4.7L13.9 5.4L14.9 6.2L16.9 7.2L17.6 8.8L16.9 11.0L16.1 12.4L15.2 12.9L14.4 14.1L13.5 16.0L12.7 17.2L12.0 17.7L11.5 18.6L11.4 20.0L11.7 21.0L12.3 21.5L12.5 21.8L12.2 21.9L11.5 21.5L10.3 20.5L9.6 17.8L9.3 13.3L8.4 10.2L6.9 8.3L6.4 6.3L6.9 4.2L7.5 2.9L8.3 2.3z",
  europe:
    "M14.9 3.9L15.8 4.3L16.5 4.3L17.3 4.0L18.0 4.6L18.6 6.1L18.5 7.0L17.7 7.3L17.3 7.7L17.3 8.1L18.1 8.6L19.7 9.2L20.4 9.9L20.0 10.5L19.4 10.8L18.7 10.9L18.3 11.1L18.3 11.4L18.1 11.7L17.6 11.8L17.4 12.1L17.5 12.7L17.8 13.3L18.4 14.0L19.5 14.9L21.2 16.0L21.7 16.5L21.1 16.5L20.9 16.8L21.1 17.3L20.8 17.9L20.2 18.4L19.8 18.9L19.8 19.4L19.3 19.4L18.3 18.9L18.4 18.5L19.6 18.4L20.2 18.0L20.1 17.2L18.9 15.8L16.5 13.8L14.7 13.1L13.7 13.7L12.7 13.9L11.6 13.9L11.1 14.1L11.1 14.7L10.6 15.3L9.8 15.7L9.2 16.2L8.8 16.8L8.6 17.3L8.8 17.7L8.4 18.3L7.6 19.2L6.5 19.8L5.2 20.1L4.4 20.0L4.0 19.5L3.4 19.3L2.7 19.3L2.3 18.0L2.3 15.3L2.6 13.8L3.1 13.6L4.4 13.4L6.7 13.5L7.8 12.9L8.0 11.7L7.4 10.6L6.2 9.7L6.1 9.2L7.1 9.1L7.6 8.9L7.6 8.4L7.9 8.3L8.5 8.4L9.7 7.7L11.2 6.0L12.6 5.1L13.8 4.9L14.4 4.5L14.5 4.0z",
};

export type DrawnSign = keyof typeof DRAWN;

function Shapes({ shapes }: { shapes: Shape[] }) {
  return (
    <>
      {shapes.map(([tag, attrs], i) =>
        tag === "path" ? (
          <path key={i} {...attrs} />
        ) : tag === "circle" ? (
          <circle key={i} {...attrs} />
        ) : (
          <rect key={i} {...attrs} />
        ),
      )}
    </>
  );
}

const PEN_STYLE: CSSProperties = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

/** One of `PEN`'s shapes, as an inline icon. */
export function Pen({ shape, className }: { shape: keyof typeof PEN; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} style={PEN_STYLE}>
      <Shapes shapes={PEN[shape]} />
    </svg>
  );
}

export interface ShelfSignProps {
  /** A world zone (its outline), or one of the signs Lucide lacks */
  sign: WorldZone | DrawnSign;
  /** Width and height in px, default 24 */
  size?: number;
  className?: string;
  style?: CSSProperties;
}

/**
 * The aisle signs `packages/ui` draws itself, at the pen line of Lucide: a world zone's
 * outline, the salt shaker, the squeeze bottle. The other aisles take a Lucide icon on the
 * site's side; all of them reach `AisleRoute` and `AisleArranger` through their `icon` prop.
 */
export function ShelfSign({ sign, size = 24, className, style }: ShelfSignProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      className={className}
      style={{ ...PEN_STYLE, ...style }}
    >
      {sign in DRAWN ? (
        <Shapes shapes={DRAWN[sign as DrawnSign]} />
      ) : (
        <path d={ZONE_OUTLINES[sign as WorldZone]} />
      )}
    </svg>
  );
}
