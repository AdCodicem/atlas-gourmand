import { useState } from "react";
import {
  Button,
  Card,
  defaultChoice,
  dietChoice,
  IngredientList,
  Peek,
  Photo,
  PortionCalculator,
  Polaroid,
  RecipeMention,
  RecipeSteps,
  StampAction,
  StoryCard,
  Tag,
  Waypoint,
  type Ingredient,
  type IngredientChoice,
} from "@atlas-gourmand/ui";
import {
  IconChefHat,
  IconClock,
  IconPencil,
  IconRubberStamp,
  IconVersions,
} from "@tabler/icons-react";
import { ShoppingBasket } from "lucide-react";
import { Icon } from "../icons";
import { optionSign, tagSign } from "./facetIcons";
import { pantry, preparations, recipes, type CookedStamp } from "./data";
import type { EncyclopediaView } from "./Encyclopedia";
import { linked, peekOf, type PeekNav } from "./peeks";
import {
  adaptRecipe,
  familyOf,
  hasPage,
  openingChoice,
  recipePage,
  type AdaptedRecipe,
} from "./recipePages";
import { dietLabel } from "./searchModel";
import type { ScreenId } from "./Header";
import s from "./site.module.css";

/** The recipe a card opens when it has no page of its own — the mockup's example. */
export const EXAMPLE_RECIPE = "pho-bo";

