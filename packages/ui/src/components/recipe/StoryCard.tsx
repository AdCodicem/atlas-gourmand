import { useId, type CSSProperties, type ReactNode } from "react";
import { useHeadingLevel, type HeadingLevel } from "../core/heading";
import styles from "./StoryCard.module.css";
import {
  Attachments,
  type Attach,
  type AttachAt,
  type AttachFinish,
  type AttachInk,
} from "../core/attach";
import { CrumpleFilter, type CrumpleSettings } from "../core/crumple";
import { hashStr, jitter, seededRandom } from "../../seed";
import { tiltRotate } from "../../display";
import { useUiTranslation } from "../../i18n/i18n";

export type StoryCardAttach = Attach;
export type StoryCardAttachAt = AttachAt;
export type StoryCardAttachFinish = AttachFinish;
export type StoryCardInk = AttachInk;
/** Crumple intensity — `true` means "light". */
export type StoryCardCrumple = boolean | "light" | "heavy";

/**
 * « Carnet de route » handwritten note — the story of the dish: its facts, reported, impersonal.
 * A sheet torn out of a journal, laid on the page: torn edges, lightly crumpled
 * paper, horizontal ruling under the handwritten story. A "pasted" object like
 * the Polaroid: it tilts and accepts a fastener (tape, staple, pushpin,
 * paperclip). Tear, creases and tilt derive from a deterministic seed —
 * `seed` when given, else title + place — the same note always crumples the
 * same way, never any randomness at render time. Give it a stable id (the
 * recipe's) and the note tears identically in every language.
 * @startingPoint section="Recipe" subtitle="Handwritten note on crumpled paper, a sheet torn from the journal" viewport="720x480"
 */
export interface StoryCardProps {
  /** Default « Carnet de route », in the reader's language (the catalog's `storyCard.title`) */
  title?: string;
  /** Icon (e.g. notebook, compass) */
  icon?: ReactNode;
  /** Signature, rendered « — … » in handwriting on the last line: a story's place, in its local spelling */
  place?: string;
  /** The story — on a recipe, its facts, impersonal (history, recognition, how it is eaten, today) */
  children: ReactNode;
  /**
   * The story's lettering: handwritten (Patrick Hand, default) or Lora italic.
   * Pass `false` for long stories, more comfortable to read in serif.
   */
  hand?: boolean;
  /** Paper crumple: true/"light" (default), "heavy" (a sheet handled many times), false (smooth paper) */
  crumple?: StoryCardCrumple;
  /** Fastener "applied by hand": "tape" | "staple" | "pin" (pushpin) | "paperclip" (pinched on the edge) — none by default */
  attach?: StoryCardAttach;
  /**
   * Where to put it: a single spot ("top" | "top-left" | "top-right" | "bottom-left" | "bottom-right"),
   * or two fasteners with "corners" | "diagonal" — default: "top" for tape
   * and pushpin, "top-left" for staple and paperclip (always perpendicular
   * to the edge it grips, flipped on the bottom edge)
   */
  attachAt?: StoryCardAttachAt;
  /** Fastener tint — default: yellowed amber (tape), sepia steel (staple), charcoal (pushpin), bare steel (paperclip, which an ink sheathes in plastic) */
  attachInk?: StoryCardInk;
  /** Tape finish — "translucent" (default) | "kraft". No effect on staple/pin/paperclip. */
  attachFinish?: StoryCardAttachFinish;
  /** Fastener angle, in degrees — added to the anchor point's natural angle (paperclip: 0 at the top, 180 at the bottom), in place of the small deterministic tilt */
  attachAngle?: number;
  /** Rotation in degrees — an object "pasted into the journal". Defaults to a deterministic tilt ≤ 1.2°; `0` lays the sheet straight. */
  tilt?: number;
  /** Forces the heading's level — default: its `Section`'s */
  headingLevel?: HeadingLevel;
  /**
   * The only input of the randomness when given — tear, creases, tilt, fastener: a stable id (the
   * recipe's), so the note is the same sheet in every language. Absent, they derive from the
   * title and the place, as written (the default title counting as « Carnet de route » in every
   * language).
   */
  seed?: string;
  style?: CSSProperties;
}

