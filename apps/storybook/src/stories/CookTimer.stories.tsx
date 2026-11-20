import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  CookTimer,
  checkTimers,
  pauseTimer,
  resetTimer,
  resumeTimer,
  snoozeTimer,
  startTimer,
  timerRemaining,
  timerStatus,
  type KitchenTimer,
} from "@atlas-gourmand/ui";

const meta: Meta<typeof CookTimer> = {
  title: "Recipe/CookTimer",
  component: CookTimer,
  parameters: {
    docs: {
      description: {
        component:
          "**A kitchen timer at work**, as the cooking mode shows it: the countdown, then its " +
          "controls grouped on the right, always in the same order — the first slot pauses or " +
          "resumes, and offers one more minute once the timer rings (the stopwatch with « +1 »); " +
          "then « remettre à zéro » (back to the full duration, paused); then stop.\n\n" +
          "**A timer that reached zero blinks**: vermilion and paper swap every half second until " +
          "it is stopped or given more time — steady vermilion under `prefers-reduced-motion`. " +
          "No « C'est l'heure » written: the blinking and the chime say it, and the cooking mode " +
          "announces « Minuteur terminé : … » to screen readers.\n\n" +
          "**Tapping the countdown adjusts it** (`onAdjust` — the parent opens `TimerDial`). Its " +
          "dotted underline is the journal's sign for « there is more here ». The countdown keeps " +
          "the width of its longest reading, so the controls never move as it ticks.\n\n" +
          "**Two shapes.** `row`: a line of the timers' sheet, with the step's name — above the " +
          "countdown on a narrow line, before it from 440 px of container. `inline`: inside the " +
          "step, without the name the step already writes; under 360 px its buttons slim down to " +
          "40 px across (never in height) so the countdown and the four controls hold one line.\n\n" +
          "**Stateless**: the parent keeps the timer as a `KitchenTimer` (`timers.ts` — pure, " +
          "`now` passed in, so a running timer survives a reload) and passes what is left.\n\n" +
          "**Words.** Its own come from the `ui` catalog (`cookTimer.*`), in the language of the " +
          "app's i18next instance — « Mettre en pause », « Remettre le minuteur à zéro », " +
          "« Minuteur : Le bouillon » read “Pause”, “Reset the timer”, “Timer: The broth” in " +
          "English; the countdown reads the same in every language. `label` is content, written " +
          "in the page's language.",
      },
    },
  },
  args: { label: "Le bouillon", duration: 10800, remaining: 9667, status: "running" },
};
export default meta;
type Story = StoryObj<typeof CookTimer>;

export const Running: Story = {
  render: (args) => (
    <div style={{ maxWidth: 390 }}>
      <CookTimer {...args} />
    </div>
  ),
};

export const Ringing: Story = {
  args: { label: "Les nouilles", duration: 30, remaining: 0, status: "ringing" },
  render: (args) => (
    <div style={{ maxWidth: 390 }}>
      <CookTimer {...args} />
    </div>
  ),
};

export const Inline: Story = {
  args: { variant: "inline", status: "paused", remaining: 1800 },
  render: (args) => (
    <div style={{ maxWidth: 330 }}>
      <CookTimer {...args} />
    </div>
  ),
};

/** A real one, 20 seconds long: pause it, reset it, let it ring. */
export const Live: Story = {
  render: function Live() {
    const [timer, setTimer] = useState<KitchenTimer | null>(() => startTimer(20, Date.now()));
    const [now, setNow] = useState(() => Date.now());
    useEffect(() => {
      const id = setInterval(() => {
        const t = Date.now();
        setNow(t);
        setTimer((cur) => (cur ? checkTimers({ x: cur }, t).timers.x : cur));
      }, 250);
      return () => clearInterval(id);
    }, []);
    if (!timer)
      return (
        <button type="button" onClick={() => setTimer(startTimer(20, Date.now()))}>
          Relancer
        </button>
      );
    return (
      <div style={{ maxWidth: 520 }}>
        <CookTimer
          label="Les nouilles"
          duration={timer.duration}
          remaining={timerRemaining(timer, now)}
          status={timerStatus(timer)}
          onPause={() => setTimer(pauseTimer(timer, Date.now()))}
          onResume={() => setTimer(resumeTimer(timer, Date.now()))}
          onReset={() => setTimer(resetTimer(timer))}
          onSnooze={() => setTimer(snoozeTimer(timer, Date.now(), 10))}
          onStop={() => setTimer(null)}
        />
      </div>
    );
  },
};
