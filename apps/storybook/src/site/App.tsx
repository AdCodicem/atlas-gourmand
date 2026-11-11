import { useEffect, useState } from "react";
import {
  addToBasket,
  type FacetSelection,
  BasketDrawer,
  removeFromBasket,
  type BasketLine,
  type Ingredient,
  type IngredientChoice,
  type StoreLayout,
} from "@atlas-gourmand/ui";
import { BASKET_DRAWER_ID, Footer, Header, type ScreenId } from "./Header";
import { Home } from "./Home";
import { EXAMPLE_RECIPE, Recipe } from "./Recipe";
import { MapScreen } from "./MapScreen";
import { Explore } from "./Explore";
import { Search } from "./Search";
import { HeaderSearch } from "./HeaderSearch";
import { EMPTY } from "./searchModel";
import { Profile } from "./Profile";
import { Conversions } from "./Conversions";
import { Encyclopedia, type EncyclopediaView } from "./Encyclopedia";
import { Shopping } from "./Shopping";
import { CookingMode } from "./CookingMode";
import {
  batches,
  pantry,
  recipes,
  stampDate,
  startingBasket,
  stores,
  type CookedStamp,
} from "./data";
import { peekOf } from "./peeks";
import { hasPage, recipePage, type AdaptedRecipe } from "./recipePages";
import s from "./site.module.css";

/** What the reader keeps from one visit to the next: their diets, and their choices per recipe. */
const DIETS_KEY = "atlas-gourmand:diets";
const choiceKey = (id: string) => `atlas-gourmand:choice:${id}`;

function readJson<T>(key: string): T | undefined {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : undefined;
  } catch {
    return undefined;
  }
}
function writeJson(key: string, value: unknown) {
  try {
    if (value === undefined) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private browsing, storage full: it lives as long as the page.
  }
}

