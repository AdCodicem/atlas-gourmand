import { useId, useState, type CSSProperties } from "react";
import { Checkbox } from "../core/Checkbox";
import {
  resolveIngredient,
  scaleQty,
  type Ingredient,
  type IngredientGroup,
  type ScaledQty,
} from "./scaling";
import styles from "./IngredientList.module.css";

/** Colonne des quantités : l'unité ne s'écrit que si l'ingrédient en porte une —
 *  sans elle le nombre reste seul et c'est le nom, à droite, qui s'accorde. */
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

/** Liste d'ingrédients recalculée selon le nombre de personnes (arrondis intelligents via scaling). */
export interface IngredientListProps {
  /**
   * Liste plate `{ name, qty, unit? }` (unit ∈ g, ml, c. à s., c. à c., gousse, botte… ;
   * absente, la quantité se compte en pièces et c'est le nom qui s'accorde), ou groupes
   * `{ title, items }` pour isoler une sous-préparation (bouillon, sauce, garniture).
   */
  ingredients: Ingredient[] | IngredientGroup[];
  /** Nombre de personnes pour lequel les qty sont écrites (défaut 4) — commun à tous les groupes */
  baseServings?: number;
  /** Nombre de personnes affiché (depuis PortionCalculator) */
  servings?: number;
  /** Replie/déplie chaque groupe au clic sur son titre (défaut false) */
  collapsible?: boolean;
  /** Compte les ingrédients à droite du titre de groupe (défaut true) */
  showCounts?: boolean;
  /**
   * Liste effective après chaque changement : variantes choisies substituées,
   * facultatifs décochés retirés. Quantités de base — à mettre à l'échelle avec `scaleQty`.
   */
  onSelectionChange?: (ingredients: Ingredient[]) => void;
  style?: CSSProperties;
}

/** Ce que l'utilisateur a coché/choisi, par clé de ligne « groupe:ingrédient ». */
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
  baseServings = 4,
  servings = 4,
  collapsible = false,
  showCounts = true,
  onSelectionChange,
  style,
}: IngredientListProps) {
  const uid = useId();
  const grouped = isGrouped(ingredients);
  const groups: IngredientGroup[] = grouped ? ingredients : [{ title: "", items: ingredients }];

  // Groupes repliés à la main — sinon on retombe sur defaultOpen.
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const [sel, setSel] = useState<Selection>(() => {
    const off: Record<string, boolean> = {};
    const groupsOff: Record<string, boolean> = {};
    groups.forEach((g, gi) => {
      if (g.optional && g.defaultIncluded === false) groupsOff[g.title] = true;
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
      if (g.optional && next.groupsOff[g.title]) return;
      g.items.forEach((ing, ii) => {
        const k = `${gi}:${ii}`;
        if (ing.optional && next.off[k]) return;
        kept.push(resolveIngredient(ing, next.picks[k] ?? 0));
      });
    });
    onSelectionChange(kept);
  };

  /** Famille de variantes : une ligne par option, le choix se fait dans la gouttière. */
  const family = (ing: Ingredient, k: string, ii: number, pick: number, kept: boolean) => {
    const count = 1 + (ing.alternatives?.length ?? 0);
    const option = (vi: number) => {
      const o = resolveIngredient(ing, vi);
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
          <span>
            {s.name ?? o.name}
            {o.note && <em className={styles.nuance}>{o.note}</em>}
          </span>
        </label>
      );
    };
    return (
      <li key={ii} className={styles.family}>
        <div className={styles.rgroup} role="radiogroup" aria-label={ing.name}>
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
              <span>sans {ing.name}</span>
            </label>
          )}
        </div>
      </li>
    );
  };

  const row = (ing: Ingredient, gi: number, ii: number, gutter: boolean) => {
    const k = `${gi}:${ii}`;
    const kept = !(ing.optional && sel.off[k]);
    if (ing.alternatives?.length) return family(ing, k, ii, sel.picks[k] ?? 0, kept);
    const s = scaleQty(ing.qty, ing.unit, servings, baseServings, ing);
    const name = s.name ?? ing.name;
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
        {!ing.note && !ing.optional ? (
          <span>{name}</span>
        ) : (
          <span>
            {name}
            {ing.note && <em className={styles.nuance}>{ing.note}</em>}
            {ing.optional && <span className={styles.flag}>facultatif</span>}
          </span>
        )}
      </li>
    );
  };

  // Gouttière réservée dès qu'une ligne porte une décision (facultatif ou variantes),
  // pour que la colonne des quantités reste alignée.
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
        const open = !collapsible || (toggled[group.title] ?? group.defaultOpen ?? true);
        const kept = !(group.optional && sel.groupsOff[group.title]);
        const bodyId = `${uid}-${gi}`;
        const count = group.items.length;
        const countLabel = `${count} ingrédient${count > 1 ? "s" : ""}`;
        return (
          <section
            className={`${styles.group}${kept ? "" : ` ${styles.out}`}`}
            key={group.title || gi}
          >
            <div className={styles.head}>
              {group.optional && (
                <span className={styles.pick}>
                  <Checkbox
                    checked={kept}
                    aria-label={group.title}
                    onChange={() =>
                      update({ ...sel, groupsOff: { ...sel.groupsOff, [group.title]: kept } })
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
                  onClick={() => setToggled({ ...toggled, [group.title]: !open })}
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