/**
 * Paper creases — a single slider: relief amplitude and shadow depth. The
 * relief itself (turbulence lit at a grazing angle, multiplied over the sheet)
 * is shared with the map and the photo: `core/crumple.tsx`.
 */
const CRUMPLE: Record<"light" | "heavy", CrumpleSettings> = {
  light: { freq: "0.013 0.016", octaves: 4, relief: 1.6, depth: 0.3 },
  heavy: { freq: "0.010 0.013", octaves: 5, relief: 2.7, depth: 0.48 },
};

/**
 * Outline of a torn-out sheet, as a `clip-path`. Along the edge the position
 * is in %, the tooth depth in px: the teeth stretch with the note's width,
 * never their bite. The left edge bites harder — that's where the page left
 * the journal.
 */
function tornEdge(seed: number): string {
  const rnd = seededRandom(seed);
  const pts: string[] = [];
  const bite = (depth: number) => `${Math.round(rnd() * depth * 10) / 10}px`;
  const along = (i: number, n: number) => `${Math.round((i / n) * 1000) / 10}%`;
  const H = 15; // teeth on the horizontal edges
  const V = 11; // teeth on the vertical edges

  for (let i = 0; i <= H; i++) pts.push(`${along(i, H)} ${bite(3)}`);
  for (let i = 1; i <= V; i++) pts.push(`calc(100% - ${bite(3)}) ${along(i, V)}`);
  for (let i = H - 1; i >= 0; i--) pts.push(`${along(i, H)} calc(100% - ${bite(3)})`);
  for (let i = V - 1; i >= 1; i--) pts.push(`${bite(5.5)} ${along(i, V)}`);

  return `polygon(${pts.join(", ")})`;
}

/** What the default title seeds with — the French title it has always been, in every language. */
const DEFAULT_TITLE_SEED = "Carnet de route";

export function StoryCard({
  title,
  icon,
  place,
  children,
  hand = true,
  crumple = true,
  attach,
  attachAt,
  attachInk,
  attachFinish = "translucent",
  attachAngle,
  tilt,
  headingLevel,
  seed: givenSeed,
  style,
}: StoryCardProps) {
  const { t } = useUiTranslation();
  const Title = `h${useHeadingLevel(headingLevel)}` as const;
  /* useId() punctuates its identifier (":r0:", "«r0»" depending on the React
     version): unreadable in a CSS url(), so only the alphanumerics are kept. */
  const fid = `sc${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  // The default title seeds as it always has, in French, so a note without a title tears alike in
  // every language; a given seed is all there is to it.
  const key = givenSeed ?? `${title ?? DEFAULT_TITLE_SEED}${place ?? ""}`;
  const seed = hashStr(key);
  const level = crumple === true ? "light" : crumple || undefined;
  const angle = tilt ?? jitter(`${key}note`, 1.2);

  return (
    <aside
      className={styles.note}
      style={{ ...(angle ? { transform: tiltRotate(angle) } : null), ...style }}
    >
      <div className={styles.sheet}>
        <div className={styles.paper} style={{ clipPath: tornEdge(seed) }}>
          <div className={styles.inner}>
            <Title className={styles.title}>
              {icon}
              {title ?? t("storyCard.title")}
            </Title>
            <div className={styles.ruled}>
              <p className={`${styles.body} ${hand ? styles.hand : styles.serif}`}>{children}</p>
              {place && <div className={styles.byline}>— {place}</div>}
            </div>
          </div>
          {level && (
            <div className={styles.crumple} style={{ filter: `url(#${fid})` }} aria-hidden="true" />
          )}
        </div>
      </div>
      {level && (
        <svg className={styles.defs} aria-hidden="true" focusable="false">
          <CrumpleFilter id={fid} seed={seed} {...CRUMPLE[level]} />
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
    </aside>
  );
}
