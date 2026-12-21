import type { KitchenTimer } from "@atlas-gourmand/ui";

/*
 * Where the cook stands in a recipe, as the device keeps it per recipe
 * (`atlas-gourmand:cook:<id>`): the servings, the lines ready, the steps done, the timers, the
 * text size, the screen kept awake. The cooking mode reads it before its first paint and writes it
 * back as it changes, so a reload or a phone gone to sleep finds it as it was; the recipe page
 * reads and writes its servings, so the cooking mode cooks the count set there — from a bookmark or
 * after a reload too. The servings stay here rather than in the reader's journal: where the cook
 * stands in one recipe on one device is no part of what an account keeps.
 *
 * No word — refs, indexes, numbers —, so it reads the same in every language. No React and no
 * component: the site's recipe page reads it without loading the cooking mode. Every access is
 * wrapped in try/catch: private browsing, or storage full, just loses it.
 */

/** What survives a reload, per recipe. */
export interface CookSession {
  /** The servings cooked — set here or on the recipe's page, whichever came last */
  servings: number;
  /** Refs ticked « prêt » */
  ready: string[];
  /** Indexes of the steps done — of the steps as the cook's choice keeps them */
  done: number[];
  /** By step index */
  timers: Record<string, KitchenTimer>;
  started: boolean;
  /** The text size, an index into the cooking mode's scales */
  scale: number;
  /** The screen kept awake */
  wake: boolean;
  /**
   * This completion has counted in the journal — stamped, or cooked again: a step undone and done
   * again doesn't count it twice; « Recommencer la recette » clears it
   */
  counted?: boolean;
}

/** Where the device keeps a recipe's session. */
export const cookSessionKey = (id: string) => `atlas-gourmand:cook:${id}`;

/**
 * The session the device keeps for a recipe, as it was written — none when it keeps none, or
 * when storage can't be read or holds no object.
 */
export function readCookSession(id: string): Partial<CookSession> | undefined {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(cookSessionKey(id)) ?? "null");
    return typeof value === "object" && value !== null && !Array.isArray(value)
      ? (value as Partial<CookSession>)
      : undefined;
  } catch {
    return undefined;
  }
}

/** Keeps a recipe's session on the device, whole; `false` when the device refused it. */
export function writeCookSession(id: string, session: Partial<CookSession>): boolean {
  try {
    localStorage.setItem(cookSessionKey(id), JSON.stringify(session));
    return true;
  } catch {
    return false;
  }
}

/** The servings a session holds — a whole count of one at least —, none otherwise. */
export function sessionServings(session: Partial<CookSession> | undefined): number | undefined {
  const servings = session?.servings;
  return typeof servings === "number" && Number.isInteger(servings) && servings >= 1
    ? servings
    : undefined;
}

/**
 * Sets a recipe's servings from outside the cooking mode — its page —, the rest of its session
 * kept as it is: the cooking mode then opens on them. `false` when the device refused it.
 */
export function keepCookServings(id: string, servings: number): boolean {
  return writeCookSession(id, { ...readCookSession(id), servings });
}
