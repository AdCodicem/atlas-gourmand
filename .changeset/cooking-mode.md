---
"@atlas-gourmand/ui": minor
---

New `CookTimer` and `TimerDial` components and the pure-logic `timers.ts` — the kitchen timers of the cooking mode — and a `figure` field on `RecipeStep`.

`CookTimer` is a timer at work: the countdown, then its controls grouped on the right in a fixed order — pause or resume, « remettre à zéro » (back to the full duration, paused), stop. Once it rings, the first slot offers one more minute (the stopwatch with « +1 ») and the whole line blinks, vermilion and paper swapping every half second (steady under `prefers-reduced-motion`). The countdown keeps the width of its longest reading, so the controls never move as it ticks, and tapping it calls `onAdjust`. Two shapes: `row`, a line of a timers' sheet with the step's name (above the countdown on a narrow line, before it from 440 px of container), and `inline`, inside the step.

`TimerDial` sets a timer by hand: a kitchen dial — one turn is one hour, the handle under the finger at its absolute angle (it never drifts), crossing twelve o'clock adds or takes an hour, winding back past zero rests at 0:00 — read by two ink hands, its ring shaded in passport blue that deepens with every hour wound on; then « −15 −1 [time] +1 +15 » minutes, the field reading « 1:05:00 », « 45:00 », « 25 » or « 1h30 »; then « Annuler » / « Valider ». A slider from the keyboard: an arrow is a minute, a page key a quarter of an hour.

`timers.ts` keeps a timer as a plain `KitchenTimer` and never reads the clock (`now` is passed in): `startTimer`, `pauseTimer`, `resumeTimer`, `resetTimer`, `snoozeTimer`, `setTimerRemaining`, `timerRemaining`, `timerStatus`, `checkTimers` (which timers just started ringing), `formatClock`, `parseClock`. A running timer stores the moment it ends, so a parent can persist it and find it on time after a reload.

`RecipeStep.figure` holds an image the gesture needs to be understood, shown right under the instruction — and kept in a cooking mode, where `aside` is not.
