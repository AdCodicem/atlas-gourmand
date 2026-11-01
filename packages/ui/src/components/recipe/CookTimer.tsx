import type { CSSProperties } from "react";
import { formatClock, type TimerStatus } from "./timers";
import styles from "./CookTimer.module.css";

/**
 * A kitchen timer at work, as the cooking mode shows it: the countdown, then its controls,
 * grouped on the right in a fixed order — the first slot pauses or resumes, and offers one more
 * minute once the timer rings; then « remettre à zéro »; then stop.
 *
 * A timer that reached zero blinks, vermilion and paper swapping every half second, until it
 * is stopped or given more time — steady vermilion under `prefers-reduced-motion`. It says so
 * with no words: the cooking mode's screen reader announcement carries them.
 *
 * Stateless: the parent holds the timer (`timers.ts`) and passes what is left; tapping the
 * countdown asks it to open the adjuster (`onAdjust`). Two shapes: `row`, a line of the timers'
 * sheet with the step's name — above the countdown when the line is narrow, before it from
 * 440 px —, and `inline`, inside the step, without the name already written above it.
 * @startingPoint section="Recipe" subtitle="A running kitchen timer and its controls" viewport="420x200"
 */
export interface CookTimerProps {
  /** Seconds left */
  remaining: number;
  status: TimerStatus;
  /** The duration it was started with, in seconds: the countdown keeps the width of its longest reading */
  duration: number;
  /** The step it times (« Le bouillon ») — written by the `row` shape */
  label?: string;
  /** "row" (default): a line of the timers' sheet | "inline": inside the step */
  variant?: "row" | "inline";
  onPause?: () => void;
  onResume?: () => void;
  onReset?: () => void;
  /** One more minute — offered once the timer rings */
  onSnooze?: () => void;
  onStop?: () => void;
  /** Tapping the countdown: the parent opens the adjuster */
  onAdjust?: () => void;
  className?: string;
  style?: CSSProperties;
}

const svg = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

/* Inline copies of Lucide's shapes, at the brand's stroke: pause, play, rotate-ccw, timer, square. */
const PauseSign = () => (
  <svg {...svg}>
    <rect x="14" y="4" width="4" height="16" rx="1" />
    <rect x="6" y="4" width="4" height="16" rx="1" />
  </svg>
);
const PlaySign = () => (
  <svg {...svg}>
    <polygon points="6 3 20 12 6 21 6 3" />
  </svg>
);
const ResetSign = () => (
  <svg {...svg}>
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
  </svg>
);
const TimerSign = () => (
  <svg {...svg}>
    <line x1="10" x2="14" y1="2" y2="2" />
    <line x1="12" x2="15" y1="14" y2="11" />
    <circle cx="12" cy="14" r="8" />
  </svg>
);
const StopSign = () => (
  <svg {...svg}>
    <rect width="18" height="18" x="3" y="3" rx="2" />
  </svg>
);

export function CookTimer({
  remaining,
  status,
  duration,
  label,
  variant = "row",
  onPause,
  onResume,
  onReset,
  onSnooze,
  onStop,
  onAdjust,
  className,
  style,
}: CookTimerProps) {
  const time = status === "ringing" ? "0:00" : formatClock(remaining);
  // The countdown keeps the width of its longest reading, so the controls never move as it ticks.
  const longest = formatClock(Math.max(duration, remaining)).length;
  const timeStyle = { minWidth: `${longest + 0.5}ch` };
  return (
    <div className={[styles.wrap, className].filter(Boolean).join(" ")} style={style}>
      <div
        className={styles.timer}
        data-variant={variant}
        data-status={status}
        role="group"
        aria-label={label ? `Minuteur : ${label}` : "Minuteur"}
      >
        {variant === "row" && label && <span className={styles.label}>{label}</span>}
        {onAdjust ? (
          <button
            type="button"
            className={styles.time}
            style={timeStyle}
            aria-label={`Ajuster le minuteur, ${time}`}
            onClick={onAdjust}
          >
            {time}
          </button>
        ) : (
          <span className={styles.time} style={timeStyle}>
            {time}
          </span>
        )}
        <span className={styles.controls}>
          {status === "ringing" ? (
            <button
              type="button"
              className={styles.snooze}
              aria-label="Encore 1 minute"
              title="Encore 1 minute"
              onClick={onSnooze}
            >
              <TimerSign />
              <span aria-hidden="true">+1</span>
            </button>
          ) : status === "running" ? (
            <button
              type="button"
              className={styles.icon}
              aria-label="Mettre en pause"
              onClick={onPause}
            >
              <PauseSign />
            </button>
          ) : (
            <button type="button" className={styles.icon} aria-label="Reprendre" onClick={onResume}>
              <PlaySign />
            </button>
          )}
          <button
            type="button"
            className={styles.icon}
            aria-label="Remettre le minuteur à zéro"
            title="Remettre à zéro"
            onClick={onReset}
          >
            <ResetSign />
          </button>
          <button
            type="button"
            className={styles.icon}
            aria-label="Arrêter le minuteur"
            onClick={onStop}
          >
            <StopSign />
          </button>
        </span>
      </div>
    </div>
  );
}
