import { useState } from "react";
import {
  Button,
  Card,
  IngredientList,
  PortionCalculator,
  Stamp,
  StoryCard,
  Tag,
  type Ingredient,
} from "@atlas-gourmand/ui";
import { Clock, Pencil, ShoppingCart } from "lucide-react";
import { Icon } from "../icons";
import { ingredientGroups, steps } from "./data";
import type { ScreenId } from "./Header";

export function Recipe({ go }: { go: (s: ScreenId) => void }) {
  const [n, setN] = useState(4);
  const [added, setAdded] = useState(false);
  const [picked, setPicked] = useState<Ingredient[]>(() =>
    ingredientGroups.flatMap((g) => g.items),
  );
  return (
    <main style={{ maxWidth: 1160, margin: "0 auto", padding: "0 32px" }}>
      <nav
        style={{
          padding: "20px 0 8px",
          font: "13.5px var(--font-body)",
          color: "var(--text-muted)",
        }}
      >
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
      <header style={{ display: "flex", gap: 32, alignItems: "flex-start", padding: "8px 0 28px" }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
            <Tag ink="blue">Việt Nam · Hanoï</Tag>
            <Tag>Réconfort</Tag>
            <Tag>
              <Icon icon={Clock} size={13} /> 3 h 30
            </Tag>
          </div>
          <h1 style={{ font: "600 42px/1.1 var(--font-display)" }}>Phở bò</h1>
          <p
            style={{
              font: "italic 500 19px/1.5 var(--font-display)",
              color: "var(--text-secondary)",
              margin: "10px 0 0",
              maxWidth: "52ch",
            }}
          >
            La soupe qui réveille Hanoï — bouillon clair mijoté toute la nuit, bœuf saisi par le
            bouillon brûlant.
          </p>
          <div
            style={{
              font: "18px var(--font-hand)",
              color: "var(--visa-red)",
              marginTop: 10,
              transform: "rotate(-1deg)",
              display: "inline-block",
            }}
          >
            difficulté : ça se mérite, mais ça se fait !
          </div>
        </div>
        <Stamp country="Việt Nam" region="Hanoï" date="12 mars 2026" size={150} tilt={3} animate />
      </header>
      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 32, alignItems: "start" }}
      >
        <div>
          <div
            style={{
              height: 300,
              borderRadius: "var(--radius-md)",
              border: "1.5px dashed var(--ink-300)",
              background:
                "repeating-linear-gradient(-45deg,rgba(43,38,32,.05) 0 6px,transparent 6px 14px), var(--paper-0)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span
              style={{
                font: "12px ui-monospace,monospace",
                color: "var(--text-muted)",
                background: "var(--paper-0)",
                padding: "3px 8px",
                borderRadius: 4,
              }}
            >
              [croquis : bol de phở, baguettes, herbes]
            </span>
          </div>
          <StoryCard
            icon={<Icon icon={Pencil} size={22} />}
            place="Hà Nội, mars 2026"
            style={{ marginTop: 24 }}
          >
            J'ai goûté ce phở un matin de brume, rue Bát Đàn. La patronne servait depuis 4 h du
            matin, le bouillon fumait plus que le trottoir — et personne ne parlait : on écoutait la
            soupe. Sa version se transmet de mère en fille depuis trois générations.
          </StoryCard>
          <section style={{ marginTop: 32 }}>
            <h2 style={{ font: "600 26px var(--font-display)", marginBottom: 18 }}>
              La route à suivre
            </h2>
            <ol style={{ listStyle: "none", margin: 0, padding: 0 }}>
              {steps.map(([t, body], i) => (
                <li
                  key={i}
                  style={{ display: "flex", gap: 18, padding: "0 0 26px", position: "relative" }}
                >
                  {i < steps.length - 1 && (
                    <span
                      style={{
                        position: "absolute",
                        left: 17,
                        top: 40,
                        bottom: 0,
                        borderLeft: "1.5px dashed var(--ink-300)",
                      }}
                    ></span>
                  )}
                  <span
                    style={{
                      width: 36,
                      height: 36,
                      flex: "none",
                      borderRadius: "50%",
                      border: "1.75px solid var(--border-ink)",
                      background: "var(--surface-card)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      font: "600 15px var(--font-display)",
                    }}
                  >
                    {i + 1}
                  </span>
                  <div>
                    <h3 style={{ font: "600 17px var(--font-body)", marginBottom: 4 }}>{t}</h3>
                    <p
                      style={{
                        font: "15px/1.65 var(--font-body)",
                        color: "var(--text-secondary)",
                        margin: 0,
                        maxWidth: "58ch",
                      }}
                    >
                      {body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>
        <div
          style={{ position: "sticky", top: 88, display: "flex", flexDirection: "column", gap: 16 }}
        >
          <Card>
            <PortionCalculator value={n} onChange={setN} />
            <div
              style={{
                margin: "14px 2px 6px",
                font: "600 13px var(--font-body)",
                letterSpacing: "0.05em",
                textTransform: "uppercase",
                color: "var(--text-secondary)",
              }}
            >
              Dans le sac à dos
            </div>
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
            <div style={{ marginTop: 16 }}>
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
          <Card dashed tilt={-1}>
            <span style={{ font: "19px var(--font-hand)", color: "var(--text-secondary)" }}>
              Astuce du carnet : ajoute l'anis étoilé en fin de cuisson, jamais avant — il devient
              amer.
            </span>
          </Card>
        </div>
      </div>
    </main>
  );
}
