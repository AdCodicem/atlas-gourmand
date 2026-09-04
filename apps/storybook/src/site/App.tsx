import { useState } from "react";
import { Footer, Header, type ScreenId } from "./Header";
import { Home } from "./Home";
import { Recipe, RECIPE_ID } from "./Recipe";
import { Carte } from "./Carte";
import { Explore } from "./Explore";
import { Search } from "./Search";
import { Profile } from "./Profile";
import { stampDate, type CookedStamp } from "./data";
import s from "./site.module.css";

export function App() {
  const [screen, setScreen] = useState<ScreenId>("home");
  // Le carnet du visiteur : les recettes tamponnées, la plus fraîche en tête.
  // C'est la seule donnée que les écrans se partagent — elle nourrit le bloc de
  // fin de recette, les cartes de listing et le profil.
  const [cooked, setCooked] = useState<CookedStamp[]>([]);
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
        />
      )}
      {screen === "map" && <Carte openRecipe={openRecipe} />}
      {screen === "explore" && <Explore go={go} />}
      {screen === "search" && <Search openRecipe={openRecipe} isCooked={isCooked} />}
      {screen === "profile" && <Profile openRecipe={openRecipe} cooked={cooked} />}
      <Footer />
    </div>
  );
}