/** « Une déclinaison du Phở bò » — the dish named with its article, in its language. */
function du(title: string) {
  return /^[aeiouyhéèêâîôûœ]/i.test(title) ? "de l'" : "du ";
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

export function Recipe({
  recipeId,
  go,
  openRecipe,
  stamped,
  onStamp,
  onAddToBasket,
  openEncyclopedia,
  onCook,
  diets,
  storedChoice,
  onChoice,
}: {
  recipeId: string;
  go: (s: ScreenId) => void;
  /** Opens a recipe's page — a sister in the family line or the vignettes */
  openRecipe: (id: string) => void;
  stamped?: CookedStamp;
  onStamp: () => void;
  onAddToBasket: (items: Ingredient[], servings: number, baseServings: number) => void;
  /** Opens a sheet of the encyclopedia — an ingredient's name, a utensil */
  openEncyclopedia: (v: EncyclopediaView) => void;
  /** « Je cuisine »: the cooking mode, with what the reader chose here and the servings */
  onCook: (adapted: AdaptedRecipe, servings: number) => void;
  /** The diets of the reader's profile: they pick the alternatives when nothing is stored */
  diets: readonly string[];
  /** What the reader left chosen on this recipe, last time */
  storedChoice?: IngredientChoice;
  onChoice: (choice: IngredientChoice) => void;
}) {
  const card = recipes.find((r) => r.id === recipeId)!;
  const page = recipePage(recipeId);
  const family = familyOf(recipeId);
  const mother = family[0];
  const isDaughter = mother.id !== recipeId;
  const motherPage = recipePage(mother.id);
  // What a preview's link opens: a sheet of the encyclopedia, or a recipe of the journal.
  const nav: PeekNav = { openEncyclopedia, openRecipe: () => openRecipe(EXAMPLE_RECIPE) };
  const [n, setN] = useState(page.baseServings);
  const [added, setAdded] = useState(false);

  const opening = openingChoice(page, diets, storedChoice);
  const choice = storedChoice ?? opening.choice;
  const adapted = adaptRecipe(page, choice);
  const { picked } = adapted;
  const setChoice = (c: IngredientChoice) => {
    onChoice(c);
    setAdded(false);
  };

  // The diet note: what the profile adapted, or what it couldn't — and a sister that suits.
  const fromDiets = dietChoice(page.ingredients, diets, pantry, defaultChoice(page.ingredients));
  const adaptedByDiets =
    diets.length > 0 &&
    !sameChoice(fromDiets.choice, defaultChoice(page.ingredients)) &&
    sameChoice(choice, fromDiets.choice);
  const { conflicts } = dietChoice(page.ingredients, diets, pantry, choice);
  const conflictDiets = [...new Set(conflicts.flatMap((c) => c.diets))];
  const suits = family.find(
    (r) =>
      r.id !== recipeId &&
      hasPage(r.id) &&
      dietChoice(recipePage(r.id).ingredients, diets, pantry).conflicts.length === 0,
  );
  const swapped = Object.entries(adapted.swaps).flatMap(([ref, alt]) =>
    alt
      ? [`${alt.name ?? pantry[alt.ref]?.name ?? alt.ref} plutôt que ${pantry[ref]?.name ?? ref}`]
      : [],
  );

  // The preparations still in the selection: made at home, poured as a batch by the basket.
  const made = preparations.filter((p) => picked.some((i) => i.ref === p.ref));

  const sisterLink = (id: string, title: string) => (
    <button type="button" className={s.familyLink} lang={card.lang} onClick={() => openRecipe(id)}>
      {title}
    </button>
  );
  const sisters = family.filter((r) => r.id !== recipeId && r.id !== mother.id);

  return (
    <main className={s.container}>
      <nav className={s.crumbs}>
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            go("home");
          }}
        >
          Accueil
        </a>{" "}
        /{" "}
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            go("explore");
          }}
        >
          {card.country}
        </a>{" "}
        / <span lang={card.lang}>{card.title}</span>
      </nav>

      <header className={s.recipeHead}>
        <div className={s.recipeTags}>
          <Tag ink="blue" icon={tagSign(`k:${card.countryCode}`)}>
            {card.country}
            {card.region ? ` · ${card.region}` : ""}
          </Tag>
          {card.tags.map((t) => (
            <Tag key={t.label} ink={t.ink} icon={t.icon}>
              {t.label}
            </Tag>
          ))}
          <Tag icon={tagSign("total")}>{card.time}</Tag>
          {/* What the reader's choice now meets, and the recipe as written doesn't. */}
          {adapted.newlyMet.map((d) => (
            <Tag key={d} ink="green" icon={tagSign(`diet:${d}`)}>
              {dietLabel(d)}
            </Tag>
          ))}
        </div>
        <div className={s.recipeTitleBlock}>
          <h1 className={s.h1Recipe} lang={card.lang}>
            {card.title}
          </h1>
          <p className={s.recipeLead}>{page.lead}</p>
          <div className={s.recipeNote}>{page.difficulty}</div>
          {/* The family, in one line: the sisters a click away, the mother named on a daughter. */}
          {family.length > 1 && (
            <nav className={s.recipeFamily} aria-label={`La famille du ${motherPage.family?.name}`}>
              <Icon icon={IconVersions} size={16} className={s.recipeFamilySign} />
              <span>
                {isDaughter ? (
                  <>
                    Une déclinaison {du(mother.title)}
                    {sisterLink(mother.id, mother.title)} — {page.short}.
                    {sisters.length > 0 && <> Ses sœurs : </>}
                  </>
                ) : (
                  <>Se décline aussi en </>
                )}
                {sisters.map((r, i) => (
                  <span key={r.id}>
                    {sisterLink(r.id, r.title)}, {recipePage(r.id).short}
                    {i < sisters.length - 1 ? " · " : "."}
                  </span>
                ))}
              </span>
            </nav>
          )}
          {page.changes && (
            <div className={s.recipeChanges}>
              <p className={s.recipeChangesTitle}>
                Ce qui change par rapport au{" "}
                <span lang={mother.lang}>{mother.title.toLowerCase()}</span>
              </p>
              <ul>
                {page.changes.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          )}
          {/* The way into the cooking mode: secondary — the page's vermilion button fills the basket. */}
          <div className={s.recipeCook}>
            <Button
              variant="secondary"
              icon={<Icon icon={IconChefHat} />}
              onClick={() => onCook(adapted, n)}
            >
              Je cuisine
            </Button>
          </div>
        </div>
      </header>

      {/* A single grid for the four blocks: it is what slips the backpack (the
          ingredients card) in between the travel journal and the steps on
          mobile, and puts it back into a sticky column on the right from 1024 up. */}
      <div className={s.recipeLayout}>
        <div className={s.recipePhoto}>
          <Polaroid
            format="wide"
            width={520}
            tilt={-1.5}
            attach="tape"
            caption={page.photo.caption}
            imageNote={page.photo.imageNote}
            style={{ marginInline: "auto" }}
          />
        </div>

        <div className={s.recipeStory}>
          <StoryCard icon={<Icon icon={IconPencil} size={22} />} place={page.story.place}>
            {page.story.text}
          </StoryCard>
          {/* The postcard of the place, brought back from the trip and slipped
              beside the story: the mist it tells of, in print. The paperclip pinches
              the outer corner, away from the Polaroid's tape above. */}
          {page.postcard && (
            <div className={s.recipePostcard}>
              <Photo
                image={page.postcard.image}
                alt={page.postcard.alt}
                postcard
                postcardCaption={page.postcard.printed}
                attach="paperclip"
                attachAt="top-right"
                tilt={2}
                width={300}
                caption={page.postcard.caption}
              />
            </div>
          )}
          {/* The waypoint extends the story: you've just read where, the map
              shows it — and opens it full size. */}
          <Waypoint
            className={s.recipeWaypoint}
            place={page.place.label}
            countryCode={card.countryCode}
            country={card.country}
            lat={page.place.lat}
            lon={page.place.lon}
            ink={card.ink}
            note={page.place.note}
            onClick={() => go("map")}
          />
        </div>

        <div className={s.recipeAside}>
          <Card className={s.recipeKit}>
            <PortionCalculator
              value={n}
              onChange={(v) => {
                setN(v);
                setAdded(false);
              }}
            />
            <div className={s.asideLabel}>Dans le sac à dos</div>
            {adaptedByDiets && (
              <div className={s.dietNote} data-kind="adapted" role="status">
                <span className={s.dietNoteSign}>{tagSign(`diet:${diets[0]}`)}</span>
                <div>
                  <p className={s.dietNoteTitle}>
                    Adaptée à ton profil : {diets.map((d) => dietLabel(d).toLowerCase()).join(", ")}
                  </p>
                  {swapped.length > 0 && <p>{swapped.join(" · ")}.</p>}
                  <button
                    type="button"
                    className={s.dietNoteLink}
                    onClick={() => setChoice(defaultChoice(page.ingredients))}
                  >
                    Voir la recette du carnet, sans adaptation
                  </button>
                </div>
              </div>
            )}
            {conflicts.length > 0 && (
              <div className={s.dietNote} data-kind="conflict" role="status">
                <span className={s.dietNoteSign}>{tagSign(`diet:${conflictDiets[0]}`)}</span>
                <div>
                  <p className={s.dietNoteTitle}>
                    Pas adaptable à ton profil :{" "}
                    {conflictDiets.map((d) => dietLabel(d).toLowerCase()).join(", ")}
                  </p>
                  <p>
                    Rien ne remplace ici{" "}
                    {conflicts.map((c, i) => (
                      <span key={c.key}>
                        {i > 0 && (i === conflicts.length - 1 ? " ni " : ", ")}
                        {c.name}
                      </span>
                    ))}
                    .
                  </p>
                  {suits && (
                    <RecipeMention
                      className={s.dietNoteSuggest}
                      title={suits.title}
                      lang={suits.lang}
                      country={suits.country}
                      note={`Sa déclinaison qui te convient : ${suits.subtitle.toLowerCase()}`}
                      imageNote={suits.sketch}
                      onClick={() => openRecipe(suits.id)}
                    />
                  )}
                </div>
              </div>
            )}
            <IngredientList
              ingredients={page.ingredients}
              pantry={pantry}
              baseServings={page.baseServings}
              servings={n}
              collapsible
              choice={choice}
              onChoiceChange={setChoice}
              optionIcon={optionSign}
              foodstuffLink={(ref) => {
                const peek = peekOf(ref, nav);
                return peek && { peek };
              }}
            />
            <div className={s.asideCta}>
              <Button
                full
                icon={<Icon icon={ShoppingBasket} />}
                variant={added ? "secondary" : "primary"}
                onClick={() => {
                  onAddToBasket(picked, n, page.baseServings);
                  setAdded(true);
                }}
              >
                {added
                  ? "Dans ta liste de courses ✓"
                  : `Mettre ces ${picked.length} ingrédients dans la liste`}
              </Button>
              {/* A preparation in the selection isn't bought: the reader is told what
                  the button will put in the list in its place. */}
              {made.map((p) => (
                <p key={p.ref} className={s.asideHint}>
                  {p.the.charAt(0).toUpperCase() + p.the.slice(1)} se fait maison : ta liste reçoit
                  de quoi en faire {p.vessel}.
                </p>
              ))}
            </div>
            {adapted.equipment.length > 0 && (
              <>
                <div className={s.asideLabel}>Les ustensiles</div>
                <ul className={s.equipment}>
                  {adapted.equipment.map((e) => {
                    const peek = e.ref ? peekOf(e.ref, nav) : undefined;
                    return (
                      <li key={e.name}>
                        {peek ? <Peek {...peek}>{e.name}</Peek> : e.name}
                        {e.fallback && <span className={s.equipmentFallback}>{e.fallback}</span>}
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
            <a
              href="#"
              className={s.asideLink}
              onClick={(e) => {
                e.preventDefault();
                go("convert");
              }}
            >
              Tu mesures en cups ou au verre à moutarde ? Le convertisseur
            </a>
          </Card>
          <Card dashed tilt={-1} className={s.recipeTip}>
            <span className={s.tip}>
              Astuce du carnet : {page.tip.charAt(0).toLowerCase() + page.tip.slice(1)}
            </span>
          </Card>
        </div>

        <section className={s.recipeSteps}>
          <h2 className={s.blockTitle}>La route à suivre</h2>
          {/* What the recipe will ask you to do, in the order it asks — before you start. */}
          {adapted.techniques.length > 0 && (
            <div className={s.recipeGestures}>
              <p className={s.asideLabel}>Les gestes</p>
              <ul className={s.recipeGestureList}>
                {adapted.techniques.map(({ id }) => {
                  const peek = peekOf(id, nav);
                  return (
                    peek && (
                      <li key={id}>
                        <Peek {...peek}>{peek.name}</Peek>
                      </li>
                    )
                  );
                })}
              </ul>
            </div>
          )}
          {/* The steps follow the choice: a removed optional takes its words and its step with it,
              an alternative is cited in its own words — and nothing marks the change. */}
          <RecipeSteps
            steps={adapted.steps.map((step) => ({
              title: step.title,
              body: linked(step.body, nav),
            }))}
          />
        </section>

        {/* The page's only stamp, and it has to be earned: nothing shows it
            before the recipe has been made. Each declination earns its own, in its own ink. */}
        <section className={s.recipeStampAction}>
          <StampAction
            countryCode={card.countryCode}
            country={card.country}
            region={card.region}
            ink={card.ink}
            shape={card.stampShape}
            icon={<Icon icon={IconRubberStamp} />}
            stamped={!!stamped}
            note={stamped ? `goûtée le ${stamped.date}` : undefined}
            onStamp={onStamp}
          />
        </section>
      </div>

      {/* The family again, at the foot of the recipe: a vignette per sister. */}
      {family.length > 1 && (
        <nav
          className={s.familyStrip}
          aria-label={`La famille du ${motherPage.family?.name}, en vignettes`}
        >
          <h2 className={s.familyTitle}>
            La famille du <span lang={motherPage.family?.lang}>{motherPage.family?.name}</span>
          </h2>
          <ul className={s.familyCards}>
            {family.map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  className={s.familyCard}
                  aria-current={r.id === recipeId ? "page" : undefined}
                  onClick={() => openRecipe(r.id)}
                >
                  <span className={s.familyThumb} aria-hidden="true" />
                  <span className={s.familyText}>
                    <span className={s.familyName} lang={r.lang}>
                      {r.title}
                    </span>
                    <span className={s.familyMeta}>
                      <span>{recipePage(r.id).short} ·</span>
                      <Icon icon={IconClock} size={14} className={s.familyClock} />
                      <span>{r.time}</span>
                    </span>
                    {r.id === mother.id && <span className={s.familyOrigin}>l'originale</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </main>
  );
}
