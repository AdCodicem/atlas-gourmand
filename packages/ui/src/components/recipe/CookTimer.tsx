import type { CSSProperties } from "react";
import { useUiTranslation } from "../../i18n/i18n";
import { formatClock, type TimerStatus } from "./timers";
import styles from "./CookTimer.module.css";

/**
 * A kitchen timer at work, as the cooking mode shows it: the countdown, then its controls,
 * grouped on the right in a fixed order — the first slot pauses or resumes, and offers one more
 * minute once the timer rings; then « remettre à zéro » ("reset"); then stop. Every word comes
 * from the `ui` catalog (`cookTimer.*`), in the language of the app's i18next instance.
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
  /** The step it times (« Le bouillon »), in the page's language — written by the `row` shape */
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

/* Inline copies of Tabler's shapes, at the brand's stroke: player-pause, player-play, rotate,
   stopwatch, player-stop. */
const PauseSign = () => (
  <svg {...svg}>
    <path d="M6 6a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v12a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1z" />
    <path d="M14 6a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v12a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1z" />
  </svg>
);
const PlaySign = () => (
  <svg {...svg}>
    <path d="M7 4v16l13 -8z" />
  </svg>
);
const ResetSign = () => (
  <svg {...svg}>
    <path d="M19.95 11a8 8 0 1 0 -.5 4m.5 5v-5h-5" />
  </svg>
);
const TimerSign = () => (
  <svg {...svg}>
    <path d="M5 13a7 7 0 1 0 14 0a7 7 0 0 0 -14 0z" />
    <path d="M14.5 10.5l-2.5 2.5" />
    <path d="M17 8l1 -1" />
    <path d="M14 3h-4" />
  </svg>
);
const StopSign = () => (
  <svg {...svg}>
    <path d="M5 7a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2z" />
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
  const { t } = useUiTranslation();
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
        aria-label={label ? t("cookTimer.groupOf", { label }) : t("cookTimer.group")}
      >
        {variant === "row" && label && <span className={styles.label}>{label}</span>}
        {onAdjust ? (
          <button
            type="button"
            className={styles.time}
            style={timeStyle}
            aria-label={t("cookTimer.adjust", { time })}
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
              aria-label={t("cookTimer.snooze")}
              title={t("cookTimer.snooze")}
              onClick={onSnooze}
            >
              <TimerSign />
              <span aria-hidden="true">{t("cookTimer.snoozeSign")}</span>
            </button>
          ) : status === "running" ? (
            <button
              type="button"
              className={styles.icon}
              aria-label={t("cookTimer.pause")}
              onClick={onPause}
            >
              <PauseSign />
            </button>
          ) : (
            <button
              type="button"
              className={styles.icon}
              aria-label={t("cookTimer.resume")}
              onClick={onResume}
            >
              <PlaySign />
            </button>
          )}
          <button
            type="button"
            className={styles.icon}
            aria-label={t("cookTimer.reset")}
            title={t("cookTimer.resetTitle")}
            onClick={onReset}
          >
            <ResetSign />
          </button>
          <button
            type="button"
            className={styles.icon}
            aria-label={t("cookTimer.stop")}
            onClick={onStop}
          >
            <StopSign />
          </button>
        </span>
      </div>
    </div>
  );
}
