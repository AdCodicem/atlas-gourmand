import { useState } from "react";
import {
  Button,
  Card,
  IngredientList,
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
import { Clock, Pencil, ShoppingCart, Stamp as StampIcon } from "lucide-react";
import { Icon } from "../icons";
import hoanKiem from "../assets/photos/hoan-kiem.jpg";
import { ingredientGroups, pantry, steps, type CookedStamp } from "./data";
import type { ScreenId } from "./Header";
import s from "./site.module.css";

/** La recette que cet écran montre — la maquette n’en ouvre qu’une. */
export const RECIPE_ID = "pho";

/** Nombre de personnes pour lequel cette recette est écrite. */
const BASE_SERVINGS = 4;

export function Recipe({
  go,
  stamped,
  onStamp,
  onAddToBasket,
}: {
  go: (s: ScreenId) => void;
  stamped?: CookedStamp;
  onStamp: () => void;
  onAddToBasket: (items: Ingredient[], servings: number, baseServings: number) => void;
}) {
  const [n, setN] = useState(BASE_SERVINGS);
  const [added, setAdded] = useState(false);
  const [picked, setPicked] = useState<Ingredient[]>(() =>
    ingredientGroups.flatMap((g) => g.items),
  );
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
          <Tag ink="blue">Việt Nam · Hanoï</Tag>
          <Tag>Réconfort</Tag>
          <Tag>
            <Icon icon={Clock} size={13} /> 3 h 30
          </Tag>
        </div>
        <div className={s.recipeTitleBlock}>
          <h1 className={s.h1Recipe}>Phở bò</h1>
          <p className={s.recipeLead}>
            La soupe qui réveille Hanoï — bouillon clair mijoté toute la nuit, bœuf saisi par le
            bouillon brûlant.
          </p>
          <div className={s.recipeNote}>difficulté : ça se mérite, mais ça se fait !</div>
        </div>
      </header>

      {/* Une seule grille pour les quatre blocs : c'est elle qui glisse le sac à
          dos entre le carnet de route et les étapes en mobile, et le remet en
          colonne collante à droite dès 1024. */}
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
          <StoryCard icon={<Icon icon={Pencil} size={22} />} place="Hà Nội, mars 2026">
            J'ai goûté ce phở un matin de brume, rue Bát Đàn. La patronne servait depuis 4 h du
            matin, le bouillon fumait plus que le trottoir — et personne ne parlait&nbsp;: on
            écoutait la soupe. Sa version se transmet de mère en fille depuis trois générations.
          </StoryCard>
          {/* La carte postale du lieu, rapportée du voyage et glissée à côté
              du récit : la brume qu'il raconte, imprimée. Le plat, c'est le
              Polaroid de tête ; elle, elle montre l'endroit. Le trombone pince
              l'angle extérieur, loin de la bande du Polaroid au-dessus. */}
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
          {/* Le repère prolonge le récit : on vient de lire où, la carte le
              montre — et l'ouvre en grand. */}
          <Waypoint
            className={s.recipeWaypoint}
            place="Hanoï"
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
              onSelectionChange={(next) => {
                setPicked(next);
                setAdded(false);
              }}
            />
            <div className={s.asideCta}>
              <Button
                full
                icon={<Icon icon={ShoppingCart} />}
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
            </div>
          </Card>
          <Card dashed tilt={-1} className={s.recipeTip}>
            <span className={s.tip}>
              Astuce du carnet : ajoute l'anis étoilé en fin de cuisson, jamais avant — il devient
              amer.
            </span>
          </Card>
        </div>

        <section className={s.recipeSteps}>
          <h2 className={s.blockTitle}>La route à suivre</h2>
          <RecipeSteps steps={steps} />
        </section>

        {/* Le seul tampon de la page, et il se gagne : rien ne le montre avant
            que la recette ait été faite. */}
        <section className={s.recipeStampAction}>
          <StampAction
            country="Việt Nam"
            region="Hanoï"
            icon={<Icon icon={StampIcon} />}
            stamped={!!stamped}
            note={stamped ? `goûtée le ${stamped.date}` : undefined}
            onStamp={onStamp}
          />
        </section>
      </div>
    </main>
  );
}
