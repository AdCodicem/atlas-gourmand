import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { Peek, type PeekSheet } from "../core/Peek";
import { Link } from "../core/link";
import { useHeadingLevel, type HeadingLevel } from "../core/heading";
import { useUiTranslation } from "../../i18n/i18n";
import {
  asGroups,
  defaultChoice,
  hydrateIngredient,
  lineKey,
  resolveIngredient,
  scaleQty,
  selectIngredients,
  senseLabel,
  type Ingredient,
  type IngredientAlternative,
  type IngredientChoice,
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

/** « 3 c. à s. » or « 2 » — a quantity inside a sentence, unit and all. */
function inline(s: ScaledQty) {
  return s.unit ? `${s.qty} ${s.unit}` : s.qty;
}

/**
 * What is written after the name, as the journal comments it: the buying criterion, then the
 * gesture, behind a dash, in the comments' italics. The space is inside the comment: without
 * it, a screen reader reads the line as « gîte de bœuf– à trancher fin ».
 */
function comments(ing: Pick<Ingredient, "note" | "prep">) {
  const words = [ing.note, ing.prep].filter(Boolean).join(", ");
  return words ? <em className={styles.comment}> – {words}</em> : null;
}

/** The two signs an optional's button draws — Tabler's x and plus, at the pen line. */
function OptSign({ removed }: { removed: boolean }) {
  return (
    <svg className={styles.optSign} viewBox="0 0 24 24" aria-hidden="true">
      {removed ? (
        <>
          <path d="M12 5l0 14" />
          <path d="M5 12l14 0" />
        </>
      ) : (
        <>
          <path d="M18 6l-12 12" />
          <path d="M6 6l12 12" />
        </>
      )}
    </svg>
  );
}

/**
 * Ingredient list recomputed for the number of servings (intelligent rounding via scaling),
 * written in the reader's language: its own words (« facultatif », « La recette », the counts, the
 * optionals' buttons) from the `ui` catalog (`ingredientList.*`), its quantities through
 * `scaleQty` with that language's grammar — the names, notes and titles are the content's, already
 * in the page's language.
 */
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
   * What the reader has chosen — alternatives picked, optionals removed. Given, the list is
   * controlled: the parent keeps it (per recipe, seeded from a diet) and receives every change
   * through `onChoiceChange`. Absent, the list keeps its own, from the recipe's defaults.
   */
  choice?: IngredientChoice;
  onChoiceChange?: (choice: IngredientChoice) => void;
  /**
   * Effective list after each change: chosen alternatives substituted, removed optionals left
   * out, names filled in from the catalog (`selectIngredients`). Base quantities — to be scaled
   * with `scaleQty`, or poured as they are into `addToBasket` along with `servings`.
   */
  onSelectionChange?: (ingredients: Ingredient[]) => void;
  /**
   * Makes a foodstuff's name a link to its sheet: return a link for the refs that have
   * one, `undefined` for the others — with a `peek`, the name also shows a preview card.
   * Only the line's own name: an alternative written under it is a button that takes it.
   */
  foodstuffLink?: (ref: string) => FoodstuffLink | undefined;
  /**
   * The sign written before an option under a line: an alternative (its `sense`, its `diet`),
   * or `null` for the recipe's own once an alternative has taken its place. The design system
   * ships no icon — the site draws its own, at the pen line.
   */
  optionIcon?: (alternative: IngredientAlternative | null) => ReactNode;
  /** Forces the group titles' level — default: their `Section`'s */
  headingLevel?: HeadingLevel;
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

export function IngredientList({
  ingredients = [],
  pantry,
  baseServings = 4,
  servings = 4,
  collapsible = false,
  showCounts = true,
  choice: controlled,
  onChoiceChange,
  onSelectionChange,
  foodstuffLink,
  optionIcon,
  headingLevel,
  style,
}: IngredientListProps) {
  const uid = useId();
  const { t, locale, grammar } = useUiTranslation();
  const Title = `h${useHeadingLevel(headingLevel)}` as const;
  const grouped = ingredients.length > 0 && "items" in ingredients[0];
  const groups = asGroups(ingredients);

  // Groups collapsed by hand — otherwise we fall back on defaultOpen.
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const [own, setOwn] = useState<IngredientChoice>(() => defaultChoice(ingredients));
  const sel = controlled ?? own;

  const update = (next: IngredientChoice) => {
    if (!controlled) setOwn(next);
    onChoiceChange?.(next);
    onSelectionChange?.(selectIngredients(ingredients, next, pantry));
  };

  const scaled = (ing: Ingredient & { name: string }) =>
    scaleQty(ing.qty, ing.unit, servings, baseServings, ing, grammar);

  const nameOf = (ing: Ingredient & { name: string }, label: string) => {
    const link = foodstuffLink?.(ing.ref);
    if (!link) return label;
    if (link.peek)
      return (
        <Peek
          {...link.peek}
          href={link.href ?? link.peek.href}
          onOpen={link.onClick ?? link.peek.onOpen}
        >
          {label}
        </Peek>
      );
    return link.href ? (
      <Link className={styles.link} href={link.href} onClick={link.onClick}>
        {label}
      </Link>
    ) : (
      <button type="button" className={styles.link} onClick={link.onClick}>
        {label}
      </button>
    );
  };

  /**
   * The options written under a line: every choice but the one on the line — the recipe's own
   * among them once an alternative has taken its place. Each is a button that takes it.
   */
  const options = (raw: Ingredient, k: string, pick: number) => {
    const all: Array<IngredientAlternative | null> = [null, ...(raw.alternatives ?? [])];
    return all.map((alt, vi) => {
      if (vi === pick) return null;
      const o = hydrateIngredient(resolveIngredient(raw, vi), pantry);
      const s = scaled(o);
      const type = alt
        ? (alt.label ?? senseLabel(alt.sense ?? "choice", locale))
        : t("ingredientList.recipe");
      const what = `${inline(s)} ${s.name ?? o.name}`;
      const comment = alt ? alt.comment : raw.comment;
      return (
        <button
          key={vi}
          type="button"
          className={styles.option}
          // No aria-label: named by what it shows — « Sans poisson : 3 c. à s. sauce soja claire
          // – … » — so a reader piloting by voice says what they read; the group says it's a choice.
          onClick={() => update({ ...sel, picks: { ...sel.picks, [k]: vi } })}
        >
          {optionIcon && (
            <span className={styles.optionSign} aria-hidden="true">
              {optionIcon(alt)}
            </span>
          )}
          <span>
            <span className={styles.optionType}>{t("ingredientList.optionType", { type })}</span>{" "}
            <span className={styles.optionName}>{what}</span>
            {o.prep && <span> – {o.prep}</span>}
            {comment && <span> – {comment}</span>}
          </span>
        </button>
      );
    });
  };

  const row = (raw: Ingredient, groupId: string, groupOff: boolean) => {
    const k = lineKey(groupId, raw.ref);
    const pick = sel.picks[k] ?? 0;
    const removed = groupOff || !!(raw.optional && sel.off[k]);
    const ing = hydrateIngredient(resolveIngredient(raw, pick), pantry);
    const s = scaled(ing);
    const label = s.name ?? ing.name;
    return (
      <li key={raw.ref} className={removed ? styles.out : undefined}>
        <div className={styles.line}>
          {/* One continuous line, read as a sentence: the quantity, then the name after it. */}
          <span className={styles.what}>
            {qtyCell(s)} <span className={styles.name}>{nameOf(ing, label)}</span>
            {comments(ing)}
            {raw.optional && <em className={styles.optional}> {t("ingredientList.optional")}</em>}
            {/* The strike is seen; a screen reader hears it said. */}
            {removed && <span className={styles.sr}> {t("ingredientList.removed")}</span>}
          </span>
          {raw.optional && !groupOff && (
            <button
              type="button"
              className={styles.opt}
              aria-label={t(removed ? "ingredientList.restore" : "ingredientList.remove", {
                name: ing.name,
              })}
              title={t(removed ? "ingredientList.restore" : "ingredientList.remove", {
                name: ing.name,
              })}
              onClick={() => update({ ...sel, off: { ...sel.off, [k]: !removed } })}
            >
              <OptSign removed={removed} />
            </button>
          )}
        </div>
        {raw.alternatives?.length && !removed ? (
          <div
            role="group"
            aria-label={t("ingredientList.otherChoices", {
              name: hydrateIngredient(raw, pantry).name,
            })}
            className={styles.options}
          >
            {options(raw, k, pick)}
          </div>
        ) : null}
      </li>
    );
  };

  if (!grouped)
    return (
      <ul className={styles.ing} style={style}>
        {groups[0].items.map((ing) => row(ing, "", false))}
      </ul>
    );

  return (
    <div className={styles.groups} style={style}>
      {groups.map((group) => {
        const open = !collapsible || (toggled[group.id] ?? group.defaultOpen ?? true);
        const removed = !!(group.optional && sel.groupsOff[group.id]);
        const bodyId = `${uid}-${group.id}`;
        const count = group.items.length;
        const countLabel = t("ingredientList.count", { count });
        // The title inside a sentence: its first letter lowered, the rest (a proper noun) kept.
        const titleName = group.title
          ? group.title[0].toLocaleLowerCase(grammar.intl) + group.title.slice(1)
          : group.title;
        const toggleName = t(removed ? "ingredientList.restore" : "ingredientList.remove", {
          name: titleName,
        });
        return (
          <section className={`${styles.group}${removed ? ` ${styles.out}` : ""}`} key={group.id}>
            <div className={styles.head}>
              <div className={styles.headText}>
                {collapsible ? (
                  // A disclosure keeps its heading: the button sits inside it.
                  <Title className={styles.toggleHeading}>
                    <button
                      type="button"
                      className={styles.toggle}
                      aria-expanded={open}
                      aria-controls={bodyId}
                      onClick={() => setToggled({ ...toggled, [group.id]: !open })}
                    >
                      <svg className={styles.chev} viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M6 9l6 6l6 -6" />
                      </svg>
                      <span className={styles.title}>{group.title}</span>
                    </button>
                  </Title>
                ) : (
                  <Title className={styles.title}>{group.title}</Title>
                )}
                {group.optional && (
                  <em className={styles.optional}>{t("ingredientList.optional")}</em>
                )}
                {showCounts && <span className={styles.count}>{countLabel}</span>}
              </div>
              {group.optional && (
                <button
                  type="button"
                  className={styles.opt}
                  aria-label={toggleName}
                  title={toggleName}
                  onClick={() =>
                    update({ ...sel, groupsOff: { ...sel.groupsOff, [group.id]: !removed } })
                  }
                >
                  <OptSign removed={removed} />
                </button>
              )}
            </div>
            <div id={bodyId} hidden={!open}>
              {group.note && <p className={styles.note}>{group.note}</p>}
              <ul className={styles.ing}>
                {group.items.map((ing) => row(ing, group.id, removed))}
              </ul>
            </div>
          </section>
        );
      })}
    </div>
  );
}
