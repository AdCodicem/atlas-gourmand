import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { useUiTranslation } from "../../i18n/i18n";
import { useBrowserLayoutEffect } from "../core/useLayoutEffect";
import {
  fileLine,
  homeShelf,
  isZone,
  moveLine,
  moveShelf,
  moveZone,
  orderOnShelf,
  setShelfOrder,
  setZoneOrder,
  shelfLabel,
  shelfOf,
  standOf,
  toggleShelf,
  unfileLine,
  visibleShelves,
  zoneGroups,
  zonedShelf,
  type Shelf,
  type Stand,
  type StoreLayout,
  type WorldZone,
} from "./aisles";
import type { BasketLine } from "./basket";
import { LineText } from "./LineText";
import { Pen } from "./signs";
import { prefersReducedMotion } from "../../display";
import styles from "./AisleArranger.module.css";

/**
 * Where the visitor arranges a store to match the real one: the aisles in the order they are
 * walked from the door, the ones this store hasn't taken out, a foodstuff filed on another
 * shelf, the lines of an aisle in the order of its shelves — and, in a supermarket's
 * « produits du monde », the order of the zones. Every change goes up through
 * `onLayoutChange`: the parent holds the store's layout, as it holds the basket.
 *
 * Everything is done three ways. The pointer (or a finger) drags a grip: the row folds, follows,
 * and a dashed slot opens where it would land, the others moving aside for it. The keyboard
 * moves a grip with the arrow keys. Buttons do the rest: up and down, the eye that takes an
 * aisle out of this store, the double arrow that files a foodstuff on another shelf, the
 * backwards arrow that puts it back home.
 *
 * Dragging a line over a folded aisle and holding it there opens that aisle, so the line can
 * be dropped at its place; moving on to another aisle folds it again, unless it was open when
 * the drag began.
 */
export interface AisleArrangerProps {
  /** The merged basket: the lines are what gets arranged on the shelves */
  items: BasketLine[];
  layout: StoreLayout;
  /** The new layout, after every change */
  onLayoutChange: (layout: StoreLayout) => void;
  /** An aisle's or a zone's sign — the same as `AisleRoute`'s */
  icon?: (shelf: Stand) => ReactNode;
  /** Puts « Remettre ce magasin comme au départ » at the foot */
  onReset?: () => void;
  className?: string;
  style?: CSSProperties;
}

/** How long a line has to be held over a folded aisle before it opens. */
const SPRING_MS = 600;

type DragKind = "shelf" | "zone" | "line";
interface Drag {
  kind: DragKind;
  id: string;
  /** Pointer offset inside the dragged element, and its height */
  dy: number;
  height: number;
  /** Top of the dragged element, relative to its list */
  top: number;
  /** Shelf and zone drags: the slot among the other rows/zones */
  slot?: number;
  /** Line drags: the list the slot is in, and where; or the folded aisle under the pointer */
  into?: { shelf: Shelf; zone?: string; slot: number };
  over?: Shelf;
}

type Pending = { grip: DragKind; id: string } | { open: Shelf } | null;

