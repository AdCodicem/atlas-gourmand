/**
 * Faceted filtering, pure logic: what passes a selection, how many items each value would
 * leave, which filter to drop when nothing passes. It knows nothing of recipes — the site
 * says what a facet is (`FacetDef`) and how an item answers one of its values (`match`).
 *
 * The rules:
 * - **OR inside a facet, AND across facets.** Two dishes ticked under « Au menu » widen the
 *   search; a dish and a country narrow it.
 * - **A facet in `all` mode ANDs its own values** — every ticked diet is a constraint, every
 *   ingredient « avec » is required. Use it where a box adds a demand, not an alternative.
 * - **A value's count is what ticking it would show.** In `any` mode it is counted against the
 *   other facets only (its own siblings don't narrow it — they would be ORed with it); in `all`
 *   mode against everything already ticked, the facet's own values included.
 * - A count of 0 means the value leads nowhere with the other choices: the panel hides it
 *   (folded, never greyed), and keeps it ticked if it was.
 */

/** How a facet combines its own ticked values: `any` = OR (the default), `all` = AND. */
export type FacetMode = "any" | "all";

/** A facet, as the engine sees it. */
export interface FacetDef<T> {
  /** The key of its values in the selection */
  id: string;
  /** `any` (default): the item passes if it answers one ticked value. `all`: every one. */
  mode?: FacetMode;
  /** Whether the item answers that value */
  match: (item: T, value: string) => boolean;
}

/** The ticked values, by facet id. A facet absent or empty filters nothing. */
export type FacetSelection = Readonly<Record<string, readonly string[]>>;

/** One more test every item must pass, outside the facets — a typed query, say. */
export type ItemFilter<T> = (item: T) => boolean;

/** Whether the item passes every facet of the selection, `skip` aside. */
export function matchesFacets<T>(
  item: T,
  facets: readonly FacetDef<T>[],
  selection: FacetSelection,
  skip?: string,
): boolean {
  for (const f of facets) {
    if (f.id === skip) continue;
    const values = selection[f.id];
    if (!values?.length) continue;
    const ok =
      f.mode === "all"
        ? values.every((v) => f.match(item, v))
        : values.some((v) => f.match(item, v));
    if (!ok) return false;
  }
  return true;
}

/** The items that pass the selection (and `extra`), in their order. */
export function filterByFacets<T>(
  items: readonly T[],
  facets: readonly FacetDef<T>[],
  selection: FacetSelection,
  extra?: ItemFilter<T>,
): T[] {
  return items.filter((it) => matchesFacets(it, facets, selection) && (!extra || extra(it)));
}

/**
 * How many items each value of a facet would show if it were ticked (or stays ticked), with
 * the rest of the selection as it is. Values of an unknown facet count 0.
 */
export function countValues<T>(
  items: readonly T[],
  facets: readonly FacetDef<T>[],
  selection: FacetSelection,
  facetId: string,
  values: readonly string[],
  extra?: ItemFilter<T>,
): Record<string, number> {
  const out: Record<string, number> = {};
  const f = facets.find((x) => x.id === facetId);
  for (const v of values) out[v] = 0;
  if (!f) return out;
  // in `any` mode the facet's own ticks don't narrow its counts; in `all` mode they do
  const skip = f.mode === "all" ? undefined : facetId;
  const pool = items.filter(
    (it) => matchesFacets(it, facets, selection, skip) && (!extra || extra(it)),
  );
  for (const v of values) out[v] = pool.reduce((n, it) => (f.match(it, v) ? n + 1 : n), 0);
  return out;
}

/** The selection with one value ticked or unticked. `single` keeps it the facet's only value. */
export function toggleValue(
  selection: FacetSelection,
  facetId: string,
  value: string,
  opts: { single?: boolean } = {},
): FacetSelection {
  const cur = selection[facetId] ?? [];
  const next = cur.includes(value)
    ? cur.filter((v) => v !== value)
    : opts.single
      ? [value]
      : [...cur, value];
  return { ...selection, [facetId]: next };
}

/** The selection without one value. */
export function removeValue(
  selection: FacetSelection,
  facetId: string,
  value: string,
): FacetSelection {
  return { ...selection, [facetId]: (selection[facetId] ?? []).filter((v) => v !== value) };
}

/** The selection with these facets emptied — all of them when no id is given. */
export function clearFacets(selection: FacetSelection, ...ids: string[]): FacetSelection {
  const out: Record<string, readonly string[]> = { ...selection };
  for (const id of ids.length ? ids : Object.keys(selection)) out[id] = [];
  return out;
}

/** How many values are ticked, across these facets or all of them. */
export function selectionSize(selection: FacetSelection, ids?: readonly string[]): number {
  return (ids ?? Object.keys(selection)).reduce((n, id) => n + (selection[id]?.length ?? 0), 0);
}

/** A ticked value, with what the search would show without it. */
export interface Relaxation {
  facet: string;
  value: string;
  /** Items once that value is unticked */
  count: number;
}

