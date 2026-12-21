import { useMemo, type ComponentProps } from "react";
import { useTranslation } from "react-i18next";
import {
  Button,
  countryLabel,
  defaultChoice,
  dietChoice,
  ExplorerBadge,
  Input,
  RecipeMention,
  type Ingredient,
  type IngredientChoice,
} from "@atlas-gourmand/ui";
import { IconAlertTriangle, IconSearch } from "@tabler/icons-react";
import { ALLERGENS, AVOIDS, dietsOf, REGIMES, tagSign } from "@atlas-gourmand/site";
import shared from "@atlas-gourmand/site/page.module.css";
import { Home } from "@atlas-gourmand/site/home";
import { Recipe } from "@atlas-gourmand/site/recipe";
import { CookingMode } from "@atlas-gourmand/site/cook";
import { MapScreen } from "@atlas-gourmand/site/map";
import { Explore, PlacePage } from "@atlas-gourmand/site/explore";
import { currentSeason, Search, type SearchState } from "@atlas-gourmand/site/search";
import { HeaderSearch } from "@atlas-gourmand/site";
import {
  adaptRecipe,
  cookData,
  dietLabel,
  exploreData,
  mapData,
  placeData,
  searchData,
  familyOf,
  hasPage,
  homeData,
  homeStructuredData,
  openingChoice,
  recipeData,
  recipePage,
  recipeStructuredData,
  type CookedStamp,
  type DemoCountry,
  type RecipeData,
  type RecipePage,
  type SiteContent,
} from "@atlas-gourmand/site/content";
import { Icon } from "../icons";
import { useLocale } from "../i18n";
import { useContent, useDishSketch } from "./content";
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

/** Two choices are the same when they keep and swap the same lines. */
function sameChoice(a: IngredientChoice, b: IngredientChoice) {
  const norm = (c: IngredientChoice) =>
    JSON.stringify(
      [
        Object.entries(c.picks).filter(([, v]) => v),
        Object.entries(c.off).filter(([, v]) => v),
        Object.entries(c.groupsOff).filter(([, v]) => v),
      ].map((e) => e.sort()),
    );
  return norm(a) === norm(b);
}

/**
 * What the reader's profile says of a recipe, at the head of its ingredients: what it adapted
 * (« Adaptée à ton profil », and the way back to the recipe as written), or what nothing replaces —
 * in red for an allergy, stronger than a choice — and a sister of the family that suits.
 */
