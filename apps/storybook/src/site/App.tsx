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
import { Carte } from "./Carte";
import { Explore } from "./Explore";
import { Search } from "./Search";
import { Profile } from "./Profile";
import { pantry, stampDate, startingBasket, type CookedStamp } from "./data";
import s from "./site.module.css";

export function App() {
  const [screen, setScreen] = useState<ScreenId>("home");
  // Le carnet du visiteur : les recettes tamponnées, la plus fraîche en tête.
  // C'est la seule donnée que les écrans se partagent — elle nourrit le bloc de
  // fin de recette, les cartes de listing et le profil.
  const [cooked, setCooked] = useState<CookedStamp[]>([]);
  // La liste de courses : elle traverse les écrans comme le carnet, et elle arrive déjà
  // garnie d'une visite précédente — c'est là que l'addition des recettes se voit.
  const [basket, setBasket] = useState<BasketLine[]>(startingBasket);
  // Chaque ajout s'additionne : repasser sur une recette y remet la même dose.
  const fill = (items: Ingredient[], servings: number, baseServings: number) =>
    setBasket((b) => addToBasket(b, items, { pantry, servings, baseServings }));
  const go = (id: ScreenId) => {
    setScreen(id);
    window.scrollTo(0, 0);
  };
  const openRecipe = () => go("recipe");
  // Un carnet ne se dé-tamponne pas : le deuxième clic ne change rien.
  const stamp = (id: string) =>
    setCooked((c) => (c.some((e) => e.id === id) ? c : [{ id, date: stampDate() }, ...c]));
  const isCooked = (id: string) => cooked.some((e) => e.id === id);
  return (
    <div className={s.site}>
      <Header active={screen === "recipe" ? "search" : screen} onNav={go} />
      {screen === "home" && <Home go={go} openRecipe={openRecipe} isCooked={isCooked} />}
      {screen === "recipe" && (
        <Recipe
          go={go}
          stamped={cooked.find((c) => c.id === RECIPE_ID)}
          onStamp={() => stamp(RECIPE_ID)}
          onAddToBasket={fill}
        />
      )}
      {screen === "map" && <Carte openRecipe={openRecipe} />}
      {screen === "explore" && <Explore go={go} />}
      {screen === "search" && <Search openRecipe={openRecipe} isCooked={isCooked} />}
      {screen === "profile" && (
        <Profile
          openRecipe={openRecipe}
          cooked={cooked}
          basket={basket}
          onRemove={(ref) => setBasket((b) => removeFromBasket(b, ref))}
          onClear={() => setBasket([])}
        />
      )}
      <Footer />
    </div>
  );
}
