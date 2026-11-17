/**
 * Kitchen timers, as pure logic: what a running, paused or ringing timer becomes after each
 * gesture. Time is never read here — every function takes `now` (milliseconds, `Date.now()`),
 * so a timer is a plain object the parent can keep, persist and restore: a running one keeps
 * the moment it ends, not a countdown, and comes back right after a reload.
 */

/** One timer: the moment it ends while it runs, what is left while it is paused. */
export interface KitchenTimer {
  /** The duration it was started with, in seconds — what « remettre à zéro » goes back to */
  duration: number;
  /** Running: when it ends (ms since the epoch); null otherwise */
  endAt: number | null;
  /** Paused: the seconds left; null otherwise */
  left: number | null;
  /** It reached zero and rings until stopped or given more time */
  ringing: boolean;
}

export type TimerStatus = "running" | "paused" | "ringing";

/** A timer started now for `duration` seconds. */
export function startTimer(duration: number, now: number): KitchenTimer {
  return { duration, endAt: now + duration * 1000, left: null, ringing: false };
}

export function timerStatus(t: KitchenTimer): TimerStatus {
  if (t.ringing) return "ringing";
  return t.left != null ? "paused" : "running";
}

/** Seconds left, never below zero — a ringing timer has none. */
export function timerRemaining(t: KitchenTimer, now: number): number {
  if (t.ringing) return 0;
  if (t.left != null) return t.left;
  return Math.max(0, ((t.endAt ?? now) - now) / 1000);
}

export function pauseTimer(t: KitchenTimer, now: number): KitchenTimer {
  if (timerStatus(t) !== "running") return t;
  return { ...t, endAt: null, left: timerRemaining(t, now) };
}

export function resumeTimer(t: KitchenTimer, now: number): KitchenTimer {
  if (timerStatus(t) !== "paused") return t;
  return { ...t, endAt: now + (t.left ?? 0) * 1000, left: null };
}

/** Back to its full duration, paused: the cook starts it again when ready. */
export function resetTimer(t: KitchenTimer): KitchenTimer {
  return { ...t, endAt: null, left: t.duration, ringing: false };
}

/**
 * Some more time (a minute by default). A ringing timer starts again from it, a running one
 * ends later, a paused one has more left.
 */
export function snoozeTimer(t: KitchenTimer, now: number, seconds = 60): KitchenTimer {
  if (t.ringing) return { ...t, endAt: now + seconds * 1000, left: null, ringing: false };
  if (t.left != null) return { ...t, left: t.left + seconds };
  return { ...t, endAt: (t.endAt ?? now) + seconds * 1000 };
}

/**
 * The time left set by hand (the adjuster). A paused timer stays paused; a running or ringing
 * one runs again from there; zero rings at once.
 */
export function setTimerRemaining(t: KitchenTimer, seconds: number, now: number): KitchenTimer {
  const sec = Math.max(0, Math.round(seconds));
  if (sec === 0) return { ...t, endAt: null, left: null, ringing: true };
  if (timerStatus(t) === "paused") return { ...t, left: sec };
  return { ...t, endAt: now + sec * 1000, left: null, ringing: false };
}

/**
 * The timers that reached zero since the last look start ringing. Returns the same object
 * when nothing changed (a parent's state stays put), and the keys that have just started to
 * ring — the ones to chime and notify for.
 */
export function checkTimers<K extends string>(
  timers: Record<K, KitchenTimer>,
  now: number,
): { timers: Record<K, KitchenTimer>; rang: K[] } {
  const rang: K[] = [];
  let next = timers;
  for (const key of Object.keys(timers) as K[]) {
    const t = timers[key];
    if (timerStatus(t) === "running" && timerRemaining(t, now) <= 0) {
      if (next === timers) next = { ...timers };
      next[key] = { ...t, endAt: null, left: null, ringing: true };
      rang.push(key);
    }
  }
  return { timers: next, rang };
}

/** A countdown as a clock reads it: « 2:41:07 », « 4:05 », « 0:30 » — whole seconds, rounded up. */
export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const x = s % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h ? `${h}:${pad(m)}:${pad(x)}` : `${m}:${pad(x)}`;
}

/**
 * A time typed by hand, in seconds: « 1:05:00 » and « 45:00 » read like the clock writes
 * them, « 25 » alone is minutes, « 1h30 » / « 1 h 30 » hours and minutes — and as English
 * writes them too: "1h 30m", "1 hr 30 min", "45 min". `null` when it reads as nothing.
 */
export function parseClock(text: string): number | null {
  const v = text.trim().replace(/\s+/g, "");
  if (!v) return null;
  if (/^\d+$/.test(v)) return Number(v) * 60;
  const hm = v.match(/^(\d+)(?:h|hrs?)(?:(\d{1,2})(?:m|mins?)?)?$/i);
  if (hm) return Number(hm[1]) * 3600 + Number(hm[2] ?? 0) * 60;
  const m = v.match(/^(\d+)(?:m|mins?)$/i);
  if (m) return Number(m[1]) * 60;
  const parts = v.split(":");
  if (parts.length < 2 || parts.length > 3 || parts.some((p) => !/^\d+$/.test(p))) return null;
  const [a, b, c] = parts.map(Number);
  return parts.length === 3 ? a * 3600 + b * 60 + c : a * 60 + b;
}
