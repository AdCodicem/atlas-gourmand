import { describe, expect, it } from "vitest";
import {
  checkTimers,
  formatClock,
  parseClock,
  pauseTimer,
  resetTimer,
  resumeTimer,
  setTimerRemaining,
  snoozeTimer,
  startTimer,
  timerRemaining,
  timerStatus,
} from "./timers";

const T0 = 1_000_000;
const at = (seconds: number) => T0 + seconds * 1000;

describe("a running timer", () => {
  it("keeps the moment it ends, and counts down from it", () => {
    const t = startTimer(180, T0);
    expect(timerStatus(t)).toBe("running");
    expect(timerRemaining(t, at(60))).toBe(120);
    expect(timerRemaining(t, at(500))).toBe(0);
  });
  it("pauses on what is left and resumes from there", () => {
    const paused = pauseTimer(startTimer(180, T0), at(30));
    expect(timerStatus(paused)).toBe("paused");
    expect(timerRemaining(paused, at(1000))).toBe(150);
    const resumed = resumeTimer(paused, at(1000));
    expect(timerRemaining(resumed, at(1100))).toBe(50);
  });
  it("ignores a pause when paused and a resume when running", () => {
    const t = startTimer(60, T0);
    expect(resumeTimer(t, at(10))).toBe(t);
    const p = pauseTimer(t, at(10));
    expect(pauseTimer(p, at(20))).toBe(p);
  });
});

describe("checkTimers", () => {
  it("rings the timers that reached zero and names them", () => {
    const timers = { broth: startTimer(60, T0), noodles: startTimer(30, T0) };
    const { timers: next, rang } = checkTimers(timers, at(45));
    expect(rang).toEqual(["noodles"]);
    expect(timerStatus(next.noodles)).toBe("ringing");
    expect(timerStatus(next.broth)).toBe("running");
  });
  it("returns the same object when nothing changed", () => {
    const timers = { broth: startTimer(60, T0) };
    expect(checkTimers(timers, at(10)).timers).toBe(timers);
  });
  it("never rings a paused timer or one already ringing twice", () => {
    const timers = { a: pauseTimer(startTimer(10, T0), at(5)), b: startTimer(1, T0) };
    const first = checkTimers(timers, at(20));
    expect(first.rang).toEqual(["b"]);
    expect(checkTimers(first.timers, at(30)).rang).toEqual([]);
  });
});

describe("the gestures on a timer", () => {
  it("resets to the full duration, paused, and stops a ringing one", () => {
    const ringing = checkTimers({ t: startTimer(30, T0) }, at(40)).timers.t;
    const reset = resetTimer(ringing);
    expect(timerStatus(reset)).toBe("paused");
    expect(timerRemaining(reset, at(99))).toBe(30);
  });
  it("gives a ringing timer one more minute, running", () => {
    const ringing = checkTimers({ t: startTimer(30, T0) }, at(40)).timers.t;
    const more = snoozeTimer(ringing, at(40));
    expect(timerStatus(more)).toBe("running");
    expect(timerRemaining(more, at(70))).toBe(30);
  });
  it("adds the minute to a running or paused timer", () => {
    expect(timerRemaining(snoozeTimer(startTimer(30, T0), T0), T0)).toBe(90);
    expect(timerRemaining(snoozeTimer(pauseTimer(startTimer(30, T0), at(10)), at(10)), 0)).toBe(80);
  });
  it("sets the time left by hand, keeping a paused timer paused", () => {
    const running = setTimerRemaining(startTimer(10800, T0), 8700, at(100));
    expect(timerRemaining(running, at(100))).toBe(8700);
    const paused = setTimerRemaining(pauseTimer(startTimer(60, T0), T0), 45, at(5));
    expect(timerStatus(paused)).toBe("paused");
    expect(timerRemaining(paused, at(500))).toBe(45);
  });
  it("rings at once when set to zero", () => {
    expect(timerStatus(setTimerRemaining(startTimer(60, T0), 0, T0))).toBe("ringing");
  });
});

describe("formatClock", () => {
  it("writes minutes and seconds under an hour, hours above", () => {
    expect(formatClock(30)).toBe("0:30");
    expect(formatClock(245)).toBe("4:05");
    expect(formatClock(9667)).toBe("2:41:07");
  });
  it("rounds up to the whole second and never goes negative", () => {
    expect(formatClock(29.2)).toBe("0:30");
    expect(formatClock(-3)).toBe("0:00");
  });
});

describe("parseClock", () => {
  it("reads the clock's own writing", () => {
    expect(parseClock("1:05:00")).toBe(3900);
    expect(parseClock("45:00")).toBe(2700);
    expect(parseClock("2:40")).toBe(160);
  });
  it("reads a bare number as minutes, and hours written with h", () => {
    expect(parseClock("25")).toBe(1500);
    expect(parseClock("1h30")).toBe(5400);
    expect(parseClock("1 h 30")).toBe(5400);
    expect(parseClock("2h")).toBe(7200);
  });
  it("reads hours and minutes as English writes them", () => {
    expect(parseClock("1h 30m")).toBe(5400);
    expect(parseClock("1 hr 30 min")).toBe(5400);
    expect(parseClock("2 hrs")).toBe(7200);
    expect(parseClock("45 min")).toBe(2700);
    expect(parseClock("45m")).toBe(2700);
  });
  it("reads nothing out of anything else", () => {
    expect(parseClock("")).toBeNull();
    expect(parseClock("abc")).toBeNull();
    expect(parseClock("3:7:x")).toBeNull();
    expect(parseClock("1:2:3:4")).toBeNull();
  });
});
