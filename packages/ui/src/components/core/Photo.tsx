import { useId, type CSSProperties, type ReactNode } from "react";
import { imageAttrs, imageSrc, type ImageSource } from "./image";
import styles from "./Photo.module.css";
import {
  ATTACH_AT,
  Attachments,
  attachSpots,
  type Attach,
  type AttachAt,
  type AttachFinish,
  type AttachInk,
} from "./attach";
import { CrumpleFilter, type CrumpleSettings } from "./crumple";
import { hashStr, jitter, seededRandom } from "../../seed";
import { tiltRotate } from "../../display";
import { useUiTranslation } from "../../i18n/i18n";

/** The picture's edge: cleanly cut, crumpled, or torn on one side. */
export type PhotoEdge = "cut" | "crumpled" | "torn";
/** Strength of the edge effect. */
export type PhotoEdgeLevel = "light" | "heavy";
/** The torn side of a magazine page. */
export type PhotoTornSide = "top" | "right" | "bottom" | "left";
/** "Old postcard" aging — `true` means "light". */
export type PhotoPostcard = boolean | "light" | "heavy";
export type PhotoInk = AttachInk;
export type PhotoAttach = Attach;
export type PhotoAttachAt = AttachAt;
export type PhotoAttachFinish = AttachFinish;

/**
 * A picture pasted into the journal, without the Polaroid frame — a print, a
 * torn-out magazine page, an old postcard. The edge is a choice (`edge`:
 * cleanly cut, crumpled, torn on one side), the postcard layers over any edge
 * (`postcard`: sepia toning, deckled cream margin, yellowed edges, foxing,
 * worn corners). Without `image`, the striped « [croquis : …] » placeholder
 * (“[sketch: …]” in English). A "pasted" object: it accepts a `tilt` and one
 * or two fasteners (tape, staple, pushpin, paperclip), like the Polaroid.
 * Everything that varies — torn side, teeth, fringe, ripple, creases, nicks,
 * foxing, the fasteners' and the caption's lean — derives from a seed: `seed`
 * when given (a stable id, so a page reads the same in every language),
 * otherwise drawn from the content. The same photo always wears the same way.
 * The handwritten caption is written on the page, below the pasted object.
 * @startingPoint section="Core" subtitle="Print, torn-out magazine page or old postcard, held by a paperclip" viewport="760x560"
 */
