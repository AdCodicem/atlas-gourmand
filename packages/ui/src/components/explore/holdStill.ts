/**
 * Keeps an element where it is on screen while what is above it folds or unfolds: ticking a
 * value hides others higher up the column, and the box just clicked must not run away from
 * the pointer. For as long as the folds move (`ms`), the nearest scroller is corrected frame
 * by frame by however far the element drifted; the browser's own scroll anchoring is switched
 * off meanwhile, or the two corrections would add up.
 */
export function holdStill(el: Element | null, ms = 450): void {
  if (!el || typeof window === "undefined" || typeof requestAnimationFrame === "undefined") return;
  const scroller = scrollParent(el);
  const top = el.getBoundingClientRect().top;
  const prev = scroller.style.overflowAnchor;
  scroller.style.overflowAnchor = "none";
  const end = performance.now() + ms;
  const step = (now: number) => {
    if (!el.isConnected) return void (scroller.style.overflowAnchor = prev);
    const drift = el.getBoundingClientRect().top - top;
    if (Math.abs(drift) >= 0.5) scroller.scrollTop += drift;
    if (now < end) requestAnimationFrame(step);
    else scroller.style.overflowAnchor = prev;
  };
  requestAnimationFrame(step);
}

function scrollParent(el: Element): HTMLElement {
  for (let p = el.parentElement; p; p = p.parentElement) {
    const { overflowY } = getComputedStyle(p);
    if ((overflowY === "auto" || overflowY === "scroll") && p.scrollHeight > p.clientHeight)
      return p;
  }
  return (document.scrollingElement as HTMLElement | null) ?? document.documentElement;
}