export function AisleArranger({
  items,
  layout,
  onLayoutChange,
  icon,
  onReset,
  className,
  style,
}: AisleArrangerProps) {
  const [unfolded, setUnfolded] = useState<ReadonlySet<Shelf>>(() => new Set());
  const [drag, setDrag] = useState<Drag | null>(null);
  const [menu, setMenu] = useState<string | null>(null);
  const [said, say] = useState("");
  const { t, lang, locale, grammar } = useUiTranslation();
  const nameOf = (shelf: Stand) => shelfLabel(shelf, locale);
  // A shelf named inside a sentence. French writes it in lower case (« rangé en fruits et
  // légumes »); English lowers an aisle but keeps a zone's capitals, a proper noun ("filed
  // under Southeast Asia").
  const inText = (shelf: Stand) =>
    lang === "fr" || !isZone(shelf) ? nameOf(shelf).toLocaleLowerCase(grammar.intl) : nameOf(shelf);
  const position = (name: string, at: number, total: number) =>
    t("aisleArranger.position", { name, position: at, total });
  const root = useRef<HTMLDivElement>(null);
  const start = useRef<{
    x: number;
    y: number;
    kind: DragKind;
    id: string;
    grip: HTMLElement;
  } | null>(null);
  const live = useRef<Drag | null>(null);
  const sprung = useRef<Set<Shelf>>(new Set());
  const hover = useRef<{ row?: Shelf; timer?: ReturnType<typeof setTimeout> }>({});
  const pending = useRef<Pending>(null);

  const vis = visibleShelves(layout);
  const linesOn = (shelf: Shelf) =>
    orderOnShelf(
      items.filter((l) => shelfOf(l, layout) === shelf),
      shelf,
      layout,
    );
  const presentZones = (): WorldZone[] =>
    layout.zoneOrder.filter((z) =>
      items.some((l) => shelfOf(l, layout) === "world" && l.zone === z),
    );

  const change = (next: StoreLayout, message?: string, focus?: Pending) => {
    if (next === layout) return;
    pending.current = focus ?? null;
    if (message) say(message);
    onLayoutChange(next);
  };

  // After a change re-renders the list, the focus goes back to the grip or button that made it.
  useEffect(() => {
    const p = pending.current;
    const el = root.current;
    if (!p || !el) return;
    pending.current = null;
    const target =
      "grip" in p
        ? el.querySelector<HTMLElement>(`[data-grip="${p.grip}:${p.id}"]`)
        : el.querySelector<HTMLElement>(`[data-open="${p.open}"]`);
    target?.focus();
  });

  /* ----- FLIP: what moves aside during a drag slides into its new place ----- */
  const tops = useRef(new Map<string, number>());
  useBrowserLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const animate = !!drag || tops.current.has("@drop");
    const reduce = prefersReducedMotion();
    const next = new Map<string, number>();
    for (const node of el.querySelectorAll<HTMLElement>("[data-flip]")) {
      const key = node.dataset.flip!;
      const top = restTop(node);
      next.set(key, top);
      const before = tops.current.get(key);
      if (!animate || reduce || before === undefined || node.dataset.lifted) continue;
      const dy = before - top;
      if (Math.abs(dy) < 1) continue;
      node.style.transition = "none";
      node.style.transform = `translateY(${dy}px)`;
      requestAnimationFrame(() => {
        node.style.transition = "transform var(--duration-base) var(--ease-out)";
        node.style.transform = "";
      });
    }
    tops.current = next;
  });

  /* ----- Pointer dragging ----- */
  const onGripDown = (e: ReactPointerEvent<HTMLElement>, kind: DragKind, id: string) => {
    if (e.button > 0) return;
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // a synthetic pointer: nothing to capture
    }
    start.current = { x: e.clientX, y: e.clientY, kind, id, grip: e.currentTarget };
  };

  const element = (kind: DragKind, id: string) =>
    root.current?.querySelector<HTMLElement>(`[data-flip="${kind}:${id}"]`) ?? null;
  const listOf = (el: HTMLElement) => el.parentElement as HTMLElement;

  const lift = (e: ReactPointerEvent<HTMLElement>) => {
    const s = start.current!;
    const el = element(s.kind, s.id);
    if (!el) return null;
    if (s.kind === "shelf" && unfolded.has(s.id as Shelf)) {
      // The row folds to be carried.
      setUnfolded((u) => {
        const n = new Set(u);
        n.delete(s.id as Shelf);
        return n;
      });
    }
    const r = el.getBoundingClientRect();
    const height = s.kind === "shelf" ? Math.min(r.height, rowBarHeight(el)) : r.height;
    const list = listOf(el).getBoundingClientRect();
    sprung.current = new Set();
    hover.current = {};
    setMenu(null);
    const d: Drag = {
      kind: s.kind,
      id: s.id,
      dy: Math.min(Math.max(e.clientY - r.top, 0), height),
      height,
      top: r.top - list.top,
      ...(s.kind === "line" ? { into: lineSlotHome(s.id) } : { slot: indexAmongOthers(el) }),
    };
    return d;
  };

  const lineSlotHome = (ref: string) => {
    const line = items.find((l) => l.ref === ref)!;
    const shelf = shelfOf(line, layout)!;
    const own = linesIn(shelf, line.zone);
    return { shelf, zone: zoneKey(shelf, line.zone), slot: own.findIndex((l) => l.ref === ref) };
  };
  const zoneKey = (shelf: Shelf, zone?: string) =>
    zonedShelf(shelf, layout) ? (zone ?? "") : undefined;
  /** The lines of one list: a shelf's, or one zone's inside a supermarket's world aisle. */
  const linesIn = (shelf: Shelf, zone?: string) => {
    const all = linesOn(shelf);
    return zonedShelf(shelf, layout) ? all.filter((l) => (l.zone ?? "") === (zone ?? "")) : all;
  };

  /** How many movable rows come before this one: the slot it starts from. */
  const indexAmongOthers = (el: HTMLElement) =>
    [...listOf(el).children]
      .filter(
        (c) => (c as HTMLElement).dataset.flip && (c as HTMLElement).dataset.fixed === undefined,
      )
      .indexOf(el);

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const s = start.current;
    if (!s) return;
    let d = live.current;
    if (!d) {
      if (Math.hypot(e.clientX - s.x, e.clientY - s.y) < 5) return;
      d = lift(e);
      if (!d) return;
    }
    if (e.clientY < 70) window.scrollBy(0, -12);
    else if (e.clientY > window.innerHeight - 70) window.scrollBy(0, 12);
    const el = element(d.kind, d.id);
    if (!el) return;
    const list = listOf(el);
    const top = e.clientY - d.dy;
    const next: Drag = { ...d, top: top - list.getBoundingClientRect().top };
    if (d.kind !== "line") {
      // The magnet: the slot jumps as soon as the row's middle passes a neighbor's.
      const mid = top + d.height / 2;
      const others = [...list.children].filter(
        (c): c is HTMLElement =>
          !!(c as HTMLElement).dataset.flip &&
          c !== el &&
          (c as HTMLElement).dataset.fixed === undefined,
      );
      const k = others.findIndex((c) => mid < restTop(c) + c.offsetHeight / 2);
      next.slot = k < 0 ? others.length : k;
    } else {
      Object.assign(next, lineTarget(e, d, top));
    }
    live.current = next;
    setDrag(next);
  };

  const lineTarget = (e: ReactPointerEvent, d: Drag, top: number): Partial<Drag> => {
    const under = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
    const list = under?.closest<HTMLElement>("[data-lines]");
    const row = under?.closest<HTMLElement>("[data-row]");
    springOver(row?.dataset.row as Shelf | undefined);
    const line = items.find((l) => l.ref === d.id)!;
    if (list) {
      const shelf = list.dataset.lines as Shelf;
      const zone = list.dataset.zone;
      // A supermarket's world aisle: a line only moves inside its own zone.
      if (zone !== undefined && zone !== (line.zone ?? "")) return {};
      const mid = top + d.height / 2;
      const others = [...list.querySelectorAll<HTMLElement>(":scope > [data-ref]")].filter(
        (c) => c.dataset.ref !== d.id,
      );
      const k = others.findIndex((c) => mid < restTop(c) + c.offsetHeight / 2);
      return { into: { shelf, zone, slot: k < 0 ? others.length : k }, over: undefined };
    }
    if (row) return { into: undefined, over: row.dataset.row as Shelf };
    return {};
  };

  // Held a moment over a folded aisle, a line opens it; reaching another aisle folds back the
  // ones opened that way, not the ones that were open when the drag began.
  const springOver = (row: Shelf | undefined) => {
    const h = hover.current;
    if (row === h.row) return;
    clearTimeout(h.timer);
    h.row = row;
    if (!row) return;
    const back = [...sprung.current].filter((r) => r !== row);
    if (back.length) {
      const anchor = root.current?.querySelector<HTMLElement>(`[data-row="${row}"]`);
      const before = anchor?.getBoundingClientRect().top ?? 0;
      back.forEach((r) => sprung.current.delete(r));
      setUnfolded((u) => {
        const n = new Set(u);
        back.forEach((r) => n.delete(r));
        return n;
      });
      // Folding an aisle above would pull this one from under the pointer: scroll along.
      requestAnimationFrame(() => {
        const after = anchor?.getBoundingClientRect().top ?? before;
        if (after !== before) window.scrollBy(0, after - before);
      });
    }
    if (!unfolded.has(row)) {
      h.timer = setTimeout(() => {
        if (!live.current || hover.current.row !== row) return;
        sprung.current.add(row);
        setUnfolded((u) => new Set(u).add(row));
      }, SPRING_MS);
    }
  };

  const onPointerUp = () => {
    const d = live.current;
    start.current = null;
    live.current = null;
    clearTimeout(hover.current.timer);
    hover.current = {};
    if (!d) return;
    tops.current.set("@drop", 0);
    setDrag(null);
    if (d.kind === "shelf") dropShelf(d);
    else if (d.kind === "zone") dropZone(d);
    else dropLine(d);
  };

  const without = (all: string[], id: string) => all.filter((x) => x !== id);
  const insertAt = <T,>(list: T[], slot: number, v: T) => [
    ...list.slice(0, slot),
    v,
    ...list.slice(slot),
  ];

  const dropShelf = (d: Drag) => {
    const order = insertAt(without(layout.order, d.id) as Shelf[], d.slot ?? 0, d.id as Shelf);
    const next = setShelfOrder(layout, order);
    change(next, position(nameOf(d.id as Shelf), order.indexOf(d.id as Shelf) + 1, order.length), {
      grip: "shelf",
      id: d.id,
    });
  };

  const dropZone = (d: Drag) => {
    const present = presentZones();
    const order = insertAt(without(present, d.id) as WorldZone[], d.slot ?? 0, d.id as WorldZone);
    change(
      setZoneOrder(layout, order),
      position(nameOf(d.id as WorldZone), order.indexOf(d.id as WorldZone) + 1, order.length),
      {
        grip: "zone",
        id: d.id,
      },
    );
  };

  const dropLine = (d: Drag) => {
    const line = items.find((l) => l.ref === d.id);
    if (!line) return;
    const name = line.name;
    if (d.into) {
      const { shelf, zone, slot } = d.into;
      const list = linesIn(shelf, zone).filter((l) => l.ref !== d.id);
      const full = linesOn(shelf)
        .map((l) => l.ref)
        .filter((r) => r !== d.id);
      const nextRef = list[slot]?.ref;
      const prevRef = list[slot - 1]?.ref;
      const at = nextRef
        ? full.indexOf(nextRef)
        : prevRef
          ? full.indexOf(prevRef) + 1
          : full.length;
      const refs = insertAt(full, at, d.id);
      const moved = shelfOf(line, layout) !== shelf;
      setUnfolded((u) => new Set(u).add(shelf));
      change(
        fileLine(layout, line, shelf, refs),
        moved
          ? t("aisleArranger.filedAt", {
              name,
              shelf: inText(shelf),
              position: refs.indexOf(d.id) + 1,
              total: refs.length,
            })
          : position(name, list.slice(0, slot).length + 1, list.length + 1),
        { grip: "line", id: d.id },
      );
    } else if (d.over && d.over !== shelfOf(line, layout)) {
      const refs = [...linesOn(d.over).map((l) => l.ref), d.id];
      setUnfolded((u) => new Set(u).add(d.over!));
      change(
        fileLine(layout, line, d.over, refs),
        t("aisleArranger.filed", { name, shelf: inText(d.over) }),
        {
          grip: "line",
          id: d.id,
        },
      );
    }
    // Aisles opened on the way fold back, except the one the line landed in.
    const keep = d.into?.shelf ?? d.over;
    const back = [...sprung.current].filter((r) => r !== keep);
    if (back.length)
      setUnfolded((u) => {
        const n = new Set(u);
        back.forEach((r) => n.delete(r));
        return n;
      });
    sprung.current = new Set();
  };

  /* ----- Keyboard: the arrow keys move what the focused grip holds ----- */
  const onGripKey = (e: ReactKeyboardEvent, kind: DragKind, id: string) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    const delta = e.key === "ArrowUp" ? -1 : 1;
    const focus = { grip: kind, id };
    if (kind === "shelf") {
      const next = moveShelf(layout, id as Shelf, delta);
      const i = next.order.indexOf(id as Shelf);
      change(next, position(nameOf(id as Shelf), i + 1, next.order.length), focus);
    } else if (kind === "zone") {
      const present = presentZones();
      const next = moveZone(layout, present, id as WorldZone, delta);
      const order = next.zoneOrder.filter((z) => present.includes(z));
      change(
        next,
        position(nameOf(id as WorldZone), order.indexOf(id as WorldZone) + 1, order.length),
        focus,
      );
    } else {
      const next = moveLine(layout, items, id, delta);
      const line = items.find((l) => l.ref === id)!;
      const shelf = standOf(line, layout) as Shelf;
      const list = orderOnShelf(
        items.filter((l) => standOf(l, next) === shelf),
        shelf,
        next,
      ).filter((l) => !zonedShelf(shelf, next) || l.zone === line.zone);
      change(
        next,
        position(line.name, list.findIndex((l) => l.ref === id) + 1, list.length),
        focus,
      );
    }
  };

  /* ----- The « Changer de rayon » menu ----- */
  const menuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!menu) return;
    menuRef.current
      ?.querySelector<HTMLElement>('[aria-checked="true"], [role^="menuitem"]')
      ?.focus();
    const away = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenu(null);
    };
    document.addEventListener("pointerdown", away, true);
    return () => document.removeEventListener("pointerdown", away, true);
  }, [menu]);

  const onMenuKey = (e: ReactKeyboardEvent<HTMLDivElement>, ref: string) => {
    const entries = [...e.currentTarget.querySelectorAll<HTMLElement>('[role^="menuitem"]')];
    const i = entries.indexOf(document.activeElement as HTMLElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const d = e.key === "ArrowDown" ? 1 : -1;
      entries[(i + d + entries.length) % entries.length]?.focus();
    } else if (e.key === "Escape" || e.key === "Tab") {
      if (e.key === "Escape") e.preventDefault();
      setMenu(null);
      root.current?.querySelector<HTMLElement>(`[data-swap="${ref}"]`)?.focus();
    }
  };

  const fileTo = (line: BasketLine, to: Shelf) => {
    setMenu(null);
    if (to === shelfOf(line, layout)) {
      root.current?.querySelector<HTMLElement>(`[data-swap="${line.ref}"]`)?.focus();
      return;
    }
    setUnfolded((u) => new Set(u).add(to));
    change(
      fileLine(layout, line, to),
      t("aisleArranger.filed", { name: line.name, shelf: inText(to) }),
      {
        grip: "line",
        id: line.ref,
      },
    );
  };

  /* ----- Rendering ----- */
  const toggleOpen = (shelf: Shelf) =>
    setUnfolded((u) => {
      const n = new Set(u);
      if (n.has(shelf)) n.delete(shelf);
      else n.add(shelf);
      return n;
    });

  const liftedStyle = (d: Drag): CSSProperties => ({
    position: "absolute",
    left: 0,
    right: 0,
    top: d.top,
    zIndex: 5,
  });

  /** Renders `children` (keyed) with the drag's slot inserted where it is, the dragged one in place. */
  const withSlot = <T,>(
    list: T[],
    key: (t: T) => string,
    draggedKey: string | undefined,
    slot: number | undefined,
    render: (t: T) => ReactNode,
    placeholder: (k: string) => ReactNode,
  ) => {
    const out: ReactNode[] = [];
    let k = 0;
    for (const t of list) {
      if (key(t) !== draggedKey) {
        if (slot === k) out.push(placeholder(`slot-${k}`));
        k++;
      }
      out.push(render(t));
    }
    if (slot !== undefined && slot >= k) out.push(placeholder(`slot-${k}`));
    return out;
  };

  const lineRow = (line: BasketLine) => {
    const lifted = drag?.kind === "line" && drag.id === line.ref;
    const moved = layout.moves[line.ref] !== undefined;
    const home = homeShelf(line, layout);
    return (
      <li
        key={line.ref}
        data-ref={line.ref}
        data-flip={`line:${line.ref}`}
        data-lifted={lifted || undefined}
        className={`${styles.line}${lifted ? ` ${styles.liftedLine}` : ""}`}
        style={lifted && drag ? liftedStyle(drag) : undefined}
      >
        <button
          type="button"
          className={styles.grip}
          data-grip={`line:${line.ref}`}
          aria-label={t("aisleArranger.gripLine", { name: line.name })}
          onPointerDown={(e) => onGripDown(e, "line", line.ref)}
          onKeyDown={(e) => onGripKey(e, "line", line.ref)}
        >
          <Pen shape="grip" />
        </button>
        <span className={styles.lineText}>
          <LineText line={line} />
          {moved && <span className={styles.moved}>{t("aisleArranger.movedHere")}</span>}
        </span>
        {moved && home && (
          <button
            type="button"
            className={styles.iconButton}
            title={t("aisleArranger.putBack", { shelf: inText(home) })}
            aria-label={t("aisleArranger.putBackLabel", { name: line.name, shelf: inText(home) })}
            onClick={() => {
              const back = unfileLine(layout, line);
              const there = standOf(line, back);
              change(
                back,
                there === "others"
                  ? t("aisleArranger.backOthers", { name: line.name })
                  : t("aisleArranger.backHome", { name: line.name, shelf: inText(there) }),
                { open: shelfOf(line, layout)! },
              );
            }}
          >
            <Pen shape="undo" />
          </button>
        )}
        <span className={styles.menuWrap}>
          <button
            type="button"
            className={styles.iconButton}
            data-swap={line.ref}
            aria-haspopup="menu"
            aria-expanded={menu === line.ref}
            aria-label={t("aisleArranger.swap", { name: line.name })}
            onClick={() => setMenu((m) => (m === line.ref ? null : line.ref))}
          >
            <Pen shape="swap" />
          </button>
          {menu === line.ref && (
            // eslint-disable-next-line jsx-a11y/interactive-supports-focus -- the focus goes to the menu's items (roving), never to the menu itself
            <div
              ref={menuRef}
              className={styles.menu}
              role="menu"
              aria-label={t("aisleArranger.swap", { name: line.name })}
              onKeyDown={(e) => onMenuKey(e, line.ref)}
            >
              {moved && home && (
                <button
                  type="button"
                  role="menuitem"
                  className={`${styles.menuItem} ${styles.menuReset}`}
                  onClick={() => fileTo(line, home)}
                >
                  <Pen shape="undo" className={styles.menuSign} />
                  <span>
                    {t(
                      vis.includes(home) ? "aisleArranger.putBack" : "aisleArranger.putBackAbsent",
                      {
                        shelf: inText(home),
                      },
                    )}
                  </span>
                </button>
              )}
              {vis.map((shelf, i) => {
                const here = shelf === shelfOf(line, layout);
                return (
                  <button
                    key={shelf}
                    type="button"
                    role="menuitemradio"
                    aria-checked={here}
                    className={styles.menuItem}
                    onClick={() => fileTo(line, shelf)}
                  >
                    <span className={styles.menuNum}>{i + 1}</span>
                    <span>{nameOf(shelf)}</span>
                    {here && <Pen shape="check" className={styles.menuSign} />}
                  </button>
                );
              })}
            </div>
          )}
        </span>
      </li>
    );
  };

  const linePlaceholder = (k: string) => (
    <li key={k} className={styles.lineSlot} style={{ height: drag?.height }} aria-hidden="true" />
  );

  const lineList = (shelf: Shelf, lines: BasketLine[], zone?: string) => {
    const into = drag?.kind === "line" ? drag.into : undefined;
    const here = into && into.shelf === shelf && (into.zone ?? undefined) === (zone ?? undefined);
    const dragged = drag?.kind === "line" ? drag.id : undefined;
    return (
      <ul className={styles.lines} data-lines={shelf} data-zone={zone}>
        {withSlot(
          lines,
          (l) => l.ref,
          dragged,
          here ? into!.slot : undefined,
          lineRow,
          linePlaceholder,
        )}
        {!lines.length && !here && <li className={styles.nothing}>{t("aisleArranger.nothing")}</li>}
      </ul>
    );
  };

  const shelfBody = (shelf: Shelf) => {
    const lines = linesOn(shelf);
    if (!zonedShelf(shelf, layout)) return lineList(shelf, lines);
    const groups = zoneGroups(lines, layout);
    const zoneDrag = drag?.kind === "zone" ? drag : undefined;
    return (
      <ul className={styles.zones}>
        {withSlot(
          groups,
          (g) => g.zone ?? "",
          zoneDrag?.id,
          zoneDrag?.slot !== undefined ? zoneDrag.slot + (groups[0]?.zone ? 0 : 1) : undefined,
          (g) => {
            if (!g.zone) {
              return (
                <li key="none" data-flip="zone:none" data-fixed="" className={styles.zoneBlock}>
                  {lineList(shelf, g.lines, "")}
                </li>
              );
            }
            const lifted = zoneDrag?.id === g.zone;
            return (
              <li
                key={g.zone}
                data-flip={`zone:${g.zone}`}
                data-lifted={lifted || undefined}
                className={`${styles.zoneBlock}${lifted ? ` ${styles.liftedBlock}` : ""}`}
                style={lifted && zoneDrag ? liftedStyle(zoneDrag) : undefined}
              >
                <div className={styles.zoneBar}>
                  <button
                    type="button"
                    className={styles.grip}
                    data-grip={`zone:${g.zone}`}
                    aria-label={t("aisleArranger.gripZone", { zone: nameOf(g.zone) })}
                    onPointerDown={(e) => onGripDown(e, "zone", g.zone!)}
                    onKeyDown={(e) => onGripKey(e, "zone", g.zone!)}
                  >
                    <Pen shape="grip" />
                  </button>
                  <span className={styles.zoneSign}>{icon?.(g.zone)}</span>
                  <span className={styles.zoneName}>{nameOf(g.zone)}</span>
                </div>
                {!lifted && lineList(shelf, g.lines, g.zone)}
              </li>
            );
          },
          (k) => (
            <li
              key={k}
              className={styles.zoneSlot}
              style={{ height: zoneDrag?.height }}
              aria-hidden="true"
            />
          ),
        )}
      </ul>
    );
  };

  const shelfDrag = drag?.kind === "shelf" ? drag : undefined;
  // The numbers a row shows: its place among the shelves this store has — while a row is
  // carried, counted at the slot it would land in, so the numbers follow the drag.
  const shown =
    shelfDrag?.slot !== undefined
      ? insertAt(
          without(layout.order, shelfDrag.id) as Shelf[],
          shelfDrag.slot,
          shelfDrag.id as Shelf,
        )
      : layout.order;
  const numbers = new Map(
    shown.filter((x) => !layout.hidden.includes(x)).map((x, k) => [x, k + 1] as const),
  );
  const rows = withSlot(
    layout.order,
    (s) => s,
    shelfDrag?.id,
    shelfDrag?.slot,
    (shelf) => {
      const hidden = layout.hidden.includes(shelf);
      const lifted = shelfDrag?.id === shelf;
      const count = linesOn(shelf).length;
      const open = unfolded.has(shelf) && !lifted;
      const i = layout.order.indexOf(shelf);
      const label = nameOf(shelf);
      const over = drag?.kind === "line" && drag.over === shelf;
      return (
        <li
          key={shelf}
          data-row={shelf}
          data-flip={`shelf:${shelf}`}
          data-lifted={lifted || undefined}
          className={[
            styles.row,
            hidden ? styles.hidden : "",
            lifted ? styles.liftedRow : "",
            over ? styles.drop : "",
          ]
            .filter(Boolean)
            .join(" ")}
          style={lifted && shelfDrag ? liftedStyle(shelfDrag) : undefined}
        >
          <div className={styles.bar}>
            <button
              type="button"
              className={styles.grip}
              data-grip={`shelf:${shelf}`}
              aria-label={t("aisleArranger.gripShelf", {
                shelf: label,
                position: i + 1,
                total: layout.order.length,
              })}
              onPointerDown={(e) => onGripDown(e, "shelf", shelf)}
              onKeyDown={(e) => onGripKey(e, "shelf", shelf)}
            >
              <Pen shape="grip" />
            </button>
            <span className={styles.num} aria-hidden="true">
              {numbers.get(shelf) ?? "–"}
            </span>
            <button
              type="button"
              className={styles.open}
              data-open={shelf}
              aria-expanded={open}
              onClick={() => toggleOpen(shelf)}
            >
              <Pen shape="right" className={styles.chev} />
              <span className={styles.sign}>{icon?.(shelf)}</span>
              <span className={styles.text}>
                <span className={styles.name}>{label}</span>
                <span className={styles.count}>
                  {hidden
                    ? t("aisleArranger.absent")
                    : count
                      ? t("aisleArranger.items", { count })
                      : t("aisleArranger.nothingToTake")}
                </span>
              </span>
            </button>
            <button
              type="button"
              className={styles.iconButton}
              aria-label={t("aisleArranger.up", { shelf: label })}
              disabled={i === 0}
              onClick={() =>
                change(moveShelf(layout, shelf, -1), position(label, i, layout.order.length))
              }
            >
              <Pen shape="up" />
            </button>
            <button
              type="button"
              className={styles.iconButton}
              aria-label={t("aisleArranger.down", { shelf: label })}
              disabled={i === layout.order.length - 1}
              onClick={() =>
                change(moveShelf(layout, shelf, 1), position(label, i + 2, layout.order.length))
              }
            >
              <Pen shape="down" />
            </button>
            <button
              type="button"
              className={styles.iconButton}
              aria-pressed={hidden}
              aria-label={t(hidden ? "aisleArranger.show" : "aisleArranger.hide", { shelf: label })}
              onClick={() =>
                change(
                  toggleShelf(layout, shelf),
                  t(hidden ? "aisleArranger.shown" : "aisleArranger.hidden", { shelf: label }),
                )
              }
            >
              <Pen shape={hidden ? "eyeOff" : "eye"} />
            </button>
          </div>
          {open && <div className={styles.body}>{shelfBody(shelf)}</div>}
        </li>
      );
    },
    (k) => (
      <li
        key={k}
        className={styles.rowSlot}
        style={{ height: shelfDrag?.height }}
        aria-hidden="true"
      />
    ),
  );

  return (
    <div
      ref={root}
      className={`${styles.arranger}${drag ? ` ${styles.dragging}` : ""}${className ? ` ${className}` : ""}`}
      style={style}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <ol className={styles.rows}>{rows}</ol>
      {onReset && (
        <p className={styles.foot}>
          <button type="button" className={styles.reset} onClick={onReset}>
            {t("aisleArranger.reset")}
          </button>
        </p>
      )}
      <p className={styles.sr} aria-live="polite">
        {said}
      </p>
    </div>
  );
}

/**
 * Where an element sits once its own slide is over: its box minus the translation a FLIP may
 * still have it in. Measuring mid-slide would add the offsets up from one pointer move to the next.
 */
function restTop(el: HTMLElement) {
  const box = el.getBoundingClientRect().top;
  if (typeof DOMMatrixReadOnly === "undefined" || typeof getComputedStyle !== "function")
    return box;
  const t = getComputedStyle(el).transform;
  return t && t !== "none" ? box - new DOMMatrixReadOnly(t).m42 : box;
}

/** A row's own bar, without the lines it may have open. */
function rowBarHeight(row: HTMLElement) {
  const bar = row.firstElementChild as HTMLElement | null;
  return bar ? bar.getBoundingClientRect().height + 2 : row.getBoundingClientRect().height;
}
