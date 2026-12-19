import type { CSSProperties, ReactNode } from "react";
import { useHeadingLevel, type HeadingLevel } from "../core/heading";
import styles from "./RecipeSteps.module.css";

/** A step of the route: the gesture, its stated duration, the journal's aside. */
export interface RecipeStep {
  /** The gesture in two or three words (« Le bouillon », « L'écume ») — not a sentence */
  title?: string;
  /**
   * The gesture, in the infinitive (« Faire dorer l'ail ») — a sentence, or a list of one
   * action a line that marks itself `data-route-marks`: its dots then sit on the route's line,
   * where `--route-mark-x` says, and the last step's line runs down to them
   */
  body: ReactNode;
  /** Stated duration or resting time (« 3 h », « une nuit au frais ») — an announcement, never a timer */
  duration?: string;
  /** Handwritten aside: what was learned on the spot, never one more instruction */
  note?: string;
  /**
   * An image the gesture needs to be understood (the fold of a dumpling, the color a roux
   * should reach): part of the instruction, shown right under it — and kept in the cooking
   * mode, where `aside` is not.
   */
  figure?: ReactNode;
  /**
   * Object pasted onto the step — the gesture shown in a photo (`Polaroid`), the anecdote
   * that deserves its own sheet (`StoryCard`). Laid under the instruction, outside its
   * measure: it carries its own width.
   */
  aside?: ReactNode;
}

/**
 * The route to follow — the recipe's steps traced as an itinerary: numbered
 * milestones circled in ink, linked by the journal's dotted line. All of the
 * geometry derives from the milestone's diameter, which the container tightens.
 * @startingPoint section="Recipe" subtitle="The steps traced as a dotted itinerary" viewport="720x560"
 */
export interface RecipeStepsProps {
  /** The steps in order — one per gesture, never two gestures in the same step */
  steps: RecipeStep[];
  /** Number of the first milestone (default 1) — to split the route in two stages (the day before / the day itself) */
  start?: number;
  /** Forces the heading's level — default: its `Section`'s */
  headingLevel?: HeadingLevel;
  style?: CSSProperties;
}

export function RecipeSteps({ steps = [], start = 1, headingLevel, style }: RecipeStepsProps) {
  const Title = `h${useHeadingLevel(headingLevel)}` as const;
  return (
    // `list-style: none` costs the list semantics under VoiceOver: role="list" restores them.
    <ol className={styles.route} role="list" start={start} style={style}>
      {steps.map((step, i) => (
        <li key={i} className={styles.step}>
          {/* The order is already carried by the list: the milestone is only its drawing. */}
          <span className={styles.num} aria-hidden="true">
            {start + i}
          </span>
          <div className={styles.body}>
            {(step.title || step.duration) && (
              <div className={styles.head}>
                {step.title && <Title className={styles.title}>{step.title}</Title>}
                {step.duration && <span className={styles.duration}>{step.duration}</span>}
              </div>
            )}
            {/* `body` accepts JSX (an emphasis, a link): never a <p>. */}
            <div className={styles.text}>{step.body}</div>
            {step.figure && <div className={styles.figure}>{step.figure}</div>}
            {step.note && <p className={styles.note}>{step.note}</p>}
            {step.aside && <div className={styles.aside}>{step.aside}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}
