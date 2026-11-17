import { useEffect, useRef, useState } from "react";
import { I18nextProvider, useTranslation } from "react-i18next";
import {
  addToBasket,
  applyDisplayPrefs,
  DEFAULT_DISPLAY,
  langOf,
  readDisplayPrefs,
  relabelBasket,
  type DisplayPrefs,
  type FacetSelection,
  BasketDrawer,
  LinkProvider,
  removeFromBasket,
  type BasketLine,
  type Ingredient,
  type IngredientChoice,
  type Lang,
  type Locale,
  type StoreLayout,
} from "@atlas-gourmand/ui";
import { createSiteI18n } from "../i18n";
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
import { contentOf, useContent, type SiteContent } from "./content";
import { isoDate, recipeStructures, type CookedStamp } from "./data";
import { usePeeks } from "./peeks";
import { NavigateContext, SiteLink, type Route } from "./routes";
import { hasPage, type AdaptedRecipe } from "./recipePages";
import s from "./site.module.css";

/** What the reader keeps from one visit to the next: their diets, and their choices per recipe. */
const DIETS_KEY = "atlas-gourmand:diets";
/** The accessible display's settings, kept from one visit to the next. */
const DISPLAY_KEY = "atlas-gourmand:display";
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

/**
 * Every buying criterion the content writes, by where it writes it — a recipe line or one of its
 * alternatives (page, group, ref), a line of the starting basket: the same places in every language.
 */
function notesByPlace(content: SiteContent): Map<string, string> {
  const notes = new Map<string, string>();
  for (const [id, page] of Object.entries(content.recipePages))
    for (const group of page.ingredients)
      for (const line of group.items) {
        const at = `${id}|${group.id}|${line.ref}`;
        if (line.note) notes.set(at, line.note);
        for (const alt of line.alternatives ?? [])
          if (alt.note) notes.set(`${at}|${alt.ref}`, alt.note);
      }
  for (const line of content.startingBasket)
    line.notes.forEach((note, k) => notes.set(`basket|${line.ref}|${k}`, note));
  return notes;
}

/**
 * A buying criterion written in one locale, as another locale writes it: the note found at the same
 * place of the content. One the content doesn't know stays as it was written.
 */
function noteTranslator(from: Locale, to: Locale): (note: string) => string {
  const there = notesByPlace(contentOf(to));
  const said = new Map<string, string>();
  for (const [place, note] of notesByPlace(contentOf(from))) {
    const other = there.get(place);
    if (other !== undefined && !said.has(note)) said.set(note, other);
  }
  return (note) => said.get(note) ?? note;
}

/** The screens whose document title is their own (`site:titles.*`) — a recipe and a sheet say their h1. */
const TITLED = ["home", "map", "explore", "search", "convert", "profile", "shopping"] as const;
const isTitled = (id: ScreenId): id is (typeof TITLED)[number] =>
  (TITLED as readonly string[]).includes(id);

/** The screen's heading takes the focus, so a keyboard or a screen reader starts from it. */
function focusHeading(root: HTMLElement | null) {
  const h1 = root?.querySelector<HTMLElement>("h1");
  if (!h1) return;
  if (!h1.hasAttribute("tabindex")) h1.tabIndex = -1;
  h1.focus({ preventScroll: true });
}

export interface AppProps {
  /**
   * The language the site opens in — what the address says (« /fr/… », "/en/…"). The pseudo-locale
   * (French, mirrored) shows what was left out of the catalogs.
   */
  locale?: Locale;
}

/**
 * The site in a language: one i18next instance per app — never a shared global, a static build
 * renders the languages side by side. A link to the other language changes it, and nothing else
 * does: the address is the truth, nothing is remembered or detected.
 */
export function App({ locale = "fr" }: AppProps) {
  const [i18n] = useState(() => createSiteI18n(locale));
  // Storybook's toolbar (or a story) asks for another locale: follow it.
  useEffect(() => {
    if (i18n.language !== locale) i18n.changeLanguage(locale);
  }, [i18n, locale]);
  return (
    <I18nextProvider i18n={i18n}>
      <Site />
    </I18nextProvider>
  );
}

