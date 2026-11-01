import { useId, useState, type CSSProperties } from "react";
import { Checkbox } from "../core/Checkbox";
import { Peek, type PeekSheet } from "../core/Peek";
import {
  hydrateIngredient,
  resolveIngredient,
  scaleQty,
  type Ingredient,
  type IngredientGroup,
  type Pantry,
  type ScaledQty,
} from "./scaling";
import styles from "./IngredientList.module.css";

/** Quantity column: the unit is written only if the ingredient carries one —
 *  without it the number stands alone and it's the name, on the right, that agrees. */
function qtyCell(s: ScaledQty) {
  return (
    <span className={styles.qty}>
      {s.unit ? (
        <>
          {s.qty} <em>{s.unit}</em>
        </>
      ) : (
        s.qty
      )}
    </span>
  );
}

/**
 * Nuances written beside the name: the buying criterion first, then the gesture.
 * The space is inside the italics, not in the margin: without it, a screen reader
 * reads the line as « gîte de bœufà trancher fin ».
 */
function nuances(ing: Ingredient) {
  return (
    <>
      {ing.note && <em className={styles.nuance}> {ing.note}</em>}
      {ing.prep && <em className={styles.nuance}> {ing.prep}</em>}
    </>
  );
}

/** Ingredient list recomputed for the number of servings (intelligent rounding via scaling). */
export interface IngredientListProps {
  /**
   * Flat list `{ ref, qty, unit? }` (unit ∈ g, ml, tbsp, tsp, clove, bunch…;
   * when absent, the quantity counts pieces and it's the name that agrees), or groups
   * `{ id, title, items }` to set apart a sub-preparation (broth, sauce, garnish).
   */
  ingredients: Ingredient[] | IngredientGroup[];
  /**
   * Foodstuff catalog: it provides the name and agreements the recipe doesn't rewrite.
   * Without it, each ingredient must carry its own `name` — failing that, the `ref` is shown.
   */
  pantry?: Pantry;
  /** Number of servings the qty values are written for (default 4) — shared by all groups */
  baseServings?: number;
  /** Number of servings displayed (from PortionCalculator) */
  servings?: number;
  /** Collapses/expands each group when its title is clicked (default false) */
  collapsible?: boolean;
  /** Counts the ingredients to the right of the group title (default true) */
  showCounts?: boolean;
  /**
   * Effective list after each change: chosen alternatives substituted, unchecked optionals
   * removed, names filled in from the catalog. Base quantities — to be scaled with
   * `scaleQty`, or poured as they are into `addToBasket` along with `servings`.
   */
  onSelectionChange?: (ingredients: Ingredient[]) => void;
  /**
   * Makes a foodstuff's name a link to its sheet: return a link for the refs that have
   * one, `undefined` for the others — with a `peek`, the name also shows a preview card.
   * Plain lines only — a choice between alternatives is already a control, and a link
   * inside it would be one control inside another.
   */
  foodstuffLink?: (ref: string) => FoodstuffLink | undefined;
  style?: CSSProperties;
}

/** Where a foodstuff's name leads: a page (`href`), an action (`onClick`), or both. */
export interface FoodstuffLink {
  href?: string;
  onClick?: () => void;
  /**
   * A quick look before the page: the name becomes a `Peek` — it carries the sheet's sign,
   * and its card comes out on hover, focus or a first tap. `href`/`onClick` stay the
   * destination, for the name as for the card's link.
   */
  peek?: PeekSheet;
}

/** What the user has checked/chosen, by "group:ingredient" line key. */
interface Selection {
  off: Record<string, boolean>;
  groupsOff: Record<string, boolean>;
  picks: Record<string, number>;
}

function isGrouped(list: Ingredient[] | IngredientGroup[]): list is IngredientGroup[] {
  return list.length > 0 && "items" in list[0];
}

