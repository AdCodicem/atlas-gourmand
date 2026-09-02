import { useState } from "react";
import {
  Button,
  Card,
  IngredientList,
  PortionCalculator,
  Polaroid,
  Stamp,
  StoryCard,
  Tag,
  type Ingredient,
} from "@atlas-gourmand/ui";
import { Clock, Pencil, ShoppingCart } from "lucide-react";
import { Icon } from "../icons";
import { ingredientGroups, steps } from "./data";
import type { ScreenId } from "./Header";
import s from "./site.module.css";

export function Recipe({ go }: { go: (s: ScreenId) => void }) {
  const [n, setN] = useState(4);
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
        <span className={s.recipeStamp}>
          <Stamp country="Việt Nam" region="Hanoï" size={150} tilt={3} animate />
        </span>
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
            matin, le bouillon fumait plus que le trottoir — et personne ne parlait : on écoutait la
            soupe. Sa version se transmet de mère en fille depuis trois générations.
          </StoryCard>
        </div>

        <div className={s.recipeAside}>
          <Card className={s.recipeKit}>
            <PortionCalculator value={n} onChange={setN} />
            <div className={s.asideLabel}>Dans le sac à dos</div>
            <IngredientList
              ingredients={ingredientGroups}
              baseServings={4}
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
                onClick={() => setAdded(true)}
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
          <ol className={s.steps}>
            {steps.map(([t, body], i) => (
              <li key={i} className={s.step}>
                {i < steps.length - 1 && <span className={s.stepLine}></span>}
                <span className={s.stepNum}>{i + 1}</span>
                <div className={s.stepBody}>
                  <h3 className={s.stepTitle}>{t}</h3>
                  <p className={s.stepText}>{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </main>
  );
}
