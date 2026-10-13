import { useState } from "react";
import {
  addToBasket,
  removeFromBasket,
  type BasketLine,
  type Ingredient,
} from "@atlas-gourmand/ui";
import { Footer, Header, type ScreenId } from "./Header";
import { Home } from "./Home";
import { Recipe, RECIPE_ID } from "./Recipe";
import { MapScreen } from "./MapScreen";
import { Explore } from "./Explore";
import { Search } from "./Search";
import { Profile } from "./Profile";
import { Conversions } from "./Conversions";
import { Cellar, type CellarView } from "./Cellar";
import { batches, pantry, stampDate, startingBasket, type CookedStamp } from "./data";
import { peekOf } from "./peeks";
import s from "./site.module.css";

export function App() {
  const [screen, setScreen] = useState<ScreenId>("home");
  // The visitor's journal: the stamped recipes, most recent first.
  // It is the only piece of data the screens share — it feeds the block at the
  // end of a recipe, the listing cards and the profile.
  const [cooked, setCooked] = useState<CookedStamp[]>([]);
  // The shopping list: it travels across screens like the journal, and it arrives already
  // filled from a previous visit — that is where the recipes adding up shows.
  const [basket, setBasket] = useState<BasketLine[]>(startingBasket);
  // Every add sums: going back over a recipe puts the same amount in again. A preparation
  // isn't bought: what a batch of it takes goes in instead.
  const fill = (items: Ingredient[], servings: number, baseServings: number) =>
    setBasket((b) =>
      addToBasket(b, items, { pantry, servings, baseServings, preparations: batches }),
    );
  const go = (id: ScreenId) => {
    setScreen(id);
    window.scrollTo(0, 0);
  };
  const openRecipe = () => go("recipe");
  // The cellar remembers its tab and the sheet open in it, like a book left open.
  const [cellar, setCellar] = useState<CellarView>({ tab: "ingredients" });
  const openCellar = (v: CellarView) => {
    setCellar(v);
    go("cellar");
  };
  const [query, setQuery] = useState("");
  const openSearch = (q: string) => {
    setQuery(q);
    go("search");
  };
  // The menu entry always lands on the index, on the tab last read.
  const nav = (id: ScreenId) => {
    if (id === "cellar") setCellar((c) => ({ tab: c.tab }));
    go(id);
  };
  // A journal can't be un-stamped: the second click changes nothing.
  const stamp = (id: string) =>
    setCooked((c) => (c.some((e) => e.id === id) ? c : [{ id, date: stampDate() }, ...c]));
  const isCooked = (id: string) => cooked.some((e) => e.id === id);
  return (
    <div className={s.site}>
      <Header active={screen === "recipe" ? "search" : screen} onNav={nav} />
      {screen === "home" && <Home go={go} openRecipe={openRecipe} isCooked={isCooked} />}
      {screen === "recipe" && (
        <Recipe
          go={go}
          stamped={cooked.find((c) => c.id === RECIPE_ID)}
          onStamp={() => stamp(RECIPE_ID)}
          onAddToBasket={fill}
          openCellar={openCellar}
        />
      )}
      {screen === "map" && <MapScreen openRecipe={openRecipe} />}
      {screen === "explore" && <Explore go={go} />}
      {screen === "cellar" && (
        <Cellar
          view={cellar}
          onView={openCellar}
          openRecipe={openRecipe}
          openSearch={openSearch}
          onAddToBasket={fill}
        />
      )}
      {screen === "search" && (
        <Search
          query={query}
          onQuery={setQuery}
          openRecipe={openRecipe}
          openCellar={openCellar}
          isCooked={isCooked}
        />
      )}
      {screen === "convert" && <Conversions />}
      {screen === "profile" && (
        <Profile
          openRecipe={openRecipe}
          cooked={cooked}
          basket={basket}
          onRemove={(ref) => setBasket((b) => removeFromBasket(b, ref))}
          onClear={() => setBasket([])}
          // From the shopping list, a sheet opens where its addresses are.
          peek={(ref) =>
            peekOf(ref, {
              openCellar: (v) => openCellar({ ...v, section: "buy" }),
              openRecipe,
            })
          }
        />
      )}
      <Footer />
    </div>
  );
}
