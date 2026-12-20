import { useEffect, useMemo, useRef, useState } from "react";
import { I18nextProvider, useTranslation } from "react-i18next";
import {
  addToBasket,
  applyDisplayPrefs,
  DEFAULT_DISPLAY,
  langOf,
  measureGroupOf,
  readDisplayPrefs,
  relabelBasket,
  type DisplayPrefs,
  type FacetSelection,
  BasketButton,
  BasketDrawer,
  LinkProvider,
  removeFromBasket,
  useBrowserLayoutEffect,
  type Ingredient,
  type IngredientChoice,
  type Lang,
  type Locale,
  type StoreLayout,
} from "@atlas-gourmand/ui";
import { ShoppingBasket } from "lucide-react";
import { createSiteI18n } from "../i18n";
import { Icon } from "../icons";
import {
  Footer,
  Header,
  SkipLink,
  SlugsProvider,
  focusHeading,
  stampJournal,
} from "@atlas-gourmand/site";
import { CookScreen, EXAMPLE_RECIPE, HomeScreen, RecipeScreen } from "./screens";
import { MapScreen } from "./MapScreen";
import { Explore, PlacePage } from "./Explore";
import { Search } from "./Search";
import { HeaderSearch } from "./HeaderSearch";
import {
  contentOf,
  EMPTY,
  hasPage,
  isoDate,
  recipeStructures,
  searchStructures,
  type SiteContent,
} from "@atlas-gourmand/site/content";
import { useContent } from "./content";
import { Profile } from "./Profile";
import { Preferences } from "./Preferences";
import { AccountPage } from "./AccountPage";
import { SignIn, SignUp, type AuthActions } from "./SignIn";
import { Labels, LabelPage } from "./LabelsPage";
import { AccountBanners, LabelToast, type Notice } from "./AccountBanners";
import { JournalMenu } from "./JournalMenu";
import { Conversions } from "./Conversions";
import { Encyclopedia } from "./Encyclopedia";
import { Shopping } from "./Shopping";
import { usePeeks } from "./peeks";
import {
  NavigateContext,
  SiteLink,
  SLUGS,
  type EncyclopediaView,
  type Route,
  type ScreenId,
} from "./routes";
import {
  ALLERGENS,
  AVOIDS,
  emptyJournal,
  hasContent,
  mergeJournals,
  reviveJournal,
  type History,
  type JournalData,
  type Prefs,
} from "./journal";
import { earnedLabels, labelStates } from "./labels";
import {
  FakeAuth,
  localAuthStore,
  memoryAuthStore,
  type Account,
  type AuthState,
  type Provider,
} from "./auth";
import { DEMO_EMAIL, demoAuthState } from "./demoAccount";
import { JournalContext, type JournalContextValue } from "./journalContext";
import s from "./site.module.css";

/* What older versions kept apart in `localStorage`, read once into the device's journal. */
const LEGACY_DIETS = "atlas-gourmand:diets";
const LEGACY_DISPLAY = "atlas-gourmand:display";
const legacyChoice = (id: string) => `atlas-gourmand:choice:${id}`;

function readJson<T>(key: string): T | undefined {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : undefined;
  } catch {
    return undefined;
  }
}

/**
 * The journal an older version left on the device — its diets, its display, its choices per recipe
 * —, folded into today's shape: the diets become a regime, « sans » and allergies.
 */
