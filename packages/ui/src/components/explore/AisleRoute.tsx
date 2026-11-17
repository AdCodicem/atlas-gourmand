import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useUiTranslation } from "../../i18n/i18n";
import { useBrowserLayoutEffect } from "../core/useLayoutEffect";
import { useHeadingLevel, type HeadingLevel } from "../core/heading";
import { Checkbox } from "../core/Checkbox";
import { Peek, type PeekSheet } from "../core/Peek";
import { hashStr } from "../../seed";
import {
  OTHERS,
  shelfLabel,
  standOf,
  walk,
  zoneGroups,
  zonedShelf,
  type Stand,
  type StoreLayout,
} from "./aisles";
import { around } from "./around";
import { formatLine, type BasketLine } from "./basket";
import { LineText } from "./LineText";
import { Pen } from "./signs";
import styles from "./AisleRoute.module.css";

/**
 * The shopping list walked through a store: one stop per aisle that has something on the
 * list, from the door to the back of the store, in the order the visitor gave that store
 * (`StoreLayout`, see `AisleArranger`). What the store doesn't have comes after the end
 * of the route, under « Autres ».
 *
 * A dotted pen line runs down the margin from an open door to a flag, through a circle per
 * stop carrying the aisle's sign (`icon`). Each aisle folds from its title. A checked line
 * stays in its aisle, in that aisle's own « Déjà pris », folded the first time it appears;
 * once everything on an aisle is checked, the aisle folds itself and its « Déjà pris » opens
 * for good. Unchecking a line of an aisle folded that way opens it again.
 *
 * Checks are held by the parent (`checked`, `onChange`), like `ShoppingList`'s: the drawer
 * and this page check the same basket.
 */
export interface AisleRouteProps {
  /** The merged basket — `BasketLine[]` */
  items: BasketLine[];
  /** The store being walked */
  layout: StoreLayout;
  /** Checked refs */
  checked: string[];
  onChange: (checkedRefs: string[]) => void;
  /**
   * An aisle's sign, for its stop on the route and the zone headings of « produits du
   * monde » — an icon at the pen line, or a `ShelfSign`. `"others"` for « Autres ».
   */
  icon?: (shelf: Stand) => ReactNode;
  /** A quick look at the lines that have a sheet, as in `ShoppingList` */
  peek?: (ref: string) => PeekSheet | undefined;
  /** Opens a sheet from its card, when the card names no destination of its own */
  onOpen?: (ref: string) => void;
  /** Forces the heading's level — default: its `Section`'s */
  headingLevel?: HeadingLevel;
  className?: string;
  style?: CSSProperties;
}

type Focus = { line: string } | { fold: Stand };

