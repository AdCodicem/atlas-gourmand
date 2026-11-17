import {
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { useUiTranslation } from "../../i18n/i18n";
import { formatClock, parseClock } from "./timers";
import styles from "./TimerDial.module.css";

/**
 * Setting a kitchen timer by hand: what opens when the cook taps a running countdown.
 *
 * A kitchen dial first — one turn is one hour; the handle sits under the finger (its absolute
 * angle, so it never drifts from it), crossing twelve o'clock adds or takes an hour, and winding
 * back past zero rests at 0:00 until the finger comes forward over twelve again. Two ink hands
 * read it like a clock: the long one the minutes, the short one the hours on a twelve-hour turn.
 * The ring is shaded in passport blue, pale at zero and deeper with every hour wound on — the
 * ring underneath is the hour already full. Then a row « −15 −1 [time] +1 +15 » (minutes), the
 * field in the middle reading « 1:05:00 », « 45:00 », « 25 » (minutes), « 1h30 » or "1h 30m".
 * Then « Annuler » and « Valider » ("Cancel", "Set") — in ink, never vermilion: the step's
 * « C'est fait » is the page's one primary button. Every word comes from the `ui` catalog
 * (`timerDial.*`), in the language of the app's i18next instance.
 *
 * The panel only: the parent lays it in its dialog (a sheet on a phone, a card on a tablet)
 * and applies the time to the timer (`setTimerRemaining`). The draft stays inside until
 * « Valider ».
 * @startingPoint section="Recipe" subtitle="Setting a kitchen timer on a dial" viewport="400x620"
 */
export interface TimerDialProps {
  /** The time left when it opens, in seconds */
  value: number;
  /** The step the timer belongs to (« Le bouillon »), in the page's language, under the title */
  step?: string;
  onApply: (seconds: number) => void;
  onCancel: () => void;
  className?: string;
  style?: CSSProperties;
}

/** The dial is drawn on a 210 grid and scaled by its box. */
const C = 105;
const R = 88;
/** Under a day: the field and the dial both stop there. */
const MAX = 24 * 3600 - 1;

const polar = (frac: number, r: number) => {
  const a = frac * 2 * Math.PI - Math.PI / 2;
  return [C + r * Math.cos(a), C + r * Math.sin(a)];
};

/**
 * The ring's shade at a given time wound: passport blue mixed with the card's paper at first,
 * full blue past two hours, then drawn toward the ink. Mixed from the tokens, so it follows them.
 */
function shade(sec: number): string {
  const h = sec / 3600;
  return h < 2
    ? `color-mix(in oklch, var(--visa-blue) ${Math.round(40 + 30 * h)}%, var(--surface-card))`
    : `color-mix(in oklch, var(--visa-blue) ${Math.max(45, Math.round(100 - 15 * (h - 2)))}%, var(--ink-900))`;
}

/** A turn of the ring as small arcs, each its own shade — SVG has no gradient along a circle. */
function ringSegments(to: number, base: number) {
  const n = Math.max(1, Math.ceil(to * 90));
  return Array.from({ length: n }, (_, k) => {
    const f0 = (to * k) / n;
    const f1 = Math.min(to, (to * (k + 1)) / n + 0.003);
    const [x0, y0] = polar(f0, R);
    const [x1, y1] = polar(f1, R);
    return {
      d: `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${R} ${R} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`,
      color: shade(base + ((f0 + f1) / 2) * 3600),
    };
  });
}

const snap = (sec: number) => {
  const q = sec >= 600 ? 15 : 5;
  return Math.round(sec / q) * q;
};

export function TimerDial({ value, step, onApply, onCancel, className, style }: TimerDialProps) {
  const { t } = useUiTranslation();
  const uid = useId();
  const [draft, setDraftState] = useState(() => Math.max(0, Math.min(MAX, Math.round(value))));
  const [text, setText] = useState(() => formatClock(value));
  const setDraft = (sec: number) => {
    const v = Math.max(0, Math.min(MAX, Math.round(sec)));
    setDraftState(v);
    setText(formatClock(v));
  };

  // Dragging: the angle under the finger, the hours already wound, and whether the dial rests
  // at zero after being wound back past it.
  const drag = useRef<{ angle: number | null; hours: number; floor: boolean } | null>(null);
  const angleAt = (e: PointerEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    const a = Math.atan2(e.clientX - (b.left + b.width / 2), -(e.clientY - (b.top + b.height / 2)));
    const turn = a / (2 * Math.PI);
    return turn < 0 ? turn + 1 : turn;
  };
  const dialTo = (a: number) => {
    const d = drag.current;
    if (!d) return;
    const fwd = d.angle != null && d.angle > 0.75 && a < 0.25;
    const back = d.angle != null && d.angle < 0.25 && a > 0.75;
    d.angle = a;
    if (d.floor) {
      if (fwd) {
        d.floor = false;
        d.hours = 0;
        setDraft(snap(a * 3600));
      }
      return;
    }
    if (fwd) d.hours++;
    if (back) d.hours--;
    if (d.hours < 0) {
      d.floor = true;
      setDraft(0);
      return;
    }
    setDraft(snap(d.hours * 3600 + a * 3600));
  };
  const onPointerDown = (e: PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    // A full hour shows a full ring, its handle at twelve: the end of the previous turn.
    const full = draft > 0 && draft % 3600 === 0;
    drag.current = { angle: null, hours: Math.floor(draft / 3600) - (full ? 1 : 0), floor: false };
    dialTo(angleAt(e));
  };
  const onPointerMove = (e: PointerEvent<SVGSVGElement>) => {
    if (drag.current) dialTo(angleAt(e));
  };
  const onPointerUp = () => {
    drag.current = null;
  };
  // From the keyboard: a minute per arrow, a quarter of an hour per page key.
  const onKeyDown = (e: KeyboardEvent<SVGSVGElement>) => {
    const keys: Record<string, number> = {
      ArrowUp: 60,
      ArrowRight: 60,
      ArrowDown: -60,
      ArrowLeft: -60,
      PageUp: 900,
      PageDown: -900,
    };
    const delta = keys[e.key];
    if (delta == null) return;
    e.preventDefault();
    setDraft(draft + delta);
  };

  const full = draft > 0 && draft % 3600 === 0;
  const frac = full ? 1 : (draft % 3600) / 3600;
  const hour = Math.floor(draft / 3600) - (full ? 1 : 0);
  const arc = frac > 0 ? ringSegments(Math.min(frac, 0.9999), Math.max(0, hour) * 3600) : [];
  const under = hour > 0 ? ringSegments(0.9999, (hour - 1) * 3600) : [];
  const [hx, hy] = polar(frac, R);
  const [mx, my] = polar(frac, 72);
  const [ox, oy] = polar(draft / 3600 / 12, 48);
  const time = formatClock(draft);

  return (
    <div className={[styles.dial, className].filter(Boolean).join(" ")} style={style}>
      <div className={styles.head}>
        <div className={styles.titles}>
          <h2 className={styles.title} id={`${uid}-title`}>
            {t("timerDial.title")}
          </h2>
          {step && <p className={styles.stepName}>{step}</p>}
        </div>
        <button
          type="button"
          className={styles.close}
          aria-label={t("timerDial.close")}
          onClick={onCancel}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M18 6l-12 12" />
            <path d="M6 6l12 12" />
          </svg>
        </button>
      </div>

      <svg
        className={styles.face}
        viewBox="0 0 210 210"
        role="slider"
        tabIndex={0}
        aria-labelledby={`${uid}-title`}
        aria-valuemin={0}
        aria-valuemax={MAX}
        aria-valuenow={draft}
        aria-valuetext={time}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
      >
        <circle cx={C} cy={C} r={R} className={styles.track} />
        {under.map((s, i) => (
          <path key={`u${i}`} d={s.d} className={styles.segment} style={{ stroke: s.color }} />
        ))}
        {Array.from({ length: 12 }, (_, k) => {
          const big = k % 3 === 0;
          const [x1, y1] = polar(k / 12, big ? 70 : 74);
          const [x2, y2] = polar(k / 12, 79);
          return (
            <line
              key={k}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              className={styles.tick}
              strokeWidth={big ? 2 : 1.25}
            />
          );
        })}
        {arc.map((s, i) => (
          <path key={`a${i}`} d={s.d} className={styles.segment} style={{ stroke: s.color }} />
        ))}
        {frac > 0 && (
          <circle cx={C} cy={C - R} r={5} style={{ fill: shade(Math.max(0, hour) * 3600) }} />
        )}
        <line x1={C} y1={C} x2={ox} y2={oy} className={styles.hourHand} />
        <line x1={C} y1={C} x2={mx} y2={my} className={styles.minuteHand} />
        <circle cx={C} cy={C} r={5} className={styles.hub} />
        <circle cx={hx} cy={hy} r={13} className={styles.handle} style={{ stroke: shade(draft) }} />
      </svg>

      <div className={styles.row} role="group" aria-label={t("timerDial.minutes")}>
        {[-15, -1].map((d) => (
          <button
            key={d}
            type="button"
            className={styles.step}
            disabled={draft === 0}
            onClick={() => setDraft(draft + d * 60)}
          >
            {/* Named by what it shows, « −15 min »: the unit sits under the number. */}−{-d}{" "}
            <span className={styles.unit}>{t("timerDial.minuteUnit")}</span>
          </button>
        ))}
        <input
          type="text"
          className={styles.field}
          aria-label={t("timerDial.field")}
          placeholder={t("timerDial.placeholder")}
          autoComplete="off"
          value={text}
          onChange={(e) => {
            const sec = parseClock(e.target.value);
            setText(e.target.value);
            if (sec != null) setDraftState(Math.min(sec, MAX));
          }}
          onBlur={() => setText(formatClock(draft))}
        />
        {[1, 15].map((d) => (
          <button
            key={d}
            type="button"
            className={styles.step}
            onClick={() => setDraft(draft + d * 60)}
          >
            +{d} <span className={styles.unit}>{t("timerDial.minuteUnit")}</span>
          </button>
        ))}
      </div>

      <div className={styles.actions}>
        <button type="button" className={styles.cancel} onClick={onCancel}>
          {t("timerDial.cancel")}
        </button>
        <button type="button" className={styles.apply} onClick={() => onApply(draft)}>
          {t("timerDial.apply")}
        </button>
      </div>
    </div>
  );
}
