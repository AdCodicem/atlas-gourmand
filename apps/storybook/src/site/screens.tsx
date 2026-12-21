import { useMemo, type ComponentProps } from "react";
import { useTranslation } from "react-i18next";
import {
  Button,
  countryLabel,
  ExplorerBadge,
  Input,
  type Ingredient,
  type IngredientChoice,
} from "@atlas-gourmand/ui";
import { IconSearch } from "@tabler/icons-react";
import { dietsOf } from "@atlas-gourmand/site";
import shared from "@atlas-gourmand/site/page.module.css";
import { Home } from "@atlas-gourmand/site/home";
import { DietNotes, Recipe } from "@atlas-gourmand/site/recipe";
import { CookingMode } from "@atlas-gourmand/site/cook";
import { MapScreen } from "@atlas-gourmand/site/map";
import { Explore, PlacePage } from "@atlas-gourmand/site/explore";
import { currentSeason, Search, type SearchState } from "@atlas-gourmand/site/search";
import { HeaderSearch } from "@atlas-gourmand/site";
import {
  cookData,
  exploreData,
  mapData,
  placeData,
  searchData,
  homeData,
  homeStructuredData,
  openingChoice,
  recipeData,
  recipeStructuredData,
  type CookedStamp,
  type DemoCountry,
  type RecipePage,
  type SiteContent,
} from "@atlas-gourmand/site/content";
import { Icon } from "../icons";
import { useLocale } from "../i18n";
import { useContent } from "./content";
import { useFavoriteProps, useJournal } from "./journalContext";
import { useAllergyWarning, useOvenWords } from "./peeks";
import { useHref, type ScreenId } from "./routes";
import { ADDRESSES, recipeBetween, StructuredData } from "./seo";
import s from "./site.module.css";

/*
 * The home page, a recipe's page and the cooking mode are `@atlas-gourmand/site`'s screens, which
 * the real site draws too: each reads its slice of the content, built here from the content the
 * mockup bundles. What the site doesn't have yet — the search field, the map, the journal, the
 * previews, the favorites, the basket, the notes the reader's profile writes — the mockup hands
 * them through their props and slots, so the pages read as they always did.
 */

/** The recipe a card opens when it has no page of its own — the mockup's example. */
export const EXAMPLE_RECIPE = "pho-bo";

/**
 * The choice a recipe opens with: what the reader left chosen on it, or — when they left nothing —
 * the first alternatives their profile's diets call for. No word: it follows the reader from the
 * page into the cooking mode, in whatever language is read.
 */
function readerChoice(
  page: Pick<RecipePage, "ingredients">,
  stored: IngredientChoice | undefined,
  diets: readonly string[],
  content: SiteContent,
): IngredientChoice {
  return stored ?? openingChoice(page, diets, undefined, content.pantry).choice;
}

export function HomeScreen({
  go,
  isCooked,
}: {
  go: (s: ScreenId) => void;
  isCooked: (id: string) => boolean;
}) {
  const { t } = useTranslation("home");
  const locale = useLocale();
  const { countries } = useContent();
  const href = useHref();
  const data = useMemo(() => homeData(locale), [locale]);
  const favoriteOf = useFavoriteProps();
  /** A country of the passport, by its code — its name and its region in the reader's words. */
  const passport = (cc: string): DemoCountry =>
    countries.find((c) => c.countryCode === cc) ?? {
      countryCode: cc,
      country: countryLabel(cc, locale),
    };
  return (
    <Home
      data={data}
      isCooked={isCooked}
      favoriteOf={favoriteOf}
      structuredData={
        <StructuredData data={homeStructuredData(data, ADDRESSES)} route={{ screen: "home" }} />
      }
      search={
        <>
          <Input
            icon={<Icon icon={IconSearch} />}
            aria-label={t("hero.searchLabel")}
            placeholder={t("hero.searchPlaceholder")}
            style={{ flex: "1 1 200px", minWidth: 0 }}
          />
          <Button onClick={() => go("search")}>{t("hero.explore")}</Button>
        </>
      }
      mapHref={href({ screen: "map" })}
      journal={
        <section className={shared.section}>
          <div className={s.resume}>
            <div className={s.resumeCopy}>
              <h2 className={s.resumeTitle}>{t("resume.title")}</h2>
              <p className={s.resumeLead}>{t("resume.lead")}</p>
              <Button variant="secondary" onClick={() => go("profile")}>
                {t("resume.open")}
              </Button>
            </div>
            <div className={s.badgeRow}>
              {countries.slice(0, 3).map((c) => (
                <ExplorerBadge key={c.countryCode} {...c} seed={c.regionId ?? c.countryCode} />
              ))}
              <ExplorerBadge {...passport("PE")} seed="PE" explored={false} />
            </div>
          </div>
        </section>
      }
    />
  );
}

export interface RecipeScreenProps {
  id: string;
  stamped?: CookedStamp;
  onStamp: () => void;
  /** What the reader left chosen on this recipe — the profile's diets choose when nothing is */
  choice?: IngredientChoice;
  onChoice: (choice: IngredientChoice) => void;
  /** The servings the reader set on this recipe — the profile's, or the recipe's own, when absent */
  servings?: number;
  onServings: (servings: number) => void;
  onAddToBasket: (items: Ingredient[], servings: number, baseServings: number) => void;
}