export function IngredientList({
  ingredients = [],
  pantry,
  baseServings = 4,
  servings = 4,
  collapsible = false,
  showCounts = true,
  onSelectionChange,
  foodstuffLink,
  style,
}: IngredientListProps) {
  const uid = useId();
  // The catalog is applied once and for all: everywhere below, an ingredient carries
  // its name — the display, the agreement, the accessible labels and the returned selection.
  const named = (ing: Ingredient, pick = 0) =>
    hydrateIngredient(resolveIngredient(ing, pick), pantry);
  const grouped = isGrouped(ingredients);
  const groups: IngredientGroup[] = grouped
    ? ingredients
    : [{ id: "", title: "", items: ingredients }];

  // Groups collapsed by hand — otherwise we fall back on defaultOpen.
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const [sel, setSel] = useState<Selection>(() => {
    const off: Record<string, boolean> = {};
    const groupsOff: Record<string, boolean> = {};
    groups.forEach((g, gi) => {
      if (g.optional && g.defaultIncluded === false) groupsOff[g.id] = true;
      g.items.forEach((ing, ii) => {
        if (ing.optional && ing.defaultIncluded === false) off[`${gi}:${ii}`] = true;
      });
    });
    return { off, groupsOff, picks: {} };
  });

  const update = (next: Selection) => {
    setSel(next);
    if (!onSelectionChange) return;
    const kept: Ingredient[] = [];
    groups.forEach((g, gi) => {
      if (g.optional && next.groupsOff[g.id]) return;
      g.items.forEach((ing, ii) => {
        const k = `${gi}:${ii}`;
        if (ing.optional && next.off[k]) return;
        kept.push(named(ing, next.picks[k] ?? 0));
      });
    });
    onSelectionChange(kept);
  };

  /** A family of alternatives: one line per option, the choice is made in the gutter. */
  const family = (ing: Ingredient, k: string, ii: number, pick: number, kept: boolean) => {
    const count = 1 + (ing.alternatives?.length ?? 0);
    const label = named(ing).name;
    const option = (vi: number) => {
      const o = named(ing, vi);
      const s = scaleQty(o.qty, o.unit, servings, baseServings, o);
      const on = kept && vi === pick;
      return (
        <label key={vi} className={`${styles.orow}${on ? "" : ` ${styles.off}`}`}>
          <input
            type="radio"
            name={`${uid}-${k}`}
            checked={on}
            onChange={() =>
              update({ ...sel, picks: { ...sel.picks, [k]: vi }, off: { ...sel.off, [k]: false } })
            }
          />
          <span className={styles.pick}>
            <span className={styles.dot} />
          </span>
          {qtyCell(s)}
          {/* Not rendered between flex items, but the radio's name needs it: « 2 piments oiseau ». */}{" "}
          <span>
            {s.name ?? o.name}
            {nuances(o)}
          </span>
        </label>
      );
    };
    return (
      <li key={ii} className={styles.family}>
        <div className={styles.rgroup} role="radiogroup" aria-label={label}>
          {Array.from({ length: count }, (_, vi) => option(vi))}
          {ing.optional && (
            <label className={`${styles.orow}${kept ? ` ${styles.off}` : ""}`}>
              <input
                type="radio"
                name={`${uid}-${k}`}
                checked={!kept}
                onChange={() => update({ ...sel, off: { ...sel.off, [k]: true } })}
              />
              <span className={styles.pick}>
                <span className={styles.dot} />
              </span>
              <span className={styles.qty} aria-hidden="true">
                —
              </span>
              <span>sans {label}</span>
            </label>
          )}
        </div>
      </li>
    );
  };

  const row = (raw: Ingredient, gi: number, ii: number, gutter: boolean) => {
    const k = `${gi}:${ii}`;
    const kept = !(raw.optional && sel.off[k]);
    if (raw.alternatives?.length) return family(raw, k, ii, sel.picks[k] ?? 0, kept);
    const ing = named(raw);
    const s = scaleQty(ing.qty, ing.unit, servings, baseServings, ing);
    const label = s.name ?? ing.name;
    const link = foodstuffLink?.(ing.ref);
    const name = !link ? (
      label
    ) : link.peek ? (
      <Peek
        {...link.peek}
        href={link.href ?? link.peek.href}
        onOpen={link.onClick ?? link.peek.onOpen}
      >
        {label}
      </Peek>
    ) : link.href ? (
      <a className={styles.link} href={link.href} onClick={link.onClick}>
        {label}
      </a>
    ) : (
      <button type="button" className={styles.link} onClick={link.onClick}>
        {label}
      </button>
    );
    return (
      <li key={ii} className={kept ? undefined : styles.out}>
        {gutter && (
          <span className={styles.pick}>
            {ing.optional && (
              <Checkbox
                checked={kept}
                aria-label={ing.name}
                onChange={() => update({ ...sel, off: { ...sel.off, [k]: kept } })}
              />
            )}
          </span>
        )}
        {qtyCell(s)}
        {!ing.note && !ing.prep && !ing.optional ? (
          <span>{name}</span>
        ) : (
          <span>
            {name}
            {nuances(ing)}
            {ing.optional && <span className={styles.flag}>facultatif</span>}
          </span>
        )}
      </li>
    );
  };

  // A gutter is reserved as soon as one line carries a decision (optional or alternatives),
  // so that the quantity column stays aligned.
  const rows = (items: Ingredient[], gi: number) => {
    const gutter = items.some((i) => i.optional || i.alternatives?.length);
    return items.map((ing, ii) => row(ing, gi, ii, gutter));
  };
  if (!grouped)
    return (
      <ul className={styles.ing} style={style}>
        {rows(groups[0].items, 0)}
      </ul>
    );

  return (
    <div className={styles.groups} style={style}>
      {groups.map((group, gi) => {
        const open = !collapsible || (toggled[group.id] ?? group.defaultOpen ?? true);
        const kept = !(group.optional && sel.groupsOff[group.id]);
        const bodyId = `${uid}-${gi}`;
        const count = group.items.length;
        const countLabel = `${count} ingrédient${count > 1 ? "s" : ""}`;
        return (
          <section className={`${styles.group}${kept ? "" : ` ${styles.out}`}`} key={group.id}>
            <div className={styles.head}>
              {group.optional && (
                <span className={styles.pick}>
                  <Checkbox
                    checked={kept}
                    aria-label={group.title}
                    onChange={() =>
                      update({ ...sel, groupsOff: { ...sel.groupsOff, [group.id]: kept } })
                    }
                  />
                </span>
              )}
              {collapsible ? (
                <button
                  type="button"
                  className={styles.toggle}
                  aria-expanded={open}
                  aria-controls={bodyId}
                  onClick={() => setToggled({ ...toggled, [group.id]: !open })}
                >
                  <svg className={styles.chev} viewBox="0 0 24 24" aria-hidden="true">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                  <span className={styles.title}>{group.title}</span>
                </button>
              ) : (
                <h4 className={styles.title}>{group.title}</h4>
              )}
              {group.optional && <span className={styles.flag}>facultatif</span>}
              {showCounts && <span className={styles.count}>{countLabel}</span>}
            </div>
            <div id={bodyId} hidden={!open}>
              {group.note && <p className={styles.note}>{group.note}</p>}
              <ul className={styles.ing}>{rows(group.items, gi)}</ul>
            </div>
          </section>
        );
      })}
    </div>
  );
}