export interface PhotoProps {
  /** The photo — a URL, or `{ src, width, height }` so the page keeps its room; otherwise the striped « [croquis : …] » placeholder (“[sketch: …]”, `photo.sketch`) */
  image?: ImageSource;
  /** The page's main picture: fetched at once instead of lazily — one per page at most */
  priority?: boolean;
  /** Image alt text (default: the handwritten caption if it is text, otherwise "") */
  alt?: string;
  /** Placeholder caption when there is no image (default = caption, else « photo ») */
  imageNote?: string;
  /**
   * Seed of everything that varies (torn side, teeth, fringe, ripple, creases, foxing, the
   * fasteners' and the caption's lean) — a stable id (the recipe's or the place's), never a
   * displayed text: when given, it is the only input, so the photo wears the same way in every
   * language. Default: the printed caption, the handwritten caption, `imageNote` and `alt`, else
   * the image URL.
   */
  seed?: string;
  /**
   * Picture proportions, as a CSS `aspect-ratio` (e.g. "3 / 2", "4 / 5"): the
   * photo is then cropped (`object-fit: cover`). Without a ratio, it keeps its
   * natural proportions — and the placeholder takes "3 / 2".
   */
  ratio?: string;
  /** Width in px (default 300), always capped by the column (`max-width: 100%`) */
  width?: number;
  /**
   * Handwritten caption, written in marker ON THE PAGE below the photo —
   * outside the pasted object (lowercase, explorer voice)
   */
  caption?: ReactNode;
  /** Marker ink: "black" (charcoal, default) or one of the 8 other stamp inks */
  ink?: PhotoInk;
  /**
   * The postcard's PRINTED caption (« HÀ NỘI — Le lac Hoàn Kiếm »), in small
   * caps in the margin below the picture — ignored without `postcard`
   */
  postcardCaption?: string;
  /**
   * Picture edge: "cut" (cleanly cut, default) | "crumpled" (crumpled edges,
   * legible center, rippled outline) | "torn" (a single torn side, with a
   * paper fringe between the ink and the page)
   */
  edge?: PhotoEdge;
  /** Edge strength: "light" (default) | "heavy" (wider crumpled band, deeper bite) */
  edgeLevel?: PhotoEdgeLevel;
  /** Torn side, for `edge="torn"` only — default: drawn from the seed */
  tornSide?: PhotoTornSide;
  /**
   * Old postcard: true/"light" | "heavy" — sepia toning, cream margin with
   * deckled edges, yellowing and foxing, worn corners. Combinable with any
   * `edge`: when torn, the torn side replaces the deckle; when crumpled, the
   * band of creases runs over the whole card, margin included.
   */
  postcard?: PhotoPostcard;
  /**
   * Fastener "laid down by hand": "tape" | "staple" | "pin" (pushpin)
   * | "paperclip" (pinched on the edge: a third of it sticks out past it) — none by default
   */
  attach?: PhotoAttach;
  /**
   * Where to place it: a single spot ("top" | "top-left" | "top-right" | "bottom-left" | "bottom-right"),
   * or two fasteners with "corners" (top left + top right) | "diagonal" (top left + bottom right) —
   * default: "top" for tape and pushpin, "top-left" for staple and paperclip. Placed on the
   * pasted object, never below the handwritten caption.
   */
  attachAt?: PhotoAttachAt;
  /** Fastener tint — default: yellowed amber (tape), sepia steel (staple), charcoal (pushpin), bare steel (paperclip, which an ink coats in plastic) */
  attachInk?: PhotoInk;
  /** Tape finish — "translucent" (default) | "kraft". No effect on staple/pin/paperclip. */
  attachFinish?: PhotoAttachFinish;
  /** Fastener angle, in degrees — added to the anchor spot's natural angle (paperclip: 0 at the top, 180 at the bottom), instead of the small deterministic tilt */
  attachAngle?: number;
  /** Rotation in degrees — an object "pasted into the journal", use --tilt-1..3 (−3 to 2). None by default. */
  tilt?: number;
  style?: CSSProperties;
}

const SIDES: readonly PhotoTornSide[] = ["top", "right", "bottom", "left"];

/** The handwritten caption's lean: from the seed when given, else from its words; fixed for markup. */
const captionTilt = (seed: string | undefined, text: string | undefined) =>
  seed !== undefined ? jitter(seed, 1.2) : text ? jitter(text, 1.2) : -0.8;

/** A point on an edge: position along the edge (0 → 1, clockwise), depth in px. */
type Pt = readonly [along: number, depth: number];

const pct = (u: number) => `${Math.round(u * 10000) / 100}%`;
const px = (d: number) => `${Math.round(Math.max(0, d) * 10) / 10}px`;

/* Along the edge the position is in %, the depth in px — like the StoryCard
   note: the teeth stretch with the photo, their bite never does. */
function place(side: PhotoTornSide, [u, d]: Pt): string {
  if (side === "top") return `${pct(u)} ${px(d)}`;
  if (side === "right") return `calc(100% - ${px(d)}) ${pct(u)}`;
  if (side === "bottom") return `${pct(1 - u)} calc(100% - ${px(d)})`;
  return `${px(d)} ${pct(1 - u)}`;
}

/** Outline as a `clip-path`: each given side follows its points, the others stay straight. */
function outline(edges: Partial<Record<PhotoTornSide, readonly Pt[]>>): string {
  const pts: string[] = [];
  for (const side of SIDES) {
    const e = edges[side];
    /* A straight side only sets its end corner: the next side starts again
       from there, along the same edge. */
    pts.push(...(e ?? [[1, 0] as const]).map((p) => place(side, p)));
  }
  return `polygon(${pts.join(", ")})`;
}