export function RecipeScreen({
  id,
  stamped,
  onStamp,
  choice: stored,
  onChoice,
  servings,
  onServings,
  onAddToBasket,
}: RecipeScreenProps) {
  const locale = useLocale();
  const content = useContent();
  const href = useHref();
  const peekWarning = useAllergyWarning();
  const ovenWords = useOvenWords();
  const { prefs, isFavorite, toggleFavorite } = useJournal();
  const data = useMemo(() => recipeData(id, locale), [id, locale]);
  const diets = dietsOf(prefs);
  const choice = readerChoice(data.page, stored, diets, content);
  const between = recipeBetween(data);
  return (
    <Recipe
      data={data}
      stamped={stamped}
      onStamp={onStamp}
      choice={choice}
      onChoice={onChoice}
      servings={servings ?? prefs.servings ?? data.page.baseServings}
      onServings={onServings}
      peekWarning={peekWarning}
      ovenWords={ovenWords}
      mapHref={href({ screen: "map" })}
      converterHref={href({ screen: "convert" })}
      favorite={{ pressed: isFavorite(id), onToggle: () => toggleFavorite(id) }}
      onAddToBasket={onAddToBasket}
      dietNotes={
        <DietNotes
          data={data}
          choice={choice}
          onChoice={onChoice}
          diets={diets}
          allergies={prefs.allergies}
        />
      }
      trail={between}
      structuredData={
        <StructuredData
          data={recipeStructuredData(data, ADDRESSES, between)}
          route={{ screen: "recipe", id }}
        />
      }
    />
  );
}

export interface CookScreenProps {
  id: string;
  /** What the reader left chosen on the recipe's page — the profile's diets choose when nothing is */
  choice?: IngredientChoice;
  /** The servings the reader set on the recipe's page */
  servings?: number;
  stamped?: CookedStamp;
  onStamp: () => void;
  /** Every step of an already-stamped recipe done: it counts once more (#107) */
  onCookedAgain: () => void;
}

/** The cooking mode, with what the reader chose on the recipe's page and the servings they set. */
export function CookScreen({
  id,
  choice: stored,
  servings,
  stamped,
  onStamp,
  onCookedAgain,
}: CookScreenProps) {
  const locale = useLocale();
  const content = useContent();
  const { prefs } = useJournal();
  const ovenWords = useOvenWords();
  const data = useMemo(() => cookData(id, locale), [id, locale]);
  return (
    <CookingMode
      data={data}
      choice={readerChoice(data.page, stored, dietsOf(prefs), content)}
      servings={servings ?? prefs.servings ?? data.page.baseServings}
      stamped={stamped}
      onStamp={onStamp}
      onCookedAgain={onCookedAgain}
      ovenWords={ovenWords}
    />
  );
}

/*
 * The map, explore, a place and the search are `@atlas-gourmand/site`'s screens too: each reads
 * its slice, built here from the content the mockup bundles, and the mockup hands what the site
 * doesn't have yet — the journal's history (« Cartographe »), the stamps, the favorites, the season
 * of the reader's hemisphere.
 */

/** The map's page; going down to a region counts once in the journal (« Cartographe »). */
export function MapPage({ onRegion }: { onRegion: () => void }) {
  const locale = useLocale();
  const data = useMemo(() => mapData(locale), [locale]);
  return <MapScreen data={data} onRegion={onRegion} />;
}

/** The explore page: the passport counted from the journal's stamps. */
export function ExplorePage({ isCooked }: { isCooked: (id: string) => boolean }) {
  const locale = useLocale();
  const data = useMemo(() => exploreData(locale), [locale]);
  return <Explore data={data} isCooked={isCooked} />;
}

/** A place's page — a detailed country, one of its regions or departments. */
export function PlaceScreen({ id, isCooked }: { id: string; isCooked: (id: string) => boolean }) {
  const locale = useLocale();
  const data = useMemo(() => placeData(id, locale), [id, locale]);
  return data ? <PlacePage data={data} isCooked={isCooked} /> : null;
}

/** The search's slice in the language being read — every recipe of the mockup. */
export function useSearchData() {
  const locale = useLocale();
  return useMemo(() => searchData(locale), [locale]);
}

/** The search page: its state held by `App`, the season the reader's hemisphere's. */
export function SearchScreen({
  state,
  onState,
  isCooked,
}: {
  state: SearchState;
  onState: (change: (cur: SearchState) => SearchState) => void;
  isCooked: (id: string) => boolean;
}) {
  const data = useSearchData();
  const { hemisphere } = useJournal().prefs;
  const favoriteOf = useFavoriteProps();
  return (
    <Search
      data={data}
      state={state}
      onState={onState}
      isCooked={isCooked}
      season={currentSeason(new Date(), hemisphere)}
      favoriteOf={favoriteOf}
    />
  );
}

/** The header's field, its suggestions read from the search's slice the mockup bundles. */
export function HeaderSearchField(props: Omit<ComponentProps<typeof HeaderSearch>, "data">) {
  const data = useSearchData();
  const { hemisphere } = useJournal().prefs;
  return <HeaderSearch data={data} season={currentSeason(new Date(), hemisphere)} {...props} />;
}
