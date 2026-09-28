import { useId } from "react";
import styles from "./attach.module.css";
import { jitter } from "../../seed";

/** Fastener "laid down by hand": tape, staple, pushpin or paperclip. */
export type Attach = "tape" | "staple" | "pin" | "paperclip";
/** A single anchor spot — "corners" and "diagonal" (two fasteners) resolve into these. */
export type AttachSpot = "top" | "top-left" | "top-right" | "bottom-left" | "bottom-right";
export type AttachAt = AttachSpot | "corners" | "diagonal";
export type AttachFinish = "translucent" | "kraft";
export type AttachInk =
  "black" | "red" | "blue" | "green" | "purple" | "sepia" | "teal" | "rust" | "bordeaux";

/** Each fastener's natural anchor spot, when `attachAt` isn't given. */
export const ATTACH_AT: Record<Attach, AttachAt> = {
  tape: "top",
  staple: "top-left",
  pin: "top",
  paperclip: "top-left",
};
const SPOT_CLASS: Record<AttachSpot, string> = {
  top: "atTop",
  "top-left": "atTopLeft",
  "top-right": "atTopRight",
  "bottom-left": "atBottomLeft",
  "bottom-right": "atBottomRight",
};
/* Tape and staple follow the corner's diagonal; the pushpin, being round, doesn't. */
const CORNER_ANGLE: Record<Exclude<AttachSpot, "top">, number> = {
  "top-left": -45,
  "top-right": 45,
  "bottom-left": 45,
  "bottom-right": -45,
};

/* Natural angle of a fastener at its anchor spot. The paperclip, for its part,
   always grips an edge at a right angle: upright on the top edge, even near
   the corner, flipped on the bottom edge. */
function naturalAngle(kind: Attach, spot: AttachSpot): number {
  if (kind === "paperclip") return spot.startsWith("bottom") ? 180 : 0;
  return spot === "top" || kind === "pin" ? 0 : CORNER_ANGLE[spot];
}

/*
 * Gem paperclip, in its own coordinate frame: the origin is the point where
 * its axis crosses the gripped edge, positive y toward the object; there it
 * measures 24 units long by 6.6 wide, of which 8 — a third — stick out past
 * the edge. Its box (7 × 32) is centered on that point, empty beyond the tip:
 * that is where it gets anchored and what it rotates around, so the edge line
 * stays a straight line through the origin whatever the angle. A single wire,
 * three bends — the large one (bottom) with the small one nested inside, the
 * middle one (top). Slid onto the sheet, it opens into two tongues: the large
 * one (outer legs, large bend) goes in front, the small one (inner legs, small
 * bend) behind, and the middle bend joining them straddles the edge. Beyond
 * the edge the whole wire shows; on the object, only the front tongue — that
 * is what makes it read as a paperclip rather than a sticker.
 */
const CLIP_FRONT = "M2.95 -6.3V12.7A2.95 2.95 0 0 1 -2.95 12.7V-5.68A1.965 1.965 0 0 1 0.98 -5.68";
const CLIP_BACK = "M0.98 -5.68V12.7A0.98 0.98 0 0 1 -0.98 12.7V-5.6";
/* Round wire, from shadow to light: dark edge, body, lit flank, glint line —
   each tone narrower and shifted toward the light (width and offset as
   fractions of the diameter). */
const WIRE_TONES = [
  { stroke: "var(--att-lo)", w: 1, o: 0 },
  { stroke: "var(--att-mid)", w: 0.64, o: 0.1 },
  { stroke: "var(--att-hi)", w: 0.34, o: 0.2 },
  { stroke: "var(--att-glint)", w: 0.13, o: 0.25 },
] as const;

const r2 = (n: number) => Math.round(n * 100) / 100;

/**
 * The drawn paperclip. `deg` is its total angle on the object, `tilt` its
 * deviation from its natural angle: the back tongue is clipped on the edge
 * line, brought into the paperclip's frame (rotated by −tilt around the pinch
 * point), and the light stays the page's, from the top left, even when flipped.
 */
function Paperclip({
  uid,
  deg,
  tilt,
  coated,
}: {
  uid: string;
  deg: number;
  tilt: number;
  coated: boolean;
}) {
  const cp = `att${uid.replace(/[^a-zA-Z0-9]/g, "")}b`;
  /* Bare steel wire, or plastic-coated — a little thicker. */
  const d = coated ? 0.86 : 0.7;
  /* Offset (−k, −k) toward the top left of the page, rotated by −deg to move
     into the paperclip's frame. */
  const a = (deg * Math.PI) / 180;
  const toward = (o: number) => {
    const k = -o * d;
    return `translate(${r2(k * (Math.cos(a) + Math.sin(a)))} ${r2(k * (Math.cos(a) - Math.sin(a)))})`;
  };
  /* Each tone paints the back tongue then the front one, before the next tone:
     at their junction, at the end of the middle bend, the dark edge of one
     therefore never covers the glint of the other — the wire stays one piece. */
  return (
    <svg viewBox="-3.5 -16 7 32" focusable="false">
      <defs>
        <clipPath id={cp}>
          <rect x="-40" y="-40" width="80" height="40" transform={`rotate(${-tilt})`} />
        </clipPath>
      </defs>
      {WIRE_TONES.map(({ stroke, w, o }) => (
        <g
          key={o}
          fill="none"
          stroke={stroke}
          strokeWidth={Math.round(w * d * 1000) / 1000}
          strokeLinecap="round"
        >
          {/* The clipping lives on an unshifted group: each tone stops exactly
              on the edge, whatever its shift toward the light. */}
          <g clipPath={`url(#${cp})`}>
            <path d={CLIP_BACK} transform={o ? toward(o) : undefined} />
          </g>
          <path d={CLIP_FRONT} transform={o ? toward(o) : undefined} />
        </g>
      ))}
    </svg>
  );
}

