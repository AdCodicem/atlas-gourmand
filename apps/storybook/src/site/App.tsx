import { useState } from "react";
import { Footer, Header, type ScreenId } from "./Header";
import { Home } from "./Home";
import { Recipe } from "./Recipe";
import { Carte } from "./Carte";
import { Explore } from "./Explore";
import { Search } from "./Search";
import { Profile } from "./Profile";
import s from "./site.module.css";

export function App() {
  const [screen, setScreen] = useState<ScreenId>("home");
  const go = (id: ScreenId) => {
    setScreen(id);
    window.scrollTo(0, 0);
  };
  const openRecipe = () => go("recipe");
  return (
    <div className={s.site}>
      <Header active={screen === "recipe" ? "search" : screen} onNav={go} />
      {screen === "home" && <Home go={go} openRecipe={openRecipe} />}
      {screen === "recipe" && <Recipe go={go} />}
      {screen === "map" && <Carte openRecipe={openRecipe} />}
      {screen === "explore" && <Explore go={go} />}
      {screen === "search" && <Search openRecipe={openRecipe} />}
      {screen === "profile" && <Profile openRecipe={openRecipe} />}
      <Footer />
    </div>
  );
}