/** Smooth noise in [0, 1]: `k` drawn values, joined by cosine interpolation. */
function smoothNoise(rnd: () => number, k: number): (u: number) => number {
  const c = Array.from({ length: k + 1 }, rnd);
  return (u) => {
    const x = Math.min(Math.max(u, 0), 0.99999) * k;
    const i = Math.floor(x);
    const t = (1 - Math.cos((x - i) * Math.PI)) / 2;
    return c[i] * (1 - t) + c[i + 1] * t;
  };
}

/** Bite of a torn page, in px — `heavy` bites deeper, with a wider fringe. */
const TEAR = {
  light: { fiber: 1.6, wander: 4, jag: 0.9, fringe: [0.7, 6] },
  heavy: { fiber: 2.4, wander: 6.5, jag: 1.4, fringe: [1.4, 10.5] },
} as const;

/**
 * Torn-out magazine page: two distinct tears on the same side. The paper
 * gives way along a fine, fibrous line; the ink — the picture — comes away
 * further in, along a line of its own. Between the two, the paper's cream
 * fringe, of irregular width: the signature of a torn-out page. Both lines
 * follow the same slow drift (a tear never runs straight), and the ink always
 * stays inside the paper.
 */
function tear(seed: number, level: PhotoEdgeLevel) {
  const rnd = seededRandom(seed);
  const { fiber, wander, jag, fringe } = TEAR[level];
  const drift = smoothNoise(rnd, 5);
  const width = smoothNoise(rnd, 7);
  /* Baseline depth of the paper's tear, under the drift: the fibers poking
     out of it toward the outside have room to be drawn. */
  const base = (u: number) => fiber + drift(u) * wander;

  const paper: Pt[] = [];
  const N = 84;
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const d = base(u) + rnd() * jag;
    if (i > 0 && i < N && rnd() < 0.14) {
      /* A fiber: a very thin spike sticking out past the tear. */
      const e = 0.0022;
      paper.push([u - e, d], [u, d - 0.6 - rnd() * (fiber - 0.4)], [u + e, d]);
    } else paper.push([u, d]);
  }

  const ink: Pt[] = [];
  const M = 46;
  const [fMin, fMax] = fringe;
  for (let i = 0; i <= M; i++) {
    const u = i / M;
    /* A mostly narrow fringe, with a wider tongue of paper every so often. */
    const f = fMin + (fMax - fMin) * width(u) ** 1.7 + rnd() * 0.7;
    ink.push([u, base(u) + jag + f]);
  }

  const grip = paper.reduce((s, [, d]) => s + d, 0) / paper.length;
  return { paper, ink, grip };
}

/** The corner each side starts from, pulled in by `a` along the side and by `b` inward. */
function corner(side: PhotoTornSide, a: number, b: number): string {
  if (side === "top") return `${px(a)} ${px(b)}`;
  if (side === "right") return `calc(100% - ${px(b)}) ${px(a)}`;
  if (side === "bottom") return `calc(100% - ${px(a)}) calc(100% - ${px(b)})`;
  return `${px(b)} calc(100% - ${px(a)})`;
}

/**
 * Rippled outline of a crumpled photo: a gentle ripple, in px, on all four
 * sides. Each corner is a vertex shared by its two sides — without it, a side
 * would start again from the edge of the box and the corner would stick up a
 * little ear above the ripple.
 */
function ripple(seed: number, level: PhotoEdgeLevel) {
  const rnd = seededRandom(seed);
  const amp = level === "heavy" ? 3.4 : 1.7;
  const pts: string[] = [];
  let sum = 0;
  let count = 0;
  const N = 28;
  for (const side of SIDES) {
    const wave = smoothNoise(rnd, 6);
    const at = (u: number) => amp * wave(u) + rnd() * 0.3;
    /* The corner pulls in on both axes: this side's depth, and another one,
       drawn within the same amplitude, for the side arriving at it. */
    pts.push(corner(side, amp * rnd(), at(0)));
    for (let i = 1; i < N; i++) {
      const d = at(i / N);
      sum += d;
      count++;
      pts.push(place(side, [i / N, d]));
    }
  }
  return { clip: `polygon(${pts.join(", ")})`, grip: sum / count };
}

