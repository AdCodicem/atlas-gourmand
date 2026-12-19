import {
  declineRecipe,
  pseudoDeep,
  pseudoWords,
  type Declination,
  type GroupChanges,
  type Ingredient,
  type IngredientAlternative,
  type IngredientGroup,
  type ListPatch,
} from "@atlas-gourmand/ui";
import type {
  AlternativeStructure,
  CookCut,
  CookCutStructure,
  CookStep,
  CookStepStructure,
  DeclinationStructure,
  EquipmentStructure,
  GroupChangesStructure,
  GroupStructure,
  IngredientStructure,
  PageEquipment,
  PageStep,
  PageStepStructure,
  RecipePage,
  RecipePageStructure,
  RecipePageStructures,
  RecipePostcard,
} from "./recipePages";
import { withTexts } from "./texts";

/*
 * A recipe page's words in one language. The rest of the page — ids, refs, quantities, timers'
 * seconds, gauges, coordinates — is structure (`recipePageStructures`), the same in every
 * language. The words are keyed as the structure is: a group by its id, a line by its ref, an
 * alternative by its ref, a step by its id, a utensil and a cut by their keys — never by
 * position, but for the hand-written lists (`changes`). A declination's words follow its
 * operations: they are keyed by the id or ref of what it adds, replaces or patches.
 */

/**
 * How a step's mark reads once the alternative has taken the line's place, in one language — a
 * pair rather than a key, so that every language writes the same paths (`textPaths`).
 */
export interface Rewrite {
  /** The words the steps cite the line with, in this language: « au nuoc-mâm », “with the fish sauce” */
  from: string;
  /** What the mark says instead: « à la sauce soja claire », “with the light soy sauce” */
  to: string;
}

/** An alternative's words. */
export interface AlternativeText {
  name?: string;
  prep?: string;
  note?: string;
  label?: string;
  comment?: string;
  /** Read into the alternative's `rewrites`: its keys are this language's marks' words */
  rewrites?: Rewrite[];
}

/** An ingredient line's words. */
export interface LineText {
  name?: string;
  prep?: string;
  note?: string;
  comment?: string;
  /** By the alternative's ref */
  alternatives?: Record<string, AlternativeText>;
}

/** A group's words — its lines by ref. */
export interface GroupText {
  title?: string;
  note?: string;
  items?: Record<string, LineText>;
}

/** A step's words — and those the cooking mode adds to it. */
export interface StepText {
  title?: string;
  /** One action: its sentence; several: one a line, joined by a line break once dressed */
  body?: string | readonly string[];
  cook?: { timer?: { label: string }; tip?: string };
}

/** A utensil's words. */
export interface EquipmentText {
  name: string;
  fallback?: string;
}

/**
 * A page's words. A mother says all of them; a declination only what it rewrites — the rest is
 * its mother's.
 */
export interface RecipePageText {
  short?: string;
  family?: { name: string };
  lead?: string;
  difficulty?: string;
  place?: { label: string; note: string };
  story?: { text: string; place: string };
  sketch?: { caption: string; imageNote: string };
  postcard?: Pick<RecipePostcard, "alt" | "caption" | "printed" | "credit">;
  /** What each cut of the page's `cuts` is done to, by the cut's key */
  cuts?: Record<string, { what: string }>;
  /** By group id */
  ingredients?: Record<string, GroupText>;
  /** By step id */
  steps?: Record<string, StepText>;
  tip?: string;
  /** By the utensil's key */
  equipment?: Record<string, EquipmentText>;
  changes?: string[];
}

/** Every page's words in one language, by recipe id. */
export type RecipePageTexts = Record<string, RecipePageText>;

/* ===== Dressing ============================================================== */

type Words<W> = Record<string, W> | undefined;

function fail(message: string): never {
  throw new Error(`recipe pages: ${message}`);
}

/** An object without some of its keys. */
function omit<T extends object, K extends keyof T>(obj: T, ...keys: K[]): Omit<T, K> {
  const out = { ...obj };
  for (const k of keys) delete out[k];
  return out;
}

/** Words with no place in the structure are an error — a key that moved, a typo. */
function checkKeys(words: object | undefined, keys: readonly string[], path: string) {
  if (!words) return;
  const known = new Set(keys);
  for (const k of Object.keys(words)) if (!known.has(k)) fail(`no item "${k}" at ${path}`);
}