/**
 * What to untick when nothing passes: every ticked value, with the count it would give back,
 * the most generous first — only those that give back something. Ties keep the selection's
 * order.
 */
export function relaxations<T>(
  items: readonly T[],
  facets: readonly FacetDef<T>[],
  selection: FacetSelection,
  extra?: ItemFilter<T>,
): Relaxation[] {
  const out: Relaxation[] = [];
  for (const f of facets) {
    for (const value of selection[f.id] ?? []) {
      const count = filterByFacets(
        items,
        facets,
        removeValue(selection, f.id, value),
        extra,
      ).length;
      if (count > 0) out.push({ facet: f.id, value, count });
    }
  }
  return out
    .map((r, i) => ({ r, i }))
    .sort((a, b) => b.r.count - a.r.count || a.i - b.i)
    .map((x) => x.r);
}

/**
 * How often each value turns up among the items — the ingredients of the current results, say
 * — most frequent first, ties in alphabetical order, collated in the reading language (`lang`, a
 * BCP 47 tag — French by default).
 */
export function tally<T>(
  items: readonly T[],
  valuesOf: (item: T) => readonly string[],
  lang = "fr",
): { value: string; count: number }[] {
  const n = new Map<string, number>();
  for (const it of items) for (const v of new Set(valuesOf(it))) n.set(v, (n.get(v) ?? 0) + 1);
  return [...n]
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value, lang));
}

/**
 * Text folded for searching: lower case, diacritics dropped, « œ » read « oe » and « đ » « d »
 * — « pho » finds « Phở », « boeuf » finds « bœuf ».
 */
export function foldText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .replace(/œ/gi, "oe")
    .replace(/æ/gi, "ae")
    .toLowerCase();
}

// ===== Trees: a facet whose values nest (continent › country › region) =====

/** A value of a nested facet and the values under it. */
export interface TreeNode {
  value: string;
  children?: readonly TreeNode[];
}

/** Parent and children of every value of a tree, for the functions below. */
export interface TreeIndex {
  parent: ReadonlyMap<string, string>;
  children: ReadonlyMap<string, readonly string[]>;
}

/** Indexes a tree's values. */
export function indexTree(nodes: readonly TreeNode[]): TreeIndex {
  const parent = new Map<string, string>();
  const children = new Map<string, string[]>();
  const walk = (list: readonly TreeNode[], up?: string) => {
    for (const n of list) {
      if (up !== undefined) parent.set(n.value, up);
      children.set(
        n.value,
        (n.children ?? []).map((c) => c.value),
      );
      walk(n.children ?? [], n.value);
    }
  };
  walk(nodes);
  return { parent, children };
}

/** A value's ancestors, the nearest first. */
export function ancestorsOf(tree: TreeIndex, value: string): string[] {
  const out: string[] = [];
  for (let p = tree.parent.get(value); p !== undefined; p = tree.parent.get(p)) out.push(p);
  return out;
}

/** How a value's box reads: ticked (itself or through an ancestor), partly (a descendant), or not. */
export function treeState(
  tree: TreeIndex,
  selected: readonly string[],
  value: string,
): "on" | "some" | "off" {
  if (selected.includes(value) || ancestorsOf(tree, value).some((a) => selected.includes(a)))
    return "on";
  if (selected.some((s) => ancestorsOf(tree, s).includes(value))) return "some";
  return "off";
}

/**
 * Ticks or unticks a value of a tree, keeping the selection as short as the boxes allow:
 * - ticking a value drops its ticked descendants (it covers them), then, while every child of
 *   its parent is ticked, replaces them by the parent;
 * - unticking a value ticked through an ancestor unticks that ancestor and ticks the rest of
 *   the branch instead — the siblings along the way down;
 * - unticking a value ticked itself just drops it.
 * A tree whose leaves don't cover their parent — a country with recipes in no region —
 * gives that rest its own node, or ticking every region would tick the country.
 */
export function toggleTreeValue(
  tree: TreeIndex,
  selected: readonly string[],
  value: string,
): string[] {
  if (selected.includes(value)) return selected.filter((v) => v !== value);
  const anc = ancestorsOf(tree, value);
  const hit = anc.find((a) => selected.includes(a));
  if (hit !== undefined) {
    const out = selected.filter((v) => v !== hit);
    const path = [...anc.slice(0, anc.indexOf(hit)).reverse(), value];
    let cur = hit;
    for (const next of path) {
      for (const c of tree.children.get(cur) ?? []) if (c !== next) out.push(c);
      cur = next;
    }
    return out;
  }
  let out = selected.filter((v) => !ancestorsOf(tree, v).includes(value));
  out.push(value);
  for (let p = tree.parent.get(value); p !== undefined; p = tree.parent.get(p)) {
    const kids = tree.children.get(p) ?? [];
    if (kids.length < 2 || !kids.every((k) => out.includes(k))) break;
    out = out.filter((v) => !kids.includes(v));
    out.push(p);
  }
  return out;
}