function legacyJournal(base: JournalData): JournalData | undefined {
  const diets = readJson<string[]>(LEGACY_DIETS);
  const display = readJson<Partial<DisplayPrefs>>(LEGACY_DISPLAY);
  const choices = Object.fromEntries(
    recipeStructures.flatMap((r) => {
      const c = readJson<IngredientChoice>(legacyChoice(r.id));
      return c ? [[r.id, c]] : [];
    }),
  );
  if (!diets && !display && Object.keys(choices).length === 0) return undefined;
  const prefs: Prefs = { ...base.prefs };
  for (const d of diets ?? []) {
    if (d === "vegan" || (d === "vegetarian" && prefs.regime !== "vegan")) prefs.regime = d;
    else if (d === "no-shellfish") prefs.avoid = [...prefs.avoid, "no-seafood"];
    else if ((AVOIDS as readonly string[]).includes(d))
      prefs.avoid = [...prefs.avoid, d as Prefs["avoid"][number]];
    else if ((ALLERGENS as readonly string[]).includes(d))
      prefs.allergies = [...prefs.allergies, d as Prefs["allergies"][number]];
  }
  return { ...base, prefs, display: { ...base.display, ...display }, choices };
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
const TITLED = [
  "home",
  "map",
  "explore",
  "search",
  "convert",
  "profile",
  "preferences",
  "account",
  "labels",
  "signin",
  "forgot",
  "reset",
  "signup",
  "shopping",
] as const;
const isTitled = (id: ScreenId): id is (typeof TITLED)[number] =>
  (TITLED as readonly string[]).includes(id);

/** The pages of the journal: the header's icon stands filled on them. */
const JOURNAL_SCREENS: ScreenId[] = ["profile", "preferences", "account", "labels"];

/** The id of the basket's drawer, which the basket button controls. */
const BASKET_DRAWER_ID = "ag-basket-drawer";

/**
 * A journal whose display keeps what the page already shows (the Storybook toolbar, a setting the
 * page opened with): the display adds, it never takes away. Read in handlers and effects only.
 */
function withForcedDisplay(j: JournalData): JournalData {
  const forced = Object.fromEntries(
    Object.entries(readDisplayPrefs()).filter(([, on]) => on),
  ) as Partial<DisplayPrefs>;
  return { ...j, display: { ...j.display, ...forced } };
}

/** The allergies the search knows as filters — ticked by default, the reader can untick them. */
const SEARCH_ALLERGIES = new Set<string>([
  ...searchStructures.values.diet,
  ...searchStructures.values.allergy,
]);

export interface AppProps {
  /**
   * The language the site opens in — what the address says (« /fr/… », "/en/…"). The pseudo-locale
   * (French, mirrored) shows what was left out of the catalogs.
   */
  locale?: Locale;
  /**
   * What the browser keeps, when a story hands it in: the device's journal and the fake service's
   * accounts and session, held in memory. Without it, `localStorage` — what a reload finds.
   */
  storage?: AuthState;
  /** The page the site opens on — the home page by default */
  start?: Route;
}

/**
 * The site in a language: one i18next instance per app — never a shared global, a static build
 * renders the languages side by side. A link to the other language changes it, and nothing else
 * does: the address is the truth, nothing is remembered or detected.
 */
export function App({ locale = "fr", storage, start }: AppProps) {
  const [i18n] = useState(() => createSiteI18n(locale));
  // Storybook's toolbar (or a story) asks for another locale: follow it.
  useEffect(() => {
    if (i18n.language !== locale) i18n.changeLanguage(locale);
  }, [i18n, locale]);
  return (
    <I18nextProvider i18n={i18n}>
      <Site storage={storage} start={start} />
    </I18nextProvider>
  );
}

/** A route's screen, and what it opens. */
const screenOf = (route: Route): ScreenId => route.screen;

function Site({ storage, start }: Pick<AppProps, "storage" | "start">) {
  const content = useContent();
  const { peekOf } = usePeeks();
  const { i18n } = useTranslation();
  const startScreen = start ? screenOf(start) : "home";
  const [screen, setScreen] = useState<ScreenId>(startScreen);
  // Every navigation counts one: the focus moves to the new screen's heading, never on the
  // first render, where the page has just opened and the reader starts from its top.
  const [visits, setVisits] = useState(0);
  const root = useRef<HTMLDivElement>(null);

  // ===== The journal: the device's, or the account's once signed in ==========================
  const storesAsArranged = (): Record<string, StoreLayout> =>
    Object.fromEntries(content.stores.map((st) => [st.layout.id, st.layout]));
  const blank = () => emptyJournal(content.startingBasket, storesAsArranged());
  // What each store is — a world grocery's checks count for a label.
  const storeKinds = useMemo(
    () => Object.fromEntries(content.stores.map((st) => [st.layout.id, st.layout.kind])),
    [content.stores],
  );
  // The fake account service, over the browser's storage — or a story's, in memory.
  const [auth] = useState(
    () =>
      new FakeAuth(
        storage
          ? memoryAuthStore(storage)
          : localAuthStore(() => ({
              ...demoAuthState(content.startingBasket, storesAsArranged()),
              device: legacyJournal(blank()),
            })),
      ),
  );
  const [account, setAccount] = useState<Account>();
  const [journal, setJournal] = useState<JournalData>(blank);
  // Nothing is read from storage during a render (a static page has none): the journal arrives
  // before the first paint, and nothing is written back until it has.
  const [loaded, setLoaded] = useState(false);
  const [notice, setNotice] = useState<Notice>();
  const [expired, setExpired] = useState(false);
  // Where a sign-in goes back to — the page the reader was on.
  const [returnTo, setReturnTo] = useState<Route>();
  const [resetToken, setResetToken] = useState<string>();
  useBrowserLayoutEffect(() => {
    const now = auth.current();
    const base = blank();
    // A page that opens with the accessible display already set (the toolbar) keeps it: the
    // display adds, it never takes away.
    // A journal's page shows the labels: opened on one, they are seen.
    const keep = (j: JournalData) => {
      const shown =
        startScreen === "profile" || startScreen === "labels"
          ? { ...j, seenLabels: earnedLabels(labelStates(j, storeKinds)).map((l) => l.id) }
          : j;
      return withForcedDisplay(shown);
    };
    if (now.account) {
      setAccount(now.account);
      setJournal(keep(reviveJournal(now.account.journal, base)));
    } else {
      setJournal(keep(reviveJournal(auth.device(), base)));
      if (now.expired) {
        setExpired(true);
        setReturnTo(start ?? { screen: "home" });
        setScreen("signin");
      }
    }
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- read once, as the page opens
  }, []);
  // Every change is written where the journal lives: on the account, or on the device.
  useEffect(() => {
    if (!loaded) return;
    if (account) auth.save({ ...account, journal });
    else auth.saveDevice(journal);
  }, [auth, account, journal, loaded]);
  const update = (change: (j: JournalData) => JournalData) => setJournal(change);
  const setPrefs = (prefs: Prefs) => update((j) => ({ ...j, prefs }));
  const record = (change: (h: History) => History) =>
    update((j) => ({ ...j, history: change(j.history) }));

  // What is held here in words follows a change of language — the header's switcher, or
  // Storybook's toolbar: the basket is written again from the catalog of the language now read,
  // its buying criteria translated where the content knows them, and each store takes back the
  // name the visitor calls it by in that language, its arrangement kept. Done during the render
  // that sees the new language, so no frame shows the old words.
  const [wordsIn, setWordsIn] = useState(content.locale);
  if (wordsIn !== content.locale) {
    const note = noteTranslator(wordsIn, content.locale);
    setWordsIn(content.locale);
    setJournal((j) => ({
      ...j,
      basket: relabelBasket(j.basket, content.pantry, note),
      layouts: Object.fromEntries(
        Object.entries(j.layouts).map(([id, l]) => {
          const name = content.stores.find((st) => st.layout.id === id)?.layout.name;
          return [id, name ? { ...l, name } : l];
        }),
      ),
    }));
  }

  const { cooked, basket, checked, layouts, display, prefs, choices } = journal;
  const storeId = prefs.store;

  // ===== The labels: computed from the journal, never stored ===================================
  const states = useMemo(
    () => labelStates(journal, storeKinds),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the stamps and the history are all the rules read
    [journal.cooked, journal.history, storeKinds],
  );
  const earned = useMemo(() => earnedLabels(states), [states]);
  const unseen = earned.filter((l) => !journal.seenLabels.includes(l.id)).length;
  // A label earned while the reader is here sticks at the foot of the page; the ones the journal
  // already had when it arrived (a reload, a sign-in) don't.
  const known = useRef<Set<string>>(undefined);
  const [toast, setToast] = useState<string>();
  useEffect(() => {
    if (!loaded) return;
    const ids = earned.map((l) => l.id);
    if (!known.current) {
      known.current = new Set(ids);
      return;
    }
    const fresh = ids.find((id) => !known.current!.has(id));
    ids.forEach((id) => known.current!.add(id));
    if (fresh) setToast(fresh);
  }, [earned, loaded]);

  // ===== Navigation ============================================================================
  // Changing page puts the drawer away: a sheet opened from one of its lines is read
  // without the list over it. A banner said its piece on the page it came with.
  const [basketOpen, setBasketOpen] = useState(false);
  const go = (id: ScreenId) => {
    setBasketOpen(false);
    setNotice(undefined);
    // The journal's pages show the labels: once there, they are seen.
    if ((id === "profile" || id === "labels") && unseen > 0)
      update((j) => ({ ...j, seenLabels: earned.map((l) => l.id) }));
    setScreen(id);
    setVisits((v) => v + 1);
    window.scrollTo(0, 0);
  };
  // The recipe open — a card without a page of its own opens the example.
  const [recipeId, setRecipeId] = useState(
    start && (start.screen === "recipe" || start.screen === "cook") && hasPage(start.id)
      ? start.id
      : EXAMPLE_RECIPE,
  );
  const openRecipe = (id: string = EXAMPLE_RECIPE, screen: "recipe" | "cook" = "recipe") => {
    setRecipeId(hasPage(id) ? id : EXAMPLE_RECIPE);
    go(screen);
  };
  const [labelId, setLabelId] = useState(start?.screen === "label" ? start.id : "first-departure");
  const openLabel = (id: string) => {
    setLabelId(id);
    go("label");
  };
  // A place's explore page: a detailed country, a region, a department (ADR 0016).
  const [placeId, setPlaceId] = useState(start?.screen === "place" ? start.id : "FR");
  const openPlace = (id: string) => {
    setPlaceId(id);
    go("place");
  };
  // The encyclopedia remembers its tab and the sheet open in it, like a book left open.
  const [encyclopedia, setEncyclopedia] = useState<EncyclopediaView>(
    start?.screen === "encyclopedia" && start.view ? start.view : { tab: "ingredients" },
  );
  // A sheet opened counts once, the first time — a preview doesn't (« Rat de bibliothèque »).
  const openEncyclopedia = (v: EncyclopediaView) => {
    setEncyclopedia(v);
    go("encyclopedia");
    const { tab, item } = v;
    if (item)
      record((h) =>
        h.sheets.some((x) => x.tab === tab && x.id === item)
          ? h
          : { ...h, sheets: [...h.sheets, { tab, id: item, date: isoDate() }] },
      );
  };
  // The servings the reader set on each recipe's page, for the visit: the cooking mode opens
  // with them, as it opens with the choice the journal keeps — no word in either, so they follow
  // the reader into the page of whatever language is read.
  const [servingsBy, setServingsBy] = useState<Record<string, number>>({});
  const [query, setQuery] = useState("");
  // What the search keeps ticked: held here so the header's field can tick a filter and open
  // the Search screen on it, and so the filters survive a visit to a recipe. The allergies the
  // search knows are ticked from the start — the reader can untick them.
  const [searchSel, setSearchSel] = useState<FacetSelection>(EMPTY);
  // Done during the render that sees the allergies change, like the words of the basket.
  const allergyFilters = prefs.allergies.filter((a) => SEARCH_ALLERGIES.has(a)).join("|");
  const [filtersFor, setFiltersFor] = useState("");
  if (filtersFor !== allergyFilters) {
    setFiltersFor(allergyFilters);
    if (allergyFilters)
      setSearchSel((sel) => ({
        ...sel,
        diet: [...new Set([...(sel.diet ?? []), ...allergyFilters.split("|")])],
      }));
  }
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
  // Every link of the mockup is a real address (« /fr/recettes/pho-bo »): its click lands here.
  // One in the other language (the switcher's) changes the language, then goes to the page.
  const navigate = (route: Route, lang?: Lang) => {
    if (lang && langOf(i18n.language) !== lang) i18n.changeLanguage(lang);
    if (route.screen === "recipe" || route.screen === "cook") openRecipe(route.id, route.screen);
    else if (route.screen === "encyclopedia" && route.view) openEncyclopedia(route.view);
    else if (route.screen === "label") openLabel(route.id);
    else if (route.screen === "place") openPlace(route.id);
    else {
      // The sign-in pages bring the reader back where they were.
      if ((route.screen === "signin" || route.screen === "signup") && !isAuthScreen(screen))
        setReturnTo(currentRoute);
      nav(route.screen);
    }
  };
  // The page shown, as the router knows it — the language switcher leads to it in the other language.
  const currentRoute: Route =
    screen === "recipe" || screen === "cook"
      ? { screen, id: recipeId }
      : screen === "encyclopedia"
        ? { screen, view: encyclopedia }
        : screen === "label"
          ? { screen, id: labelId }
          : screen === "place"
            ? { screen, id: placeId }
            : { screen };
  const goTo = (route: Route) => navigate(route);

  // ===== The journal's content, and what it records ============================================
  // Every add sums: going back over a recipe puts the same amount in again. A preparation
  // isn't bought: what a batch of it takes goes in instead.
  const fill = (items: Ingredient[], servings: number, baseServings: number, recipe?: string) =>
    update((j) => {
      const today = isoDate();
      const preparation = items.some((it) => content.batches[it.ref]);
      return {
        ...j,
        basket: addToBasket(j.basket, items, {
          pantry: content.pantry,
          servings,
          baseServings,
          preparations: content.batches,
        }),
        history: recipe
          ? {
              ...j.history,
              filled: [...j.history.filled, { recipe, date: today }],
              preparation:
                j.history.preparation ?? (preparation ? { recipe, date: today } : undefined),
            }
          : j.history,
      };
    });
  // A journal can't be un-stamped: the second click changes nothing. The day is kept as an ISO
  // date, written in the reader's language only where it shows.
  const stamp = (id: string) => update((j) => stampJournal(j, id));
  const isCooked = (id: string) => cooked.some((e) => e.id === id);
  const setChecked = (next: string[]) =>
    update((j) => {
      const today = isoDate();
      const all = j.basket.length > 0 && j.basket.every((l) => next.includes(l.ref));
      const wasAll = j.basket.length > 0 && j.basket.every((l) => j.checked.includes(l.ref));
      const more = next.some((r) => !j.checked.includes(r));
      const world = storeKinds[j.prefs.store] === "world";
      return {
        ...j,
        checked: next,
        history: {
          ...j.history,
          listsDone:
            all && !wasAll
              ? [...j.history.listsDone, { store: j.prefs.store, date: today }]
              : j.history.listsDone,
          worldShop:
            j.history.worldShop ??
            (world && more ? { store: j.prefs.store, date: today } : undefined),
        },
      };
    });
  // Both lists check, remove and clear the same basket. From either, a sheet opens
  // where its addresses are.
  const list = {
    items: basket,
    checked,
    onChange: setChecked,
    onRemove: (ref: string) => update((j) => ({ ...j, basket: removeFromBasket(j.basket, ref) })),
    onClear: () => update((j) => ({ ...j, basket: [] })),
    peek: (ref: string) => peekOf(ref, { section: "buy" }),
  };
  const setDisplay = (d: DisplayPrefs) => update((j) => ({ ...j, display: d }));
  // « Affichage accessible »: four settings, kept in the journal and written on <html>, where the
  // tokens and the components read them.
  useEffect(() => {
    if (loaded) applyDisplayPrefs(display);
  }, [display, loaded]);
  const setChoice = (id: string, c: IngredientChoice) =>
    update((j) => ({ ...j, choices: { ...j.choices, [id]: c } }));
  const journalValue: JournalContextValue = {
    prefs,
    isFavorite: (id) => journal.favorites.includes(id),
    toggleFavorite: (id) =>
      update((j) => ({
        ...j,
        favorites: j.favorites.includes(id)
          ? j.favorites.filter((f) => f !== id)
          : [id, ...j.favorites],
      })),
  };

  // ===== Signing in and out ====================================================================
  /**
   * An account opened: the device's journal joins it without a question, the banner says what
   * came, and the reader goes back where they were. A journal the account was just made from
   * isn't merged into itself.
   */
  const opened = (opening: Account, fresh = false) => {
    const accountJournal = reviveJournal(opening.journal, blank());
    let merged = accountJournal;
    let next: Notice = { kind: "welcome", name: opening.name };
    // A device that kept nothing of its own — the demo's starting basket untouched — brings nothing.
    const untouched =
      !hasContent(journal) && JSON.stringify(journal.basket) === JSON.stringify(blank().basket);
    if (!fresh && !untouched) {
      const result = mergeJournals(accountJournal, journal);
      merged = result.journal;
      const before = new Set(
        earnedLabels(labelStates(accountJournal, storeKinds)).map((l) => l.id),
      );
      const labels = earnedLabels(labelStates(merged, storeKinds)).filter(
        (l) => !before.has(l.id),
      ).length;
      const { stamps, lines } = result.report;
      if (stamps || lines || labels)
        next = { kind: "merged", name: opening.name, stamps, lines, labels };
    }
    // What the journal brings is known: no label sticks for it.
    known.current = new Set(earnedLabels(labelStates(merged, storeKinds)).map((l) => l.id));
    merged = withForcedDisplay(merged);
    const withJournal = { ...opening, journal: merged };
    auth.save(withJournal);
    auth.saveDevice(undefined);
    setAccount(withJournal);
    setJournal(merged);
    setExpired(false);
    navigate(returnTo ?? { screen: "profile" });
    setReturnTo(undefined);
    setNotice(next);
  };
  const actions: AuthActions = {
    signIn: (email, password) => {
      const result = auth.signIn(email, password);
      if (result.ok) opened(result.account);
      return result.ok ? undefined : result.error;
    },
    withProvider: (provider: Provider) => {
      // Simulated: Google knows the demo account's address, Apple hides the reader's behind a relay.
      const email = provider === "google" ? DEMO_EMAIL : "explorer@privaterelay.example";
      const name = provider === "google" ? "Lou" : i18n.t("account:providerName");
      const { account: a, created } = auth.withProvider(provider, email, name, journal);
      opened(a, created);
    },
    signUp: (fields) => {
      const result = auth.signUp(fields, journal);
      if (result.ok) opened(result.account, true);
      return result.ok ? undefined : result.error;
    },
    requestReset: (email) => {
      const token = auth.requestReset(email);
      setResetToken(token);
      return token;
    },
    resetValid: () => !!resetToken && auth.resetValid(resetToken),
    resetPassword: (password) => {
      const result = auth.resetPassword(resetToken ?? "", password);
      if (result.ok) opened(result.account);
      return result.ok ? undefined : result.error;
    },
  };
  const signOut = () => {
    auth.signOut();
    setAccount(undefined);
    // The device starts afresh, its display kept: an accessibility setting doesn't leave with the account.
    const next = { ...blank(), display: journal.display };
    known.current = new Set();
    setJournal(next);
    if (screen === "account") nav("home");
    setNotice({ kind: "signedOut" });
  };
  const changeAccount = (next: Account) => setAccount({ ...next, journal });

  // A new screen says its name in the tab and takes the focus on its heading: without it, the
  // focus stays on the menu entry and nothing tells a screen reader the page changed.
  useEffect(() => {
    const h1 = root.current?.querySelector("h1")?.textContent?.trim();
    const own = (isTitled(screen) ? i18n.t(`titles.${screen}`) : "") || h1 || "";
    document.title = own ? `${own} · Atlas Gourmand` : "Atlas Gourmand";
    if (visits > 0) focusHeading(root.current);
  }, [screen, visits, recipeId, encyclopedia, labelId, placeId, i18n, i18n.language]);

  // The cooking mode takes the whole window: no header, no footer, nothing but the recipe.
  if (screen === "cook") {
    return (
      <NavigateContext.Provider value={navigate}>
        <LinkProvider component={SiteLink}>
          <SlugsProvider slugs={SLUGS}>
            <JournalContext.Provider value={journalValue}>
              <div ref={root} className={s.appRoot} lang={i18n.language}>
                <CookScreen
                  key={recipeId}
                  id={recipeId}
                  choice={choices[recipeId]}
                  servings={servingsBy[recipeId]}
                  stamped={cooked.find((c) => c.id === recipeId)}
                  onStamp={() => stamp(recipeId)}
                />
              </div>
            </JournalContext.Provider>
          </SlugsProvider>
        </LinkProvider>
      </NavigateContext.Provider>
    );
  }
  return (
    <NavigateContext.Provider value={navigate}>
      <LinkProvider component={SiteLink}>
        <SlugsProvider slugs={SLUGS}>
          <JournalContext.Provider value={journalValue}>
            <div ref={root} lang={i18n.language}>
              {/* The keyboard's first stop: straight to the screen's heading, past the menu. */}
              <SkipLink main={() => root.current?.querySelector("main")} />
              <Header
                active={screen === "recipe" ? "search" : screen === "place" ? "explore" : screen}
                route={currentRoute}
                // The encyclopedia remembers its tab, like a book left open.
                encyclopediaTab={encyclopedia.tab}
                basket={({ onOpen }) => (
                  <BasketButton
                    count={basket.length}
                    icon={<Icon icon={ShoppingBasket} size={20} />}
                    aria-haspopup="dialog"
                    aria-expanded={basketOpen}
                    aria-controls={BASKET_DRAWER_ID}
                    onClick={() => {
                      onOpen();
                      setBasketOpen((o) => !o);
                    }}
                  />
                )}
                display={display}
                onDisplay={setDisplay}
                journal={({ onOpen }) => (
                  <JournalMenu
                    account={account}
                    unseen={unseen}
                    current={JOURNAL_SCREENS.includes(screen)}
                    onOpen={() => {
                      setBasketOpen(false);
                      onOpen();
                    }}
                    onSignOut={signOut}
                  />
                )}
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
              <AccountBanners
                account={account}
                notice={notice}
                onDismiss={() => setNotice(undefined)}
                onVerify={() => {
                  if (!account) return;
                  auth.verify(account.id);
                  setAccount({ ...account, verified: true, journal });
                }}
              />
              {screen === "home" && <HomeScreen go={go} isCooked={isCooked} />}
              {screen === "recipe" && (
                <RecipeScreen
                  key={recipeId}
                  id={recipeId}
                  stamped={cooked.find((c) => c.id === recipeId)}
                  onStamp={() => stamp(recipeId)}
                  onAddToBasket={(items, servings, base) => fill(items, servings, base, recipeId)}
                  choice={choices[recipeId]}
                  onChoice={(c) => setChoice(recipeId, c)}
                  servings={servingsBy[recipeId]}
                  onServings={(n) => setServingsBy((by) => ({ ...by, [recipeId]: n }))}
                />
              )}
              {screen === "map" && (
                <MapScreen
                  openRecipe={openRecipe}
                  onRegion={() => record((h) => (h.mapRegion ? h : { ...h, mapRegion: isoDate() }))}
                />
              )}
              {screen === "explore" && <Explore go={go} />}
              {screen === "place" && <PlacePage id={placeId} />}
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
              {screen === "convert" && (
                <Conversions
                  fan={prefs.oven === "fan"}
                  measures={prefs.measures}
                  onConvert={(from, to) => {
                    const systems = [measureGroupOf(from), measureGroupOf(to)].filter(
                      (g): g is "us" | "uk" | "au" => g === "us" || g === "uk" || g === "au",
                    );
                    if (systems.length === 0) return;
                    record((h) => {
                      const conversions = { ...h.conversions };
                      let changed = false;
                      for (const sys of systems)
                        if (!conversions[sys]) {
                          conversions[sys] = isoDate();
                          changed = true;
                        }
                      return changed ? { ...h, conversions } : h;
                    });
                  }}
                />
              )}
              {screen === "profile" && (
                <Profile
                  account={account}
                  journal={journal}
                  states={states}
                  storeName={(id) => layouts[id]?.name ?? id}
                />
              )}
              {screen === "labels" && (
                <Labels states={states} storeName={(id) => layouts[id]?.name ?? id} />
              )}
              {screen === "label" && <LabelPage id={labelId} signedIn={!!account} />}
              {screen === "preferences" && (
                <Preferences
                  signedIn={!!account}
                  prefs={prefs}
                  onPrefs={setPrefs}
                  display={display}
                  onDisplay={setDisplay}
                />
              )}
              {screen === "account" && (
                <AccountPage
                  account={account}
                  journal={journal}
                  earned={earned.length}
                  auth={auth}
                  onChange={changeAccount}
                  onDeleted={(keepCopy) => {
                    if (!account) return;
                    auth.remove(account.id);
                    setAccount(undefined);
                    const next = keepCopy ? journal : { ...blank(), display: DEFAULT_DISPLAY };
                    known.current = new Set(
                      earnedLabels(labelStates(next, storeKinds)).map((l) => l.id),
                    );
                    setJournal(next);
                    nav("home");
                    setNotice({ kind: "deleted" });
                  }}
                />
              )}
              {(screen === "signin" || screen === "forgot" || screen === "reset") && (
                <SignIn view={screen} expired={expired} actions={actions} onView={(v) => go(v)} />
              )}
              {screen === "signup" && <SignUp actions={actions} />}
              {screen === "shopping" && (
                <Shopping
                  items={basket}
                  checked={checked}
                  onChecked={setChecked}
                  layouts={layouts}
                  onLayout={(l) =>
                    update((j) => ({
                      ...j,
                      layouts: { ...j.layouts, [l.id]: l },
                      history: j.history.arranged
                        ? j.history
                        : { ...j.history, arranged: isoDate() },
                    }))
                  }
                  storeId={storeId}
                  onStore={(id) => setPrefs({ ...prefs, store: id })}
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
              {toast && (
                <LabelToast
                  id={toast}
                  onSee={() => {
                    setToast(undefined);
                    goTo({ screen: "labels" });
                  }}
                  onClose={() => setToast(undefined)}
                />
              )}
            </div>
          </JournalContext.Provider>
        </SlugsProvider>
      </LinkProvider>
    </NavigateContext.Provider>
  );
}

/** The sign-in pages — going from one to another keeps the page a sign-in returns to. */
const isAuthScreen = (id: ScreenId) =>
  id === "signin" || id === "signup" || id === "forgot" || id === "reset";
