import { useState } from "react";
import {
  Button,
  Card,
  IngredientList,
  Peek,
  Photo,
  PortionCalculator,
  Polaroid,
  RecipeSteps,
  StampAction,
  StoryCard,
  Tag,
  Waypoint,
  type Ingredient,
} from "@atlas-gourmand/ui";
import { IconChefHat, IconPencil, IconRubberStamp } from "@tabler/icons-react";
import { ShoppingBasket } from "lucide-react";
import { Icon } from "../icons";
import { tagSign } from "./facetIcons";
import hoanKiem from "../assets/photos/hoan-kiem.jpg";
import { carnetTip, ingredientGroups, pantry, preparations, steps, type CookedStamp } from "./data";
import { recipeEquipment, recipeTechniques } from "./encyclopediaData";
import type { EncyclopediaView } from "./Encyclopedia";
import { linked, peekOf, type PeekNav } from "./peeks";
import type { ScreenId } from "./Header";
import s from "./site.module.css";

/** The recipe this screen shows — the mockup only ever opens one. */
export const RECIPE_ID = "pho-bo";

/** Number of people this recipe is written for. */
const BASE_SERVINGS = 4;

export function Recipe({
  go,
  stamped,
  onStamp,
  onAddToBasket,
  openEncyclopedia,
  onCook,
}: {
  go: (s: ScreenId) => void;
  stamped?: CookedStamp;
  onStamp: () => void;
  onAddToBasket: (items: Ingredient[], servings: number, baseServings: number) => void;
  /** Opens a sheet of the encyclopedia — an ingredient's name, a utensil */
  openEncyclopedia: (v: EncyclopediaView) => void;
  /** « Je cuisine »: the cooking mode, with the lines picked here and the servings */
  onCook: (picked: Ingredient[], servings: number) => void;
}) {
  const equipment = recipeEquipment[RECIPE_ID] ?? [];
  const techniques = recipeTechniques[RECIPE_ID] ?? [];
  // What a preview's link opens: a sheet of the encyclopedia, or — the mockup has one — this recipe.
  const nav: PeekNav = { openEncyclopedia, openRecipe: () => go("recipe") };
  const [n, setN] = useState(BASE_SERVINGS);
  const [added, setAdded] = useState(false);
  const [picked, setPicked] = useState<Ingredient[]>(() =>
    ingredientGroups.flatMap((g) => g.items),
  );
  // The preparations still in the selection: made at home, poured as a batch by the basket.
  const made = preparations.filter((p) => picked.some((i) => i.ref === p.ref));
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
          Việt Nam
        </a>{" "}
        / <span>Phở bò</span>
      </nav>

      <header className={s.recipeHead}>
        <div className={s.recipeTags}>
          <Tag ink="blue" icon={tagSign("k:VN")}>
            Việt Nam · Hanoï
          </Tag>
          <Tag icon={tagSign("occasion:comfort")}>Réconfort</Tag>
          <Tag icon={tagSign("total")}>3 h 30</Tag>
        </div>
        <div className={s.recipeTitleBlock}>
          <h1 className={s.h1Recipe}>Phở bò</h1>
          <p className={s.recipeLead}>
            La soupe qui réveille Hanoï — bouillon clair mijoté toute la nuit, bœuf saisi par le
            bouillon brûlant.
          </p>
          <div className={s.recipeNote}>difficulté : ça se mérite, mais ça se fait !</div>
          {/* The way into the cooking mode: secondary — the page's vermilion button fills the basket. */}
          <div className={s.recipeCook}>
            <Button
              variant="secondary"
              icon={<Icon icon={IconChefHat} />}
              onClick={() => onCook(picked, n)}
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
            caption="premier bol, avant même d'avoir posé le sac"
            imageNote="bol de phở, baguettes, herbes"
            style={{ marginInline: "auto" }}
          />
        </div>

        <div className={s.recipeStory}>
          <StoryCard icon={<Icon icon={IconPencil} size={22} />} place="Hà Nội, mars 2026">
            J'ai goûté ce phở un matin de brume, rue Bát Đàn. La patronne servait depuis 4 h du
            matin, le bouillon fumait plus que le trottoir — et personne ne parlait&nbsp;: on
            écoutait la soupe. Sa version se transmet de mère en fille depuis trois générations.
          </StoryCard>
          {/* The postcard of the place, brought back from the trip and slipped
              beside the story: the mist it tells of, in print. The dish is the
              lead Polaroid; the postcard shows the place. The paperclip pinches
              the outer corner, away from the Polaroid's tape above. */}
          <div className={s.recipePostcard}>
            <Photo
              image={hoanKiem}
              alt="La tour de la Tortue au milieu du lac Hoàn Kiếm, dans la brume du matin"
              postcard
              postcardCaption="HÀ NỘI — Le lac Hoàn Kiếm"
              attach="paperclip"
              attachAt="top-right"
              tilt={2}
              width={300}
              caption="la brume de mon premier matin"
            />
          </div>
          {/* The waypoint extends the story: you've just read where, the map
              shows it — and opens it full size. */}
          <Waypoint
            className={s.recipeWaypoint}
            place="Hanoï"
            countryCode="VN"
            country="Việt Nam"
            lat={21.03}
            lon={105.85}
            ink="red"
            note="rue Bát Đàn, le bouillon fume depuis 4 h du matin"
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
            <IngredientList
              ingredients={ingredientGroups}
              pantry={pantry}
              baseServings={BASE_SERVINGS}
              servings={n}
              collapsible
              foodstuffLink={(ref) => {
                const peek = peekOf(ref, nav);
                return peek && { peek };
              }}
              onSelectionChange={(next) => {
                setPicked(next);
                setAdded(false);
              }}
            />
            <div className={s.asideCta}>
              <Button
                full
                icon={<Icon icon={ShoppingBasket} />}
                variant={added ? "secondary" : "primary"}
                onClick={() => {
                  onAddToBasket(picked, n, BASE_SERVINGS);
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
            {equipment.length > 0 && (
              <>
                <div className={s.asideLabel}>Les ustensiles</div>
                <ul className={s.equipment}>
                  {equipment.map((e) => {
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
              Astuce du carnet : {carnetTip.charAt(0).toLowerCase() + carnetTip.slice(1)}
            </span>
          </Card>
        </div>

        <section className={s.recipeSteps}>
          <h2 className={s.blockTitle}>La route à suivre</h2>
          {/* What the recipe will ask you to do, in the order it asks — before you start. */}
          {techniques.length > 0 && (
            <div className={s.recipeGestures}>
              <p className={s.asideLabel}>Les gestes</p>
              <ul className={s.recipeGestureList}>
                {techniques.map((id) => {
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
          <RecipeSteps steps={steps.map((step) => ({ ...step, body: linked(step.body, nav) }))} />
        </section>

        {/* The page's only stamp, and it has to be earned: nothing shows it
            before the recipe has been made. */}
        <section className={s.recipeStampAction}>
          <StampAction
            countryCode="VN"
            country="Việt Nam"
            region="Hanoï"
            icon={<Icon icon={IconRubberStamp} />}
            stamped={!!stamped}
            note={stamped ? `goûtée le ${stamped.date}` : undefined}
            onStamp={onStamp}
          />
        </section>
      </div>
    </main>
  );
}