function Site() {
  const content = useContent();
  const { peekOf } = usePeeks();
  const [screen, setScreen] = useState<ScreenId>("home");
  // Every navigation counts one: the focus moves to the new screen's heading, never on the
  // first render, where the page has just opened and the reader starts from its top.
  const [visits, setVisits] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  // The visitor's journal: the stamped recipes, most recent first.
  // It is the only piece of data the screens share — it feeds the block at the
  // end of a recipe, the listing cards and the profile.
  const [cooked, setCooked] = useState<CookedStamp[]>([]);
  // The shopping list: it travels across screens like the journal, and it arrives already
  // filled from a previous visit — that is where the recipes adding up shows.
  const [basket, setBasket] = useState<BasketLine[]>(() => content.startingBasket);
  // What's already been checked off, shared by the two places the list shows — the
  // header's drawer and the profile: a line checked in one is checked in the other.
  const [checked, setChecked] = useState<string[]>([]);
  // The list's drawer opens from the header's basket, over whatever page is shown.
  const [basketOpen, setBasketOpen] = useState(false);
  // The visitor's stores as they arranged them, and the one they shop in: they travel with the
  // basket, so the shopping page finds them as it left them. Kept for the visit only.
  const [layouts, setLayouts] = useState<Record<string, StoreLayout>>(() =>
    Object.fromEntries(content.stores.map((st) => [st.layout.id, st.layout])),
  );
  const [storeId, setStoreId] = useState(content.stores[0].layout.id);
  // What is held here in words follows a change of language — the header's switcher, or
  // Storybook's toolbar: the basket is written again from the catalog of the language now read,
  // its buying criteria translated where the content knows them, and each store takes back the
  // name the visitor calls it by in that language, its arrangement kept. Done during the render
  // that sees the new language, so no frame shows the old words.
  const [wordsIn, setWordsIn] = useState(content.locale);
  if (wordsIn !== content.locale) {
    const note = noteTranslator(wordsIn, content.locale);
    setWordsIn(content.locale);
    setBasket((b) => relabelBasket(b, content.pantry, note));
    setLayouts((all) =>
      Object.fromEntries(
        Object.entries(all).map(([id, l]) => {
          const name = content.stores.find((st) => st.layout.id === id)?.layout.name;
          return [id, name ? { ...l, name } : l];
        }),
      ),
    );
  }
  // Every add sums: going back over a recipe puts the same amount in again. A preparation
  // isn't bought: what a batch of it takes goes in instead.
  const fill = (items: Ingredient[], servings: number, baseServings: number) =>
    setBasket((b) =>
      addToBasket(b, items, {
        pantry: content.pantry,
        servings,
        baseServings,
        preparations: content.batches,
      }),
    );
  // Changing page puts the drawer away: a sheet opened from one of its lines is read
  // without the list over it.
  const go = (id: ScreenId) => {
    setBasketOpen(false);
    setScreen(id);
    setVisits((v) => v + 1);
    window.scrollTo(0, 0);
  };
  // The recipe open — a card without a page of its own opens the example.
  const [recipeId, setRecipeId] = useState(EXAMPLE_RECIPE);
  const openRecipe = (id: string = EXAMPLE_RECIPE) => {
    setRecipeId(hasPage(id) ? id : EXAMPLE_RECIPE);
    go("recipe");
  };
  // « Affichage accessible »: four settings, kept from one visit to the next and written on <html>,
  // where the tokens and the components read them. A page that opens with them already set (the
  // Storybook toolbar) keeps them.
  const [display, setDisplay] = useState<DisplayPrefs>(() => ({
    ...DEFAULT_DISPLAY,
    ...readJson<Partial<DisplayPrefs>>(DISPLAY_KEY),
    ...Object.fromEntries(Object.entries(readDisplayPrefs()).filter(([, on]) => on)),
  }));
  useEffect(() => {
    writeJson(DISPLAY_KEY, display);
    applyDisplayPrefs(display);
  }, [display]);
  // The diets of the profile: declared once, every recipe follows them.
  const [diets, setDiets] = useState<string[]>(() => readJson<string[]>(DIETS_KEY) ?? []);
  useEffect(() => writeJson(DIETS_KEY, diets), [diets]);
  // What the reader chose on each recipe — kept per recipe, from one visit to the next.
  const [choices, setChoices] = useState<Record<string, IngredientChoice>>(() =>
    Object.fromEntries(
      recipeStructures.flatMap((r) => {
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
  // What the cooking mode cooks: the reader's choice on the recipe, and the servings — no word,
  // so the cooking mode follows it into the page of whatever language is read.
  const [cook, setCook] = useState<{ choice: IngredientChoice; servings: number }>();
  const openCook = (adapted: AdaptedRecipe, servings: number) => {
    setCook({ choice: adapted.choice, servings });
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
  // A journal can't be un-stamped: the second click changes nothing. The day is kept as an ISO
  // date, written in the reader's language only where it shows.
  const stamp = (id: string) =>
    setCooked((c) => (c.some((e) => e.id === id) ? c : [{ id, date: isoDate() }, ...c]));
  const isCooked = (id: string) => cooked.some((e) => e.id === id);
  // Both lists check, remove and clear the same basket. From either, a sheet opens
  // where its addresses are.
  const list = {
    items: basket,
    checked,
    onChange: setChecked,
    onRemove: (ref: string) => setBasket((b) => removeFromBasket(b, ref)),
    onClear: () => setBasket([]),
    peek: (ref: string) => peekOf(ref, { section: "buy" }),
  };
  // Every link of the mockup is a real address (« /fr/recettes/pho-bo »): its click lands here.
  // One in the other language (the switcher's) changes the language, then goes to the page.
  const { i18n } = useTranslation();
  const navigate = (route: Route, lang?: Lang) => {
    if (lang && langOf(i18n.language) !== lang) i18n.changeLanguage(lang);
    if (route.screen === "recipe" || route.screen === "cook") openRecipe(route.id);
    else if (route.screen === "encyclopedia" && route.view) openEncyclopedia(route.view);
    else nav(route.screen);
  };
  // The page shown, as the router knows it — the language switcher leads to it in the other language.
  const currentRoute: Route =
    screen === "recipe" || screen === "cook"
      ? { screen, id: recipeId }
      : screen === "encyclopedia"
        ? { screen, view: encyclopedia }
        : { screen };
  // A new screen says its name in the tab and takes the focus on its heading: without it, the
  // focus stays on the menu entry and nothing tells a screen reader the page changed.
  useEffect(() => {
    const h1 = root.current?.querySelector("h1")?.textContent?.trim();
    const own = (isTitled(screen) ? i18n.t(`titles.${screen}`) : "") || h1 || "";
    document.title = own ? `${own} · Atlas Gourmand` : "Atlas Gourmand";
    if (visits > 0) focusHeading(root.current);
  }, [screen, visits, recipeId, encyclopedia, i18n, i18n.language]);
  // The cooking mode takes the whole window: no header, no footer, nothing but the recipe.
  if (screen === "cook" && cook) {
    return (
      <NavigateContext.Provider value={navigate}>
        <LinkProvider component={SiteLink}>
          <div ref={root} className={s.appRoot} lang={i18n.language}>
            <CookingMode
              recipeId={recipeId}
              choice={cook.choice}
              servings={cook.servings}
              stamped={cooked.find((c) => c.id === recipeId)}
              onStamp={() => stamp(recipeId)}
              onExit={() => go("recipe")}
            />
          </div>
        </LinkProvider>
      </NavigateContext.Provider>
    );
  }
  return (
    <NavigateContext.Provider value={navigate}>
      <LinkProvider component={SiteLink}>
        <div ref={root} className={s.site} lang={i18n.language}>
          {/* The keyboard's first stop: straight to the screen's heading, past the menu. */}
          <a
            className={s.skipLink}
            href="#contenu"
            onClick={(e) => {
              e.preventDefault();
              focusHeading(root.current?.querySelector("main") ?? null);
            }}
          >
            {i18n.t("skipLink")}
          </a>
          <Header
            active={screen === "recipe" ? "search" : screen}
            route={currentRoute}
            basketCount={basket.length}
            basketOpen={basketOpen}
            onBasket={() => setBasketOpen((o) => !o)}
            display={display}
            onDisplay={setDisplay}
            search={({ onDone, onClose, autoFocus }) => (
              <HeaderSearch
                sel={searchSel}
                isCooked={isCooked}
                onClose={onClose}
                // eslint-disable-next-line jsx-a11y/no-autofocus -- the field opens from a click on the magnifier: the focus goes where the reader asked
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
          {screen === "home" && <Home go={go} isCooked={isCooked} />}
          {screen === "recipe" && (
            <Recipe
              key={recipeId}
              recipeId={recipeId}
              stamped={cooked.find((c) => c.id === recipeId)}
              onStamp={() => stamp(recipeId)}
              onAddToBasket={fill}
              onCook={openCook}
              diets={diets}
              storedChoice={choices[recipeId]}
              onChoice={(c) => setChoice(recipeId, c)}
            />
          )}
          {screen === "map" && <MapScreen openRecipe={openRecipe} />}
          {screen === "explore" && <Explore go={go} />}
          {screen === "encyclopedia" && (
            <Encyclopedia view={encyclopedia} openSearch={openSearch} onAddToBasket={fill} />
          )}
          {screen === "search" && (
            <Search
              query={query}
              onQuery={setQuery}
              sel={searchSel}
              setSel={setSearchSel}
              openRecipe={openRecipe}
              isCooked={isCooked}
              grouped={groupVariants}
              onGrouped={setGroupVariants}
            />
          )}
          {screen === "convert" && <Conversions />}
          {screen === "profile" && (
            <Profile
              cooked={cooked}
              list={list}
              diets={diets}
              onDiets={setDiets}
              display={display}
              onDisplay={setDisplay}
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
      </LinkProvider>
    </NavigateContext.Provider>
  );
}