/**
 * Creases of a crumpled photo, centered on gray (`midtone`): a card-stock
 * print breaks into a few wide creases that catch the light on one side and
 * the shadow on the other. Only three octaves and a gain under 1 — any more
 * fine facets or harder ridges, and the print turns into tinfoil. The band
 * carrying them fades out toward the center (see the CSS).
 */
const CRUMPLE: Record<PhotoEdgeLevel, CrumpleSettings> = {
  light: { freq: "0.022 0.026", octaves: 3, relief: 5, depth: 0.85, midtone: true },
  heavy: { freq: "0.016 0.02", octaves: 3, relief: 6, depth: 1, midtone: true },
};

/**
 * Foxing on an old card: small brown spots, drawn from the seed, mostly near
 * the edges. Only their size and position come from here — the color stays
 * in the CSS (`--fox-1`, `--fox-2`).
 */
function foxing(seed: number, level: PhotoEdgeLevel): string {
  const rnd = seededRandom(seed ^ 0x5eed);
  const n = level === "heavy" ? 17 : 8;
  const spots: string[] = [];
  for (let i = 0; i < n; i++) {
    let x = rnd() * 100;
    let y = rnd() * 100;
    if (rnd() < 0.6) {
      /* Pulled toward an edge: moisture seeps in from the card's edges. */
      const near = rnd() * 13;
      if (rnd() < 0.5) x = rnd() < 0.5 ? near : 100 - near;
      else y = rnd() < 0.5 ? near : 100 - near;
    }
    const big = level === "heavy" && rnd() < 0.3;
    const r = Math.round((big ? 4 + rnd() * 5 : 0.7 + rnd() * 1.9) * 10) / 10;
    const tone = big || rnd() < 0.5 ? "var(--fox-2)" : "var(--fox-1)";
    spots.push(
      `radial-gradient(circle ${r}px at ${Math.round(x * 10) / 10}% ${Math.round(y * 10) / 10}%, ` +
        `${tone}, transparent)`,
    );
  }
  return spots.join(", ");
}