/** A keyed list written whole, each item dressed in the words under its key. */
function dressList<S, D, W>(
  items: readonly S[],
  words: Words<W>,
  keyOf: (item: S) => string,
  dress: (item: S, w: W | undefined, path: string) => D,
  path: string,
): D[] {
  const keys = items.map(keyOf);
  const twice = keys.find((k, i) => keys.indexOf(k) !== i);
  if (twice !== undefined) fail(`two items "${twice}" at ${path}`);
  checkKeys(words, keys, path);
  return items.map((it, i) => dress(it, words?.[keys[i]], `${path}[${keys[i]}]`));
}

/** Whether a list is written as changes (`ListPatch`) rather than whole. */
const isOps = (list: readonly object[]) =>
  list.some((it) => "replace" in it || "remove" in it || "add" in it || "patch" in it);

/**
 * A declination's changes to a keyed list, dressed: the words under the key of what each
 * operation brings — the item it adds or replaces with, the item it patches.
 */
function dressOps<S, SP, D, DP, W>(
  ops: ReadonlyArray<ListPatch<S, SP>>,
  words: Words<W>,
  keyOf: (item: S) => string,
  dress: (item: S, w: W | undefined, path: string) => D,
  dressSet: (set: SP, w: W | undefined, path: string) => DP,
  path: string,
): Array<ListPatch<D, DP>> {
  const target = (op: ListPatch<S, SP>) =>
    "replace" in op
      ? keyOf(op.with)
      : "add" in op
        ? keyOf(op.add)
        : "patch" in op
          ? op.patch
          : undefined;
  checkKeys(
    words,
    ops.flatMap((op) => target(op) ?? []),
    path,
  );
  return ops.map((op): ListPatch<D, DP> => {
    const key = target(op);
    const w = key === undefined ? undefined : words?.[key];
    const at = `${path}[${key}]`;
    if ("replace" in op) return { replace: op.replace, with: dress(op.with, w, at) };
    if ("add" in op) return { ...op, add: dress(op.add, w, at) };
    if ("patch" in op) return { patch: op.patch, set: dressSet(op.set, w, at) };
    return op;
  });
}

function dressAlternative(
  alt: AlternativeStructure,
  words: AlternativeText | undefined,
): IngredientAlternative {
  const { rewrites, ...rest } = words ?? {};
  return {
    ...alt,
    ...rest,
    ...(rewrites && { rewrites: Object.fromEntries(rewrites.map((r) => [r.from, r.to])) }),
  };
}

/** A line, whole or as a patch's changes. */
function dressLineFields(
  line: Partial<IngredientStructure>,
  words: LineText | undefined,
  path: string,
): Partial<Ingredient> {
  const { alternatives: altWords, ...rest } = words ?? {};
  const { alternatives, ...fields } = line;
  if (altWords && !alternatives) fail(`words for alternatives the line hasn't at ${path}`);
  return {
    ...fields,
    ...rest,
    ...(alternatives && {
      alternatives: dressList(
        alternatives,
        altWords,
        (a) => a.ref,
        dressAlternative,
        `${path}.alternatives`,
      ),
    }),
  };
}

const dressLine = (line: IngredientStructure, words: LineText | undefined, path: string) =>
  dressLineFields(line, words, path) as Ingredient;

function dressGroup(
  group: GroupStructure,
  words: GroupText | undefined,
  path: string,
): IngredientGroup {
  const { items: lineWords, ...fields } = words ?? {};
  if (fields.title === undefined) fail(`no title at ${path}`);
  return {
    ...group,
    ...fields,
    title: fields.title,
    items: dressList(group.items, lineWords, (i) => i.ref, dressLine, `${path}.items`),
  };
}

function dressGroupChanges(
  changes: GroupChangesStructure,
  words: GroupText | undefined,
  path: string,
): GroupChanges {
  const { items: lineWords, ...fields } = words ?? {};
  const { lines, ...rest } = changes;
  if (lineWords && !lines) fail(`words for lines the declination doesn't change at ${path}`);
  return {
    ...rest,
    ...fields,
    ...(lines && {
      lines: dressOps(lines, lineWords, (i) => i.ref, dressLine, dressLineFields, `${path}.items`),
    }),
  };
}

function dressCook(
  cook: CookStepStructure,
  words: StepText["cook"],
  cuts: Record<string, CookCut>,
  path: string,
): CookStep {
  const { timer, cuts: cutKeys, ...rest } = cook;
  if (!timer !== !words?.timer) fail(`a timer takes its seconds and its words at ${path}`);
  return {
    ...rest,
    ...(timer && words?.timer && { timer: { seconds: timer.seconds, label: words.timer.label } }),
    ...(words?.tip !== undefined && { tip: words.tip }),
    ...(cutKeys && { cuts: cutKeys.map((k) => cuts[k] ?? fail(`no cut "${k}" at ${path}`)) }),
  };
}

