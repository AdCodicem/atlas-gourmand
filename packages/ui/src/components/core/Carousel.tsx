import {
  Children,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import styles from "./Carousel.module.css";

/**
 * A strip of cards that scrolls sideways — one card in view, the next one
 * peeking in to invite the gesture.
 *
 * The first card rests on the left edge, the last on the right edge, the ones
 * between are centered; finger, arrows and dots all land on those same stops.
 * The arrows sit level with the cards and disappear at either end, the dots sit
 * beneath, the scrollbar is hidden, and the strip fades out on whichever side
 * still has cards to show. No autoplay; smooth scrolling yields to
 * `prefers-reduced-motion`. `stacked` turns it into a plain column — the
 * screen decides, since a sidebar of stacked cards and a full-width carousel
 * are a layout choice, not a width.
 * @startingPoint section="Core" subtitle="Cards that scroll sideways, with arrows and dots" viewport="420x320"
 */
export interface CarouselProps {
  /** The cards — one child per stop */
  children: ReactNode;
  /** Accessible name of the strip (« Recettes avec du ngò gai ») */
  label: string;
  /** Plain column, no controls (default false) */
  stacked?: boolean;
  /** Width of a card in the strip — default "min(84%, 20rem)" */
  itemWidth?: string;
  /** Previous-arrow label — default « Précédent » */
  prevLabel?: string;
  /** Next-arrow label — default « Suivant » */
  nextLabel?: string;
  /** Position announced to screen readers — default « 2 sur 3 » */
  position?: (index: number, count: number) => string;
  className?: string;
  style?: CSSProperties;
}

const ARROW = {
  prev: "m15 18-6-6 6-6",
  next: "m9 18 6-6-6-6",
};

export function Carousel({
  children,
  label,
  stacked = false,
  itemWidth = "min(84%, 20rem)",
  prevLabel = "Précédent",
  nextLabel = "Suivant",
  position = (i, n) => `${i} sur ${n}`,
  className,
  style,
}: CarouselProps) {
  const items = Children.toArray(children);
  const count = items.length;
  const strip = useRef<HTMLUListElement>(null);
  const [state, setState] = useState({ index: 0, start: true, end: count < 2 });

  /** Where card k rests: the same stops the scroll-snap rules land on. */
  const rest = useCallback(
    (k: number) => {
      const list = strip.current;
      if (!list) return 0;
      const max = list.scrollWidth - list.clientWidth;
      if (k <= 0) return 0;
      if (k >= count - 1) return max;
      const card = list.children[k] as HTMLElement;
      const left =
        card.getBoundingClientRect().left - list.getBoundingClientRect().left + list.scrollLeft;
      return Math.max(0, Math.min(max, left - (list.clientWidth - card.offsetWidth) / 2));
    },
    [count],
  );

  const update = useCallback(() => {
    const list = strip.current;
    if (!list) return;
    let index = 0;
    for (let k = 1; k < count; k++) {
      if (Math.abs(rest(k) - list.scrollLeft) < Math.abs(rest(index) - list.scrollLeft)) index = k;
    }
    setState({
      index,
      start: list.scrollLeft < 4,
      end: list.scrollLeft + list.clientWidth > list.scrollWidth - 4,
    });
  }, [count, rest]);

  useEffect(() => {
    const list = strip.current;
    if (stacked || !list) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    list.addEventListener("scroll", onScroll, { passive: true });
    const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    resize?.observe(list);
    update();
    return () => {
      cancelAnimationFrame(frame);
      list.removeEventListener("scroll", onScroll);
      resize?.disconnect();
    };
  }, [stacked, update]);

  const go = (step: number) => {
    const list = strip.current;
    if (!list) return;
    const reduced =
      typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    const k = Math.max(0, Math.min(count - 1, state.index + step));
    list.scrollTo({ left: rest(k), behavior: reduced ? "auto" : "smooth" });
  };

  const arrow = (dir: "prev" | "next") => (
    <button
      type="button"
      className={`${styles.arrow} ${styles[dir]}`}
      aria-label={dir === "prev" ? prevLabel : nextLabel}
      disabled={dir === "prev" ? state.start : state.end}
      onClick={() => go(dir === "prev" ? -1 : 1)}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={ARROW[dir]} />
      </svg>
    </button>
  );

  return (
    <div
      className={[
        styles.root,
        stacked ? styles.stacked : styles.strip,
        !stacked && !state.start && styles.moreStart,
        !stacked && !state.end && styles.moreEnd,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={{ "--carousel-item": itemWidth, ...style } as CSSProperties}
      role="region"
      aria-roledescription={stacked ? undefined : "carrousel"}
      aria-label={label}
    >
      <div className={styles.track}>
        <ul ref={strip} className={styles.list}>
          {items.map((item, k) => (
            <li key={k} className={styles.item}>
              {item}
            </li>
          ))}
        </ul>
        {!stacked && count > 1 && (
          <>
            {arrow("prev")}
            {arrow("next")}
          </>
        )}
      </div>
      {!stacked && count > 1 && !(state.start && state.end) && (
        <div className={styles.dots}>
          {items.map((_, k) => (
            <span
              key={k}
              className={`${styles.dot}${k === state.index ? ` ${styles.on}` : ""}`}
              aria-hidden="true"
            />
          ))}
          <span className={styles.live} aria-live="polite">
            {position(state.index + 1, count)}
          </span>
        </div>
      )}
    </div>
  );
}