export function AisleRoute({
  items,
  layout,
  checked: held,
  onChange,
  icon,
  peek,
  onOpen,
  headingLevel,
  className,
  style,
}: AisleRouteProps) {
  const Title = `h${useHeadingLevel(headingLevel)}` as const;
  const { t, locale, grammar } = useUiTranslation();
  const checked = new Set(held);
  // Folded aisles; those the page folded itself, when they were finished; the aisles whose
  // « Déjà pris » is open. Kept by shelf, so another store finds the same aisles as left.
  const [folded, setFolded] = useState<ReadonlySet<Stand>>(() => new Set());
  const [autoFolded, setAutoFolded] = useState<ReadonlySet<Stand>>(() => new Set());
  const [takenOpen, setTakenOpen] = useState<ReadonlySet<Stand>>(() => new Set());
  const trail = useRef<HTMLDivElement>(null);
  const focus = useRef<Focus | null>(null);

  const { stops, others } = walk(items, layout);
  const groups: { stand: Stand; lines: BasketLine[] }[] = [
    ...stops.map((s) => ({ stand: s.shelf, lines: s.lines })),
    ...(others.length ? [{ stand: OTHERS, lines: others }] : []),
  ];

  const toggle = (line: BasketLine, on: boolean) => {
    const stand = standOf(line, layout);
    const mates = groups.find((g) => g.stand === stand)?.lines ?? [line];
    const todo = mates.filter((l) => !checked.has(l.ref));
    // The next line still to take keeps the focus; the aisle's title once it is finished.
    const i = todo.findIndex((l) => l.ref === line.ref);
    const after = todo[i + 1] ?? todo[i - 1];
    const next = new Set(checked);
    const add = <T,>(set: ReadonlySet<T>, v: T) => new Set(set).add(v);
    if (on) {
      next.add(line.ref);
      if (mates.every((l) => next.has(l.ref))) {
        setFolded((f) => add(f, stand));
        setAutoFolded((f) => add(f, stand));
        setTakenOpen((f) => add(f, stand));
      }
      focus.current = after && after.ref !== line.ref ? { line: after.ref } : { fold: stand };
    } else {
      next.delete(line.ref);
      focus.current = { line: line.ref };
    }
    onChange([...next]);
  };

  // A checked line leaves its list for « Déjà pris »: the focus goes where the hand is going.
  useEffect(() => {
    const f = focus.current;
    const root = trail.current;
    if (!f || !root) return;
    focus.current = null;
    const el =
      "line" in f
        ? root.querySelector<HTMLElement>(`[data-line="${f.line}"] input`)
        : root.querySelector<HTMLElement>(`[data-fold="${f.fold}"]`);
    el?.focus();
  });

  // The route: a dotted pen line through the stops, wobbling a little — the same wobble for
  // the same store, every time. It is measured from the stops, never the other way round: the
  // line sits on its own layer and takes no room, and it is only measured again when what is
  // shown changes or the list is resized — never on the render its own drawing causes.
  const [path, setPath] = useState<string | null>(null);
  const draw = useRef<() => void>(() => {});
  // Refreshed after each render, before the effect below calls it: never written during render.
  useBrowserLayoutEffect(() => {
    draw.current = () => {
      const root = trail.current;
      if (!root) return;
      const marks = [...root.querySelectorAll<HTMLElement>("[data-stop]")];
      const start = root.querySelector<HTMLElement>("[data-start]");
      const finish = root.querySelector<HTMLElement>("[data-finish]");
      if (!marks.length || !start || !finish) return setPath(null);
      // Not laid out (a hidden tab, a test DOM): nothing to measure.
      if (!root.getBoundingClientRect().height) return;
      const box = root.getBoundingClientRect();
      const mid = (el: HTMLElement) => {
        const r = el.getBoundingClientRect();
        return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 };
      };
      const x0 = mid(marks[0]).x;
      const pts = [
        { x: x0, y: start.getBoundingClientRect().bottom - box.top - 2 },
        ...marks.map(mid),
        { x: x0, y: finish.getBoundingClientRect().top - box.top + 1 },
      ];
      let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const h = (b.y - a.y) / 3;
        const w1 = ((hashStr(`${layout.id}:${i}`) % 17) - 8) * 1.1;
        const w2 = ((hashStr(`${i}:${layout.id}`) % 17) - 8) * 1.1;
        d += ` C${(a.x + w1).toFixed(1)} ${(a.y + h).toFixed(1)} ${(b.x + w2).toFixed(1)} ${(b.y - h).toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      }
      setPath(d);
    };
  });
  useBrowserLayoutEffect(
    () => draw.current(),
    [items, layout, held, folded, autoFolded, takenOpen],
  );
  useEffect(() => {
    const root = trail.current;
    if (!root || typeof ResizeObserver === "undefined") return;
    // Measured on the next frame: a resize never redraws inside the layout it is part of.
    let frame = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => draw.current());
    });
    ro.observe(root);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
    };
  }, []);

  // The title folds what is shown open and opens what is shown folded; the page's own
  // folding is forgotten as soon as the visitor takes a hand to it.
  const fold = (stand: Stand, open: boolean) => {
    setFolded((f) => {
      const n = new Set(f);
      if (open) n.add(stand);
      else n.delete(stand);
      return n;
    });
    setAutoFolded((f) => {
      const n = new Set(f);
      n.delete(stand);
      return n;
    });
  };
  const foldTaken = (stand: Stand) =>
    setTakenOpen((f) => {
      const n = new Set(f);
      if (n.has(stand)) n.delete(stand);
      else n.add(stand);
      return n;
    });

  const lineItem = (line: BasketLine) => {
    const sheet = peek?.(line.ref);
    const { name } = formatLine(line, grammar);
    return (
      <li key={line.ref} data-line={line.ref}>
        <Checkbox
          strikeWhenChecked
          checked={checked.has(line.ref)}
          onChange={(e) => toggle(line, e.target.checked)}
        >
          <LineText line={line} />
        </Checkbox>
        {sheet && (
          <Peek
            variant="icon"
            className={styles.peek}
            label={t("aisleRoute.peek", { name })}
            {...sheet}
            onOpen={sheet.onOpen ?? (onOpen && (() => onOpen(line.ref)))}
          />
        )}
      </li>
    );
  };

  const todoList = (stand: Stand, lines: BasketLine[]) => {
    const todo = lines.filter((l) => !checked.has(l.ref));
    if (!todo.length) return null;
    if (stand === OTHERS || !zonedShelf(stand, layout)) {
      return <ul className={styles.lines}>{todo.map(lineItem)}</ul>;
    }
    return zoneGroups(todo, layout).map((g) => (
      <div key={g.zone ?? "none"}>
        {g.zone && (
          <p className={styles.zone}>
            <span className={styles.zoneSign}>{icon?.(g.zone)}</span>
            {shelfLabel(g.zone, locale)}
          </p>
        )}
        <ul className={styles.lines}>{g.lines.map(lineItem)}</ul>
      </div>
    ));
  };

  const takenPart = (stand: Stand, lines: BasketLine[]) => {
    const done = lines.filter((l) => checked.has(l.ref));
    if (!done.length) return null;
    const open = takenOpen.has(stand);
    const id = `taken-${layout.id}-${stand}`;
    return (
      <div className={styles.taken}>
        <button
          type="button"
          className={styles.takenToggle}
          aria-expanded={open}
          aria-controls={id}
          onClick={() => foldTaken(stand)}
        >
          <Pen shape="basket" className={styles.takenSign} />
          <span>{t("aisleRoute.taken")}</span>
          <span className={styles.count}>{done.length}</span>
          <Pen shape="down" className={styles.chev} />
        </button>
        {open && (
          <ul id={id} className={styles.lines}>
            {done.map(lineItem)}
          </ul>
        )}
      </div>
    );
  };

  const aisle = (stand: Stand, lines: BasketLine[], step?: number) => {
    const done = lines.filter((l) => checked.has(l.ref)).length;
    // An aisle the page folded because it was finished opens again as soon as a line on it is
    // unchecked — here, or in the drawer, which checks the same basket.
    const open = !folded.has(stand) || (autoFolded.has(stand) && done < lines.length);
    const id = `aisle-${layout.id}-${stand}`;
    // « Rayon 3 : » is for the ear only; the eye reads the aisle's name.
    const [before, after] = step ? around(t, "aisleRoute.step", "name", { step }) : ["", ""];
    return (
      <section
        key={stand}
        className={[
          styles.aisle,
          step ? "" : styles.others,
          done === lines.length ? styles.done : "",
          open ? "" : styles.folded,
        ]
          .filter(Boolean)
          .join(" ")}
        aria-labelledby={`${id}-title`}
      >
        {step && (
          <span className={styles.stop} data-stop aria-hidden="true">
            {icon?.(stand)}
          </span>
        )}
        <Title className={styles.title} id={`${id}-title`}>
          <button
            type="button"
            className={styles.toggle}
            data-fold={stand}
            aria-expanded={open}
            aria-controls={id}
            onClick={() => fold(stand, open)}
          >
            <span className={styles.name}>
              {!step && <span className={styles.othersSign}>{icon?.(OTHERS)}</span>}
              <span>
                {before && <span className={styles.sr}>{before}</span>}
                {shelfLabel(stand, locale)}
                {after && <span className={styles.sr}>{after}</span>}
              </span>
            </span>
            <span className={styles.count}>
              {done}/{lines.length}
            </span>
            <Pen shape="down" className={styles.chev} />
          </button>
        </Title>
        {open && (
          <div id={id}>
            {todoList(stand, lines)}
            {takenPart(stand, lines)}
          </div>
        )}
      </section>
    );
  };

  return (
    <div className={`${styles.route}${className ? ` ${className}` : ""}`} style={style}>
      <div ref={trail} className={styles.trail}>
        {path && (
          <svg className={styles.path} aria-hidden="true">
            <path d={path} />
          </svg>
        )}
        {stops.length > 0 && (
          <p className={styles.start} data-start title={t("aisleRoute.start")} aria-hidden="true">
            <Pen shape="door" className={styles.endSign} />
          </p>
        )}
        {stops.map((s, i) => aisle(s.shelf, s.lines, i + 1))}
        {stops.length > 0 && (
          <p
            className={styles.finish}
            data-finish
            title={t("aisleRoute.finish")}
            aria-hidden="true"
          >
            <Pen shape="flag" className={styles.endSign} />
          </p>
        )}
        {others.length > 0 && aisle(OTHERS, others)}
      </div>
      {!items.length && <p className={styles.empty}>{t("aisleRoute.empty")}</p>}
    </div>
  );
}
