import type { CSSProperties } from "react";
import type { WorldZone } from "./aisles";
import { ZONE_OUTLINES } from "./outlines";

/** An icon as the icon libraries store it: its shapes on the 24 grid. */
type Shape =
  | ["path", { d: string }]
  | ["circle", { cx: string; cy: string; r: string }]
  | ["rect", Record<string, string>];

/**
 * Copies of the Tabler shapes the shopping components draw for themselves — the door and the
 * flag of the route, the grip, the chevrons, the eye, the basket… — at the brand's pen line.
 * `packages/ui` depends on no icon library: like `ShoppingList`'s cross, they are inline. The basket
 * stays Lucide's shopping-basket, the one the user picked for the header.
 */
export const PEN = {
  door: [
    ["path", { d: "M13 12v.01" }],
    ["path", { d: "M3 21h18" }],
    ["path", { d: "M5 21v-16a2 2 0 0 1 2 -2h6m4 10.5v7.5" }],
    ["path", { d: "M21 7h-7m3 -3l-3 3l3 3" }],
  ],
  flag: [
    ["path", { d: "M5 5a5 5 0 0 1 7 0a5 5 0 0 0 7 0v9a5 5 0 0 1 -7 0a5 5 0 0 0 -7 0v-9z" }],
    ["path", { d: "M5 21v-7" }],
  ],
  grip: [
    ["path", { d: "M8 5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" }],
    ["path", { d: "M8 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" }],
    ["path", { d: "M8 19a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" }],
    ["path", { d: "M14 5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" }],
    ["path", { d: "M14 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" }],
    ["path", { d: "M14 19a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" }],
  ],
  down: [["path", { d: "M6 9l6 6l6 -6" }]],
  up: [["path", { d: "M6 15l6 -6l6 6" }]],
  right: [["path", { d: "M9 6l6 6l-6 6" }]],
  eye: [
    ["path", { d: "M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" }],
    [
      "path",
      { d: "M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6" },
    ],
  ],
  eyeOff: [
    ["path", { d: "M10.585 10.587a2 2 0 0 0 2.829 2.828" }],
    [
      "path",
      {
        d: "M16.681 16.673a8.717 8.717 0 0 1 -4.681 1.327c-3.6 0 -6.6 -2 -9 -6c1.272 -2.12 2.712 -3.678 4.32 -4.674m2.86 -1.146a9.055 9.055 0 0 1 1.82 -.18c3.6 0 6.6 2 9 6c-.666 1.11 -1.379 2.067 -2.138 2.87",
      },
    ],
    ["path", { d: "M3 3l18 18" }],
  ],
  swap: [
    ["path", { d: "M21 17l-18 0" }],
    ["path", { d: "M6 10l-3 -3l3 -3" }],
    ["path", { d: "M3 7l18 0" }],
    ["path", { d: "M18 20l3 -3l-3 -3" }],
  ],
  undo: [
    ["path", { d: "M9 14l-4 -4l4 -4" }],
    ["path", { d: "M5 10h11a4 4 0 1 1 0 8h-1" }],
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
  check: [["path", { d: "M5 12l5 5l10 -10" }]],
} satisfies Record<string, Shape[]>;

/**
 * Signs Tabler and Lucide don't have, drawn here on the same 24 grid with the same pen line — like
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
  /** A world zone (its outline), or one of the signs the icon sets lack */
  sign: WorldZone | DrawnSign;
  /** Width and height in px, default 24 */
  size?: number;
  className?: string;
  style?: CSSProperties;
}

/**
 * The aisle signs `packages/ui` draws itself, at the icons' pen line: a world zone's
 * outline, the salt shaker, the squeeze bottle. The other aisles take a Tabler icon on the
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