function DietNotes({
  data,
  choice,
  onChoice,
  diets,
  allergies,
}: {
  data: RecipeData;
  choice: IngredientChoice;
  onChoice: (choice: IngredientChoice) => void;
  /** The diets of the reader's profile: they pick the alternatives when nothing is stored */
  diets: readonly string[];
  /** Among the diets, the reader's allergies: what nothing replaces is said in red */
  allergies: readonly string[];
}) {
  const { t } = useTranslation("recipe");
  const { t: tp } = useTranslation("profile");
  const content = useContent();
  const sketchOf = useDishSketch();
  const href = useHref();
  const { lang, locale, pantry } = content;
  const { card, page } = data;
  const recipeId = card.id;
  const lower = (text: string) => text.toLocaleLowerCase(lang);
  const family = familyOf(recipeId, locale);
  const adapted = adaptRecipe(page, choice, pantry);

  // What the profile adapted, or what it couldn't — and a sister that suits.
  const fromDiets = dietChoice(page.ingredients, diets, pantry, defaultChoice(page.ingredients));
  const adaptedByDiets =
    diets.length > 0 &&
    !sameChoice(fromDiets.choice, defaultChoice(page.ingredients)) &&
    sameChoice(choice, fromDiets.choice);
  const { conflicts: all } = dietChoice(page.ingredients, diets, pantry, choice);
  // An allergy is stronger than a choice: what nothing replaces for it is said apart, in red.
  const isAllergy = (d: string) => allergies.includes(d);
  const allergic = all.filter((c) => c.diets.some(isAllergy));
  const conflicts = all.filter((c) => !c.diets.some(isAllergy));
  const conflictDiets = [...new Set(conflicts.flatMap((c) => c.diets))];
  const allergens = [...new Set(allergic.flatMap((c) => c.diets.filter(isAllergy)))];
  const sister = (keys: readonly string[]) =>
    family.find(
      (r) =>
        r.id !== recipeId &&
        hasPage(r.id) &&
        dietChoice(recipePage(r.id, locale).ingredients, keys, pantry).conflicts.length === 0,
    );
  const suits = sister(diets);
  const suitsAllergies = sister(allergies);
  // The swaps are keyed twice, by line (« group:ref ») and by ref: the lines alone are said, and a
  // swap two lines share (the fish sauce of the rolls and of the sauce) is said once.
  const swapped = [
    ...new Set(
      Object.entries(adapted.swaps).flatMap(([key, alt]) => {
        if (!alt || !key.includes(":")) return [];
        const ref = key.slice(key.indexOf(":") + 1);
        return [
          t("diet.swap", {
            alternative: alt.name ?? pantry[alt.ref]?.name ?? alt.ref,
            original: pantry[ref]?.name ?? ref,
          }),
        ];
      }),
    ),
  ];
  /** A diet's name as the profile writes it — a regime, a « sans », an allergen. */
  const dietName = (d: string) =>
    (REGIMES as readonly string[]).includes(d)
      ? lower(tp(`prefs.regimes.${d as (typeof REGIMES)[number]}.label`))
      : (AVOIDS as readonly string[]).includes(d)
        ? tp("prefs.avoid.without", {
            what: lower(tp(`prefs.avoids.${d as (typeof AVOIDS)[number]}`)),
          })
        : (ALLERGENS as readonly string[]).includes(d)
          ? lower(tp(`prefs.allergens.${d as (typeof ALLERGENS)[number]}`))
          : lower(dietLabel(d, content));
  const dietNames = (keys: readonly string[]) => keys.map(dietName).join(", ");
  // « Rien ne remplace ici A, B ni C » — the language says how the last one joins the others.
  const nothingFor = (names: string[]) =>
    names.length < 2
      ? (names[0] ?? "")
      : t("diet.nor", {
          count: names.length - 1,
          first: names.slice(0, -1).join(", "),
          last: names[names.length - 1],
        });
  const nothingReplaces = nothingFor(conflicts.map((c) => c.name));

  return (
    <>
      {adaptedByDiets && (
        <div className={s.dietNote} data-kind="adapted" role="status">
          <span className={s.dietNoteSign}>{tagSign(`diet:${diets[0]}`)}</span>
          <div>
            <p className={s.dietNoteTitle}>{t("diet.adapted", { diets: dietNames(diets) })}</p>
            {swapped.length > 0 && <p>{swapped.join(" · ")}.</p>}
            <button
              type="button"
              className={s.dietNoteLink}
              onClick={() => onChoice(defaultChoice(page.ingredients))}
            >
              {t("diet.asWritten")}
            </button>
          </div>
        </div>
      )}
      {allergic.length > 0 && (
        <div className={s.dietNote} data-kind="allergy" role="status">
          <span className={s.dietNoteSign}>
            <Icon icon={IconAlertTriangle} />
          </span>
          <div>
            <p className={s.dietNoteTitle}>
              {t("diet.allergy", {
                count: allergens.length,
                allergens: dietNames(allergens),
              })}
            </p>
            <p>{t("diet.nothingReplaces", { names: nothingFor(allergic.map((c) => c.name)) })}</p>
            {suitsAllergies && (
              <RecipeMention
                className={s.dietNoteSuggest}
                title={suitsAllergies.title}
                lang={suitsAllergies.lang}
                native={suitsAllergies.native}
                country={suitsAllergies.country}
                note={t("diet.suits", { subtitle: lower(suitsAllergies.subtitle) })}
                {...sketchOf(suitsAllergies.id)}
                imageNote={suitsAllergies.sketch}
                href={href({ screen: "recipe", id: suitsAllergies.id })}
              />
            )}
          </div>
        </div>
      )}
      {conflicts.length > 0 && (
        <div className={s.dietNote} data-kind="conflict" role="status">
          <span className={s.dietNoteSign}>{tagSign(`diet:${conflictDiets[0]}`)}</span>
          <div>
            <p className={s.dietNoteTitle}>
              {t("diet.conflict", { diets: dietNames(conflictDiets) })}
            </p>
            <p>{t("diet.nothingReplaces", { names: nothingReplaces })}</p>
            {suits && (
              <RecipeMention
                className={s.dietNoteSuggest}
                title={suits.title}
                lang={suits.lang}
                native={suits.native}
                country={suits.country}
                note={t("diet.suits", { subtitle: lower(suits.subtitle) })}
                {...sketchOf(suits.id)}
                imageNote={suits.sketch}
                href={href({ screen: "recipe", id: suits.id })}
              />
            )}
          </div>
        </div>
      )}
    </>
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