/** A step's text as the page carries it: its lines joined by a line break (`stepLines`). */
const stepBody = (body: string | readonly string[]) =>
  typeof body === "string" ? body : body.join("\n");

function dressStep(
  step: PageStepStructure,
  words: StepText | undefined,
  cuts: Record<string, CookCut>,
  path: string,
): PageStep {
  if (words?.title === undefined || words.body === undefined) fail(`no title or body at ${path}`);
  return {
    ...step,
    title: words.title,
    body: stepBody(words.body),
    cook: dressCook(step.cook, words.cook, cuts, `${path}.cook`),
  };
}

function dressStepChanges(
  changes: Partial<PageStepStructure>,
  words: StepText | undefined,
  cuts: Record<string, CookCut>,
  path: string,
): Partial<PageStep> {
  const { cook, ...rest } = changes;
  // A patch merges shallowly: words for a cook the patch doesn't rewrite would replace the
  // mother's whole cook with them alone.
  if (words?.cook && !cook) fail(`words for a cook the declination doesn't change at ${path}`);
  return {
    ...rest,
    ...(words?.title !== undefined && { title: words.title }),
    ...(words?.body !== undefined && { body: stepBody(words.body) }),
    ...(cook && { cook: dressCook(cook, words?.cook, cuts, `${path}.cook`) }),
  };
}

function dressEquipment(
  item: EquipmentStructure,
  words: EquipmentText | undefined,
  path: string,
): PageEquipment {
  if (words?.name === undefined) fail(`no name at ${path}`);
  return { ...omit(item, "id"), ...words };
}

function dressCuts(
  cuts: Record<string, CookCutStructure>,
  words: Record<string, { what: string }>,
  path: string,
): Record<string, CookCut> {
  checkKeys(words, Object.keys(cuts), path);
  return Object.fromEntries(
    Object.entries(cuts).map(([k, cut]) => {
      const what = words[k]?.what ?? fail(`no words for the cut "${k}" at ${path}`);
      return [k, { ...cut, what }];
    }),
  );
}

function prepCutsOf(
  prepCuts: Record<string, string>,
  cuts: Record<string, CookCut>,
  path: string,
): Record<string, CookCut> {
  return Object.fromEntries(
    Object.entries(prepCuts).map(([ref, k]) => [
      ref,
      cuts[k] ?? fail(`no cut "${k}" at ${path}.prepCuts`),
    ]),
  );
}

/** What a mother's words must say — a declination inherits them. */
const MOTHER_WORDS = ["short", "lead", "difficulty", "story", "sketch", "tip"] as const;

/** The fields dressed apart from the rest — lists by key, and the cuts. */
const LISTS = ["cuts", "ingredients", "steps", "equipment", "prepCuts"] as const;

function dressMother(s: RecipePageStructure, w: RecipePageText, path: string): RecipePage {
  const cuts = dressCuts(s.cuts ?? {}, w.cuts ?? {}, `${path}.cuts`);
  const page = {
    ...withTexts(omit(s, ...LISTS), omit(w, "cuts", "ingredients", "steps", "equipment"), path),
    ingredients: dressList(
      s.ingredients,
      w.ingredients,
      (g) => g.id,
      dressGroup,
      `${path}.ingredients`,
    ),
    steps: dressList(
      s.steps,
      w.steps,
      (st) => st.id,
      (st, sw, at) => dressStep(st, sw, cuts, at),
      `${path}.steps`,
    ),
    equipment: dressList(
      s.equipment,
      w.equipment,
      (e) => e.id,
      dressEquipment,
      `${path}.equipment`,
    ),
    prepCuts: prepCutsOf(s.prepCuts, cuts, path),
  } as RecipePage;
  for (const k of MOTHER_WORDS) if (page[k] === undefined) fail(`no ${k} at ${path}`);
  return page;
}

/**
 * A declination dressed: its fields, its groups and steps (whole or as changes), its utensils.
 * A field it rewrites on one side only — a pin moved without a new note, a note reworded without
 * moving the pin — takes its other side from its mother.
 */
