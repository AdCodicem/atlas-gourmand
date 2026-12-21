import { createContext, useContext } from "react";
import { DEFAULT_PREFS, type Prefs } from "@atlas-gourmand/site";

/*
 * What the screens read of the reader's journal without having it handed down: their preferences
 * (the hemisphere the season follows, the servings a recipe opens with…) and their favorites, whose
 * bookmark every recipe card carries. `App` provides it; without it, a screen reads the defaults —
 * a visitor who has declared nothing.
 */

export interface JournalContextValue {
  prefs: Prefs;
  isFavorite: (id: string) => boolean;
  toggleFavorite: (id: string) => void;
}

export const JournalContext = createContext<JournalContextValue>({
  prefs: DEFAULT_PREFS,
  isFavorite: () => false,
  toggleFavorite: () => {},
});

export const useJournal = () => useContext(JournalContext);

/** What gives a recipe card its ribbon bookmark: `{...favoriteOf(r.id)}` on a `RecipeCard`. */
export function useFavoriteProps(): (id: string) => { favorite: boolean; onFavorite: () => void } {
  const { isFavorite, toggleFavorite } = useJournal();
  return (id) => ({ favorite: isFavorite(id), onFavorite: () => toggleFavorite(id) });
}