export function Photo({
  image,
  priority,
  alt,
  imageNote,
  seed: seedText,
  ratio,
  width = 300,
  caption,
  ink = "black",
  postcardCaption,
  edge = "cut",
  edgeLevel = "light",
  tornSide,
  postcard = false,
  attach,
  attachAt,
  attachInk,
  attachFinish = "translucent",
  attachAngle,
  tilt,
  style,
}: PhotoProps) {
  /* useId() punctuates its identifier, which is unreadable in a CSS url(): only
     the alphanumerics are kept (see StoryCard). */
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { t } = useUiTranslation();
  const text = typeof caption === "string" ? caption : undefined;
  const aged = postcard === true ? "light" : postcard || undefined;
  /* The seed is the given id, or comes from the content — never from the
     render; the image URL is only a last resort — it changes between dev and
     build. */
  const key =
    seedText ??
    ([postcardCaption, text, imageNote, alt].filter(Boolean).join(" ") ||
      (image && imageSrc(image)) ||
      "");
  const seed = hashStr(key);

  const side = edge === "torn" ? (tornSide ?? SIDES[seed % 4]) : undefined;
  const torn = side && { side, ...tear(seed, edgeLevel) };
  /* A postcard creases without rippling: the card stock keeps its outline
     (and its deckle) even when crumpled. */
  const rippled = edge === "crumpled" && !aged ? ripple(seed, edgeLevel) : undefined;
  const paperClip = torn ? outline({ [torn.side]: torn.paper }) : rippled?.clip;
  const inkClip = torn && outline({ [torn.side]: torn.ink });
  /* The fringe alone: from the edge up to the ink's tear. */
  const fringeClip =
    torn &&
    `polygon(${[...torn.ink, [1, 0] as const, [0, 0] as const].map((p) => place(torn.side, p)).join(", ")})`;
  const grip = torn?.grip ?? rippled?.grip;

  const crumpleId = `ph${uid}c`;
  const fiberId = `ph${uid}f`;
  const printed = aged && postcardCaption ? postcardCaption : undefined;
  /* Torn along the bottom, the card doesn't lose its caption: it moves up into the top margin. */
  const printedOnTop = side === "bottom";
  /* A fastener on the bottom edge sticks out below the object: the caption makes room. */
  const low =
    !!attach && attachSpots(attachAt ?? ATTACH_AT[attach]).some((s) => s.startsWith("bottom"));

  const printedLine = printed && (
    <span className={`${styles.printed} ${printedOnTop ? styles.printedTop : ""}`}>{printed}</span>
  );

  return (
    <figure
      className={`${styles.photo} ${styles[ink]}`}
      data-edge={edge}
      data-edge-level={edge === "cut" ? undefined : edgeLevel}
      data-torn-side={side}
      data-postcard={aged}
      data-attach-low={low || undefined}
      style={{ width, ...style }}
    >
      <div
        className={styles.object}
        style={
          {
            ...(tilt ? { transform: tiltRotate(tilt) } : null),
            ...(grip !== undefined ? { "--ph-grip": `${Math.round(grip * 10) / 10}px` } : null),
          } as CSSProperties
        }
      >
        <div className={styles.sheet}>
          <div
            className={styles.paper}
            style={
              {
                clipPath: paperClip,
                ...(aged
                  ? { "--dk-k": 0.9 + (seed % 21) / 100, "--foxing": foxing(seed, aged) }
                  : null),
              } as CSSProperties
            }
          >
            {torn && (
              <div
                className={styles.fibers}
                style={{ filter: `url(#${fiberId})`, clipPath: fringeClip }}
                aria-hidden="true"
              />
            )}
            <div className={styles.plate} style={{ clipPath: inkClip }}>
              {printedOnTop && printedLine}
              <div
                className={`${styles.print} ${ratio ? styles.fill : ""}`}
                style={{ aspectRatio: ratio ?? (image ? undefined : "3 / 2") }}
              >
                {image ? (
                  <img
                    className={styles.img}
                    {...imageAttrs(image, { priority, drawnWidth: width })}
                    alt={alt ?? text ?? ""}
                  />
                ) : (
                  <span className={styles.ph}>
                    {t("photo.sketch", { subject: imageNote || text || t("photo.subject") })}
                  </span>
                )}
              </div>
              {!printedOnTop && printedLine}
            </div>
            {aged && <div className={styles.age} aria-hidden="true" />}
            {edge === "crumpled" && (
              <div
                className={styles.crumple}
                style={{ filter: `url(#${crumpleId})` }}
                aria-hidden="true"
              />
            )}
          </div>
        </div>
        {(edge === "crumpled" || torn) && (
          <svg className={styles.defs} aria-hidden="true" focusable="false">
            {edge === "crumpled" && (
              <CrumpleFilter id={crumpleId} seed={seed} {...CRUMPLE[edgeLevel]} />
            )}
            {torn && (
              /* The fringe's fibers: noise stretched across the tear, pale
                 brown, on the layer cut to the fringe. */
              <filter id={fiberId} x="0" y="0" width="100%" height="100%">
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency={side === "top" || side === "bottom" ? "0.9 0.05" : "0.05 0.9"}
                  numOctaves={2}
                  seed={seed % 9973}
                />
                <feColorMatrix
                  type="matrix"
                  values="0 0 0 0 0.55  0 0 0 0 0.47  0 0 0 0 0.34  1.1 0 0 0 -0.52"
                />
                <feComposite in2="SourceGraphic" operator="in" />
              </filter>
            )}
          </svg>
        )}
        {attach && (
          <Attachments
            kind={attach}
            at={attachAt}
            ink={attachInk}
            finish={attachFinish}
            angle={attachAngle}
            seed={key}
          />
        )}
      </div>
      {caption && (
        <figcaption className={styles.caption}>
          <span style={{ transform: tiltRotate(captionTilt(seedText, text)) }}>{caption}</span>
        </figcaption>
      )}
    </figure>
  );
}