function dressDeclination(
  s: DeclinationStructure,
  w: RecipePageText,
  mother: RecipePageStructure,
  motherWords: RecipePageText,
  path: string,
): Declination<RecipePage> {
  const cuts = dressCuts(
    { ...mother.cuts, ...s.cuts },
    { ...motherWords.cuts, ...w.cuts },
    `${path}.cuts`,
  );
  const fields: Record<string, unknown> = omit(s, "mother", ...LISTS);
  const wordFields: Record<string, unknown> = omit(w, "cuts", "ingredients", "steps", "equipment");
  const motherFields: Record<string, unknown> = { ...mother };
  const motherWordFields: Record<string, unknown> = { ...motherWords };
  const out: Record<string, unknown> = {};
  for (const key of new Set([...Object.keys(fields), ...Object.keys(wordFields)])) {
    const structure = key in fields ? fields[key] : motherFields[key];
    const words = key in wordFields ? wordFields[key] : motherWordFields[key];
    out[key] = structure === null ? null : withTexts(structure, words, `${path}.${key}`);
  }

  const { ingredients, steps, equipment, prepCuts } = s;
  if (ingredients)
    out.ingredients = isOps(ingredients)
      ? dressOps(
          ingredients as Array<ListPatch<GroupStructure, GroupChangesStructure>>,
          w.ingredients,
          (g) => g.id,
          dressGroup,
          dressGroupChanges,
          `${path}.ingredients`,
        )
      : dressList(
          ingredients as GroupStructure[],
          w.ingredients,
          (g) => g.id,
          dressGroup,
          `${path}.ingredients`,
        );
  else if (w.ingredients) fail(`words for groups the declination doesn't change at ${path}`);

  const step = (st: PageStepStructure, sw: StepText | undefined, at: string) =>
    dressStep(st, sw, cuts, at);
  if (steps)
    out.steps = isOps(steps)
      ? dressOps(
          steps as Array<ListPatch<PageStepStructure>>,
          w.steps,
          (st) => st.id,
          step,
          (set, sw, at) => dressStepChanges(set, sw, cuts, at),
          `${path}.steps`,
        )
      : dressList(steps as PageStepStructure[], w.steps, (st) => st.id, step, `${path}.steps`);
  else if (w.steps) fail(`words for steps the declination doesn't change at ${path}`);

  if (equipment)
    out.equipment = dressList(
      equipment,
      w.equipment,
      (e) => e.id,
      dressEquipment,
      `${path}.equipment`,
    );
  else if (w.equipment) fail(`words for utensils the declination doesn't change at ${path}`);

  if (prepCuts) out.prepCuts = prepCutsOf(prepCuts, cuts, path);
  return out as Declination<RecipePage>;
}

/**
 * Every page in one language: each structure dressed in its words, a declination read whole
 * over its dressed mother (`declineRecipe`). Words with no place in the structure, or a page
 * without its words, are an error.
 */
export function dressRecipePages(
  structures: RecipePageStructures,
  texts: RecipePageTexts,
): Record<string, RecipePage> {
  checkKeys(texts, Object.keys(structures), "$");
  const words = (id: string) => texts[id] ?? fail(`no words for the page "${id}"`);
  const pages: Record<string, RecipePage> = {};
  for (const [id, s] of Object.entries(structures)) {
    if (s.id !== id) fail(`the page "${s.id}" is filed under "${id}"`);
    if (!("mother" in s)) pages[id] = dressMother(s, words(id), id);
  }
  for (const [id, s] of Object.entries(structures)) {
    if (!("mother" in s)) continue;
    const mother = structures[s.mother];
    if (!mother || "mother" in mother) fail(`"${id}" declines "${s.mother}", which is no mother`);
    const declination = dressDeclination(s, words(id), mother, words(s.mother), id);
    pages[id] = declineRecipe(pages[s.mother], declination);
  }
  return pages;
}

/**
 * The pseudo-locale's words: every string mirrored (`pseudoDeep`), but a rewrite's two sides —
 * the words of a mark, the words spliced into it — mirrored as a mark's words are
 * (`pseudoWords`): unbracketed, so that a mirrored step's mark still finds its rewrite, and the
 * rewrite still fits inside a mark.
 */
export function pseudoRecipePages(texts: RecipePageTexts): RecipePageTexts {
  const mirror = (value: unknown, key?: string): unknown => {
    if (key === "rewrites" && Array.isArray(value))
      return (value as Rewrite[]).map((r) => ({
        from: pseudoWords(r.from),
        to: pseudoWords(r.to),
      }));
    if (Array.isArray(value)) return value.map((v) => mirror(v));
    if (value && typeof value === "object")
      return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, mirror(v, k)]));
    return pseudoDeep(value);
  };
  return mirror(texts) as RecipePageTexts;
}