export function App() {
  const [screen, setScreen] = useState<ScreenId>("home");
  // The visitor's journal: the stamped recipes, most recent first.
  // It is the only piece of data the screens share — it feeds the block at the
  // end of a recipe, the listing cards and the profile.
  const [cooked, setCooked] = useState<CookedStamp[]>([]);
  // The shopping list: it travels across screens like the journal, and it arrives already
  // filled from a previous visit — that is where the recipes adding up shows.
  const [basket, setBasket] = useState<BasketLine[]>(startingBasket);
  // What's already been checked off, shared by the two places the list shows — the
  // header's drawer and the profile: a line checked in one is checked in the other.
  const [checked, setChecked] = useState<string[]>([]);
  // The list's drawer opens from the header's basket, over whatever page is shown.
  const [basketOpen, setBasketOpen] = useState(false);
  // The visitor's stores as they arranged them, and the one they shop in: they travel with the
  // basket, so the shopping page finds them as it left them. Kept for the visit only.
  const [layouts, setLayouts] = useState<Record<string, StoreLayout>>(() =>
    Object.fromEntries(stores.map((st) => [st.layout.id, st.layout])),
  );
  const [storeId, setStoreId] = useState(stores[0].layout.id);
  // Every add sums: going back over a recipe puts the same amount in again. A preparation
  // isn't bought: what a batch of it takes goes in instead.
  const fill = (items: Ingredient[], servings: number, baseServings: number) =>
    setBasket((b) =>
      addToBasket(b, items, { pantry, servings, baseServings, preparations: batches }),
    );
  // Changing page puts the drawer away: a sheet opened from one of its lines is read
  // without the list over it.
  const go = (id: ScreenId) => {
    setBasketOpen(false);
    setScreen(id);
    window.scrollTo(0, 0);
  };
  // The recipe open — a card without a page of its own opens the example.
  const [recipeId, setRecipeId] = useState(EXAMPLE_RECIPE);
  const openRecipe = (id: string = EXAMPLE_RECIPE) => {
    setRecipeId(hasPage(id) ? id : EXAMPLE_RECIPE);
    go("recipe");
  };
  // The diets of the profile: declared once, every recipe follows them.
  const [diets, setDiets] = useState<string[]>(() => readJson<string[]>(DIETS_KEY) ?? []);
  useEffect(() => writeJson(DIETS_KEY, diets), [diets]);
  // What the reader chose on each recipe — kept per recipe, from one visit to the next.
  const [choices, setChoices] = useState<Record<string, IngredientChoice>>(() =>
    Object.fromEntries(
      recipes.flatMap((r) => {
        const c = readJson<IngredientChoice>(choiceKey(r.id));
        return c ? [[r.id, c]] : [];
      }),
    ),
  );
  const setChoice = (id: string, c: IngredientChoice) => {
    setChoices((all) => ({ ...all, [id]: c }));
    writeJson(choiceKey(id), c);
  };
  // The encyclopedia remembers its tab and the sheet open in it, like a book left open.
  const [encyclopedia, setEncyclopedia] = useState<EncyclopediaView>({ tab: "ingredients" });
  const openEncyclopedia = (v: EncyclopediaView) => {
    setEncyclopedia(v);
    go("encyclopedia");
  };
  // What the cooking mode cooks: the recipe as the reader chose it, and the servings.
  const [cook, setCook] = useState<{ adapted: AdaptedRecipe; servings: number }>();
  const openCook = (adapted: AdaptedRecipe, servings: number) => {
    setCook({ adapted, servings });
    go("cook");
  };
  const [query, setQuery] = useState("");
  // What the search keeps ticked: held here so the header's field can tick a filter and open
  // the Search screen on it, and so the filters survive a visit to a recipe.
  const [searchSel, setSearchSel] = useState<FacetSelection>(EMPTY);
  // Whether the search folds a family's declinations under one card — a reading preference.
  const [groupVariants, setGroupVariants] = useState(true);
  const openSearch = (q: string) => {
    setQuery(q);
    go("search");
  };
  // The menu entry always lands on the index, on the tab last read.
  const nav = (id: ScreenId) => {
    if (id === "encyclopedia") setEncyclopedia((c) => ({ tab: c.tab }));
    go(id);
  };
  // A journal can't be un-stamped: the second click changes nothing.
  const stamp = (id: string) =>
    setCooked((c) => (c.some((e) => e.id === id) ? c : [{ id, date: stampDate() }, ...c]));
  const isCooked = (id: string) => cooked.some((e) => e.id === id);
  // Both lists check, remove and clear the same basket. From either, a sheet opens
  // where its addresses are.
  const list = {
    items: basket,
    checked,
    onChange: setChecked,
    onRemove: (ref: string) => setBasket((b) => removeFromBasket(b, ref)),
    onClear: () => setBasket([]),
    peek: (ref: string) =>
      peekOf(ref, {
        openEncyclopedia: (v) => openEncyclopedia({ ...v, section: "buy" }),
        openRecipe,
      }),
  };
  // The cooking mode takes the whole window: no header, no footer, nothing but the recipe.
  if (screen === "cook" && cook) {
    const page = recipePage(recipeId);
    return (
      <CookingMode
        recipeId={recipeId}
        title={recipes.find((r) => r.id === recipeId)?.title ?? ""}
        page={page}
        adapted={cook.adapted}
        servings={cook.servings}
        baseServings={page.baseServings}
        stamped={cooked.find((c) => c.id === recipeId)}
        onStamp={() => stamp(recipeId)}
        onExit={() => go("recipe")}
      />
    );
  }
  return (
    <div className={s.site}>
      <Header
        active={screen === "recipe" ? "search" : screen}
        onNav={nav}
        basketCount={basket.length}
        basketOpen={basketOpen}
        onBasket={() => setBasketOpen((o) => !o)}
        search={({ onDone, onClose, autoFocus }) => (
          <HeaderSearch
            sel={searchSel}
            isCooked={isCooked}
            onClose={onClose}
            autoFocus={autoFocus}
            onPick={(change) => {
              onDone();
              setSearchSel(change);
              setQuery("");
              go("search");
            }}
            onSubmit={(text) => {
              onDone();
              openSearch(text);
            }}
            onFilters={() => {
              onDone();
              go("search");
            }}
            openRecipe={(id) => {
              onDone();
              openRecipe(id);
            }}
          />
        )}
      />
      {screen === "home" && <Home go={go} openRecipe={openRecipe} isCooked={isCooked} />}
      {screen === "recipe" && (
        <Recipe
          key={recipeId}
          recipeId={recipeId}
          go={go}
          openRecipe={openRecipe}
          stamped={cooked.find((c) => c.id === recipeId)}
          onStamp={() => stamp(recipeId)}
          onAddToBasket={fill}
          openEncyclopedia={openEncyclopedia}
          onCook={openCook}
          diets={diets}
          storedChoice={choices[recipeId]}
          onChoice={(c) => setChoice(recipeId, c)}
        />
      )}
      {screen === "map" && <MapScreen openRecipe={openRecipe} />}
      {screen === "explore" && <Explore go={go} />}
      {screen === "encyclopedia" && (
        <Encyclopedia
          view={encyclopedia}
          onView={openEncyclopedia}
          openRecipe={openRecipe}
          openSearch={openSearch}
          onAddToBasket={fill}
        />
      )}
      {screen === "search" && (
        <Search
          query={query}
          onQuery={setQuery}
          sel={searchSel}
          setSel={setSearchSel}
          openRecipe={openRecipe}
          openEncyclopedia={openEncyclopedia}
          isCooked={isCooked}
          grouped={groupVariants}
          onGrouped={setGroupVariants}
        />
      )}
      {screen === "convert" && <Conversions />}
      {screen === "profile" && (
        <Profile
          openRecipe={openRecipe}
          cooked={cooked}
          list={list}
          diets={diets}
          onDiets={setDiets}
        />
      )}
      {screen === "shopping" && (
        <Shopping
          items={basket}
          checked={checked}
          onChecked={setChecked}
          layouts={layouts}
          onLayout={(l) => setLayouts((all) => ({ ...all, [l.id]: l }))}
          storeId={storeId}
          onStore={setStoreId}
          peek={list.peek}
        />
      )}
      <Footer />
      <BasketDrawer
        id={BASKET_DRAWER_ID}
        open={basketOpen}
        onClose={() => setBasketOpen(false)}
        onShop={() => go("shopping")}
        {...list}
      />
    </div>
  );
}
