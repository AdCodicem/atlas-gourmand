import type { CSSProperties, ReactNode } from "react";
import { imageAttrs, type ImageSource } from "./image";
import styles from "./Polaroid.module.css";
import { Attachments, type Attach, type AttachAt, type AttachFinish } from "./attach";
import { jitter } from "../../seed";
import { tiltRotate } from "../../display";

export type PolaroidFormat = "instax" | "wide";
export type PolaroidAttach = Attach;
export type PolaroidAttachAt = AttachAt;
export type PolaroidAttachFinish = AttachFinish;
export type PolaroidInk =
  "black" | "red" | "blue" | "green" | "purple" | "sepia" | "teal" | "rust" | "bordeaux";

/**
 * Instant photo "pasted into the journal" — cream frame, marker-pen caption.
 * Two film formats, with exact proportions whatever the width: "instax"
 * (portrait, 54 × 86 mm film, 46 × 62 window) and "wide" (landscape,
 * 108 × 86 mm film, 99 × 62 window); both keep the thick bottom band where
 * the caption is written. Without `image`, the window shows the striped
 * « [croquis : …] » placeholder. A "pasted" object: it accepts a `tilt` and an
 * `attach` fastener (tape, staple, pushpin, paperclip), unlike functional UI.
 * @startingPoint section="Core" subtitle="Instant photo, marker-pen caption, tape, staple, pushpin or paperclip — Instax and Wide" viewport="820x620"
 */
export interface PolaroidProps {
  /** Film format: "instax" (portrait, default) | "wide" (landscape) */
  format?: PolaroidFormat;
  /** The sketch/photo — a URL, or `{ src, width, height }` so the page keeps its room; otherwise the striped placeholder */
  image?: ImageSource;
  /** The page's main picture: fetched at once instead of lazily — one per page at most */
  priority?: boolean;
  /** Placeholder caption when there is no image (default = caption) */
  imageNote?: string;
  /** Image alt text (default: the caption; "" if purely decorative) */
  alt?: string;
  /** Handwritten marker-pen caption, in the bottom band (lowercase, explorer voice) */
  caption?: ReactNode;
  /** Marker ink: "black" (charcoal, default) or one of the 8 other stamp inks */
  ink?: PolaroidInk;
  /**
   * Fastener "laid down by hand": "tape" (torn edges) | "staple" | "pin" (pushpin)
   * | "paperclip" (pinched on the edge: a third of it sticks out past it) — none by default
   */
  attach?: PolaroidAttach;
  /**
   * Where to place it: a single spot ("top" | "top-left" | "top-right" | "bottom-left" | "bottom-right"),
   * or two fasteners with "corners" (top left + top right) | "diagonal" (top left + bottom right) —
   * default: "top" for tape and pushpin, "top-left" for staple and paperclip. The paperclip stays
   * perpendicular to the edge it grips: upright on the top edge, even near the corner, flipped on the bottom edge.
   */
  attachAt?: PolaroidAttachAt;
  /** Fastener tint — default: yellowed amber (tape), sepia steel (staple), charcoal (pushpin), bare steel (paperclip, which an ink coats in plastic) */
  attachInk?: PolaroidInk;
  /** Tape finish — "translucent" (yellowed tape that lets the paper show through, default) | "kraft" (matte crepe paper, opaque). No effect on staple/pin/paperclip. */
  attachFinish?: PolaroidAttachFinish;
  /** Fastener angle, in degrees — added to the anchor spot's natural angle (0 at the top, ±45 in the corners; paperclip: 0 at the top, 180 at the bottom) instead of the small deterministic tilt. E.g. 18 leans the pushpin. */
  attachAngle?: number;
  /** Frame width in px (default 260 for instax, 440 for wide) — the height follows the format */
  width?: number;
  /** Rotation in degrees — an object "pasted into the journal", use --tilt-1..3 (−3 to 2) */
  tilt?: number;
  style?: CSSProperties;
}

export function Polaroid({
  format = "instax",
  image,
  priority,
  imageNote,
  alt,
  caption,
  ink = "black",
  attach,
  attachAt,
  attachInk,
  attachFinish = "translucent",
  attachAngle,
  width,
  tilt,
  style,
}: PolaroidProps) {
  const text = typeof caption === "string" ? caption : undefined;
  const st: CSSProperties = {
    ...(width !== undefined ? { width } : null),
    ...(tilt ? { transform: tiltRotate(tilt) } : null),
    ...style,
  };
  return (
    <figure
      className={`${styles.frame} ${styles[format]} ${styles[ink]}`}
      data-format={format}
      style={st}
    >
      <div className={styles.inner}>
        <div className={styles.window}>
          {image ? (
            <img
              className={styles.photo}
              {...imageAttrs(image, { priority })}
              alt={alt ?? text ?? ""}
            />
          ) : (
            <span className={styles.ph}>[croquis : {imageNote || text || "photo"}]</span>
          )}
        </div>
        {caption ? (
          <figcaption className={styles.band}>
            <span
              className={styles.caption}
              style={{ transform: tiltRotate(text ? jitter(text, 1.2) : -0.8) }}
            >
              {caption}
            </span>
          </figcaption>
        ) : (
          <div className={styles.band} />
        )}
      </div>
      {attach && (
        <Attachments
          kind={attach}
          at={attachAt}
          ink={attachInk}
          finish={attachFinish}
          angle={attachAngle}
          seed={text ?? imageNote ?? ""}
        />
      )}
    </figure>
  );
}
