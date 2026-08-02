import { useState } from "react";
import { Footer, Header, type ScreenId } from "./Header";
import { Home } from "./Home";
import { Recipe } from "./Recipe";
import { Explore } from "./Explore";
import { Search } from "./Search";
import { Profile } from "./Profile";

export function App() {
  const [screen, setScreen] = useState<ScreenId>("home");
  const go = (s: ScreenId) => {
    setScreen(s);
    window.scrollTo(0, 0);
  };
  const openRecipe = () => go("recipe");
  return (
    <div>
      <Header active={screen === "recipe" ? "search" : screen} onNav={go} />
      {screen === "home" && <Home go={go} openRecipe={openRecipe} />}
      {screen === "recipe" && <Recipe go={go} />}
      {screen === "explore" && <Explore go={go} />}
      {screen === "search" && <Search openRecipe={openRecipe} />}
      {screen === "profile" && <Profile openRecipe={openRecipe} />}
      <Footer />
    </div>
  );
}