/** The effective anchor spots — a single one, or the two of a shorthand. */
export function attachSpots(at: AttachAt): readonly AttachSpot[] {
  if (at === "corners") return ["top-left", "top-right"];
  if (at === "diagonal") return ["top-left", "bottom-right"];
  return [at];
}

/**
 * Photoreal material of the fasteners — the pasted-objects rule: only the
 * material of an object pasted into the journal escapes "no gradients / no
 * transparency", never a UI surface (see readme). Hence the translucent tape,
 * and the metal and plastic carrying a subtle sheen. Kraft tape, for its part,
 * stays opaque — matte crepe paper, fine crosswise striations, nothing like
 * the background's diagonal stripe. Staple and pushpin are drawn, with
 * uniquely-id'd gradients; so is the paperclip, bare steel wire or
 * plastic-coated (see `Paperclip`).
 */
function AttachMark({
  kind,
  finish,
  deg,
  tilt,
  coated,
}: {
  kind: Attach;
  finish: AttachFinish;
  deg: number;
  tilt: number;
  coated: boolean;
}) {
  const uid = useId();
  if (kind === "paperclip") return <Paperclip uid={uid} deg={deg} tilt={tilt} coated={coated} />;
  if (kind === "tape")
    return <span className={finish === "kraft" ? styles.tapeKraft : styles.tapeTranslucent} />;
  if (kind === "staple") {
    const g = `${uid}m`;
    /* Top view: metal crown, dark slits where the wire goes into the paper. */
    return (
      <svg viewBox="0 0 52 14" focusable="false">
        <defs>
          <linearGradient id={g} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: "var(--att-hi)" }} />
            <stop offset="0.45" style={{ stopColor: "var(--att-mid)" }} />
            <stop offset="1" style={{ stopColor: "var(--att-lo)" }} />
          </linearGradient>
        </defs>
        <rect x="2.6" y="4.3" width="2" height="3.6" rx="1" fill="var(--att-slit)" />
        <rect x="47.4" y="4.3" width="2" height="3.6" rx="1" fill="var(--att-slit)" />
        <rect x="5" y="3.2" width="42" height="4.9" rx="2.45" fill={`url(#${g})`} />
        <rect x="6.8" y="3.9" width="38.4" height="1" rx="0.5" fill="rgba(252, 249, 241, 0.5)" />
      </svg>
    );
  }
  const g = `${uid}d`;
  /* Pushpin: plastic dome — light from the top left, needle under the head. */
  return (
    <svg viewBox="0 0 24 26" focusable="false">
      <defs>
        <radialGradient id={g} cx="0.38" cy="0.3" r="0.78">
          <stop offset="0" style={{ stopColor: "var(--att-hi)" }} />
          <stop offset="0.55" style={{ stopColor: "var(--att-mid)" }} />
          <stop offset="1" style={{ stopColor: "var(--att-lo)" }} />
        </radialGradient>
      </defs>
      <path d="M12 16.4v7" stroke="var(--att-needle)" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="12" cy="9.6" r="7.6" fill={`url(#${g})`} />
      <circle cx="12" cy="9.6" r="7.35" fill="none" stroke="var(--att-lo)" strokeWidth="0.5" />
      <ellipse
        cx="9.3"
        cy="6.8"
        rx="2.5"
        ry="1.5"
        transform="rotate(-33 9.3 6.8)"
        fill="rgba(253, 250, 243, 0.55)"
      />
    </svg>
  );
}

export interface AttachmentsProps {
  kind: Attach;
  /** Where to place it — default (`ATTACH_AT`): the fastener's natural spot */
  at?: AttachAt;
  /**
   * Tint — default: yellowed amber (tape), sepia steel (staple), charcoal
   * (pushpin), bare steel (paperclip); an ink plastic-coats the paperclip.
   */
  ink?: AttachInk;
  /** Tape finish — no effect on staple, pushpin and paperclip */
  finish?: AttachFinish;
  /**
   * Forced angle, added to the anchor's natural angle (0 at the top, ±45 in
   * the corners; the paperclip: 0 on the top edge, 180 on the bottom edge),
   * instead of the jitter
   */
  angle?: number;
  /** Seed text: the same note always leans the same way */
  seed?: string;
}

/**
 * The fasteners themselves, absolutely positioned inside the "pasted" object.
 * The host must be `position: relative` and set `--att-unit`, the drawing unit
 * their whole geometry derives from — and `--att-edge` if its drawn edge
 * doesn't sit on its padding box (−1px under a 1px border): the paperclip
 * grips there, and its back tongue vanishes there.
 */
export function Attachments({
  kind,
  at,
  ink,
  finish = "translucent",
  angle,
  seed = "",
}: AttachmentsProps) {
  return (
    <>
      {attachSpots(at ?? ATTACH_AT[kind]).map((spot) => {
        const tilt = angle ?? jitter(`${seed}${kind}${spot}`, 2.5);
        const deg = naturalAngle(kind, spot) + tilt;
        return (
          <span
            key={spot}
            className={`${styles.att} ${styles[kind]} ${styles[SPOT_CLASS[spot]]}${
              ink ? ` ${styles[ink]}` : ""
            }`}
            data-attach={kind}
            data-at={spot}
            style={{ transform: `translate(-50%, -50%) rotate(${deg}deg)` }}
            aria-hidden="true"
          >
            <AttachMark kind={kind} finish={finish} deg={deg} tilt={tilt} coated={!!ink} />
          </span>
        );
      })}
    </>
  );
}
