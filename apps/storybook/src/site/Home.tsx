import type { CSSProperties } from "react";
import { Button, ExplorerBadge, Input, RecipeCard, Stamp } from "@atlas-gourmand/ui";
import { Clock, Search } from "lucide-react";
import { Icon } from "../icons";
import { countries, recipes } from "./data";
import type { ScreenId } from "./Header";

function Sketch({ note, h, style }: { note: string; h: number; style?: CSSProperties }) {
  return (
    <div
      style={{
        height: h,
        borderRadius: "var(--radius-md)",
        border: "1.5px dashed var(--ink-300)",
        background:
          "repeating-linear-gradient(-45deg,rgba(43,38,32,.05) 0 6px,transparent 6px 14px), var(--paper-0)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        ...style,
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
        [croquis : {note}]
      </span>
    </div>
  );
}

export function Home({ openRecipe, go }: { openRecipe: () => void; go: (s: ScreenId) => void }) {
  return (
    <main style={{ maxWidth: 1160, margin: "0 auto", padding: "0 32px" }}>
      <section
        style={{
          display: "grid",
          gridTemplateColumns: "1.1fr 0.9fr",
          gap: 48,
          alignItems: "center",
          padding: "56px 0 40px",
        }}
      >
        <div>
          <div
            style={{
              font: "20px var(--font-hand)",
              color: "var(--visa-blue)",
              transform: "rotate(-1.5deg)",
              display: "inline-block",
            }}
          >
            escale n°12 — Hanoï, un matin de brume…
          </div>
          <h1
            style={{
              font: "600 46px/1.12 var(--font-display)",
              margin: "10px 0 16px",
              textWrap: "balance",
            }}
          >
            Embarque pour un tour du monde en casseroles.
          </h1>
          <p
            style={{
              font: "17px/1.6 var(--font-body)",
              color: "var(--text-secondary)",
              margin: "0 0 24px",
              maxWidth: "48ch",
            }}
          >
            Des recettes récoltées sur la route, racontées comme elles ont été goûtées — et un
            tampon dans ton passeport à chaque plat réussi.
          </p>
          <div style={{ display: "flex", gap: 10, maxWidth: 480 }}>
            <Input
              icon={<Icon icon={Search} />}
              placeholder="Un plat, un pays, une envie…"
              style={{ flex: 1 }}
            />
            <Button onClick={() => go("search")}>Explorer</Button>
          </div>
          <div
            style={{ marginTop: 14, font: "13.5px var(--font-body)", color: "var(--text-muted)" }}
          >
            132 recettes · 24 pays · 6 continents
          </div>
        </div>
        <div style={{ position: "relative", padding: "12px 0" }}>
          <Sketch
            note="street food, marché de Hàng Bè"
            h={320}
            style={{ transform: "rotate(1.2deg)" }}
          />
          <span style={{ position: "absolute", top: -14, right: 8 }}>
            <Stamp country="Việt Nam" region="Hanoï" date="12 mars 2026" size={136} tilt={-6} />
          </span>
          <span style={{ position: "absolute", bottom: -10, left: -18 }}>
            <Stamp shape="rect" ink="blue" country="Mexique" region="Puebla" size={150} tilt={3} />
          </span>
        </div>
      </section>
      <section style={{ padding: "32px 0" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 14, marginBottom: 18 }}>
          <h2 style={{ font: "600 28px var(--font-display)" }}>Dernières escales</h2>
          <span style={{ font: "18px var(--font-hand)", color: "var(--text-muted)" }}>
            fraîchement tamponnées
          </span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20 }}>
          {recipes.slice(0, 3).map((r) => (
            <RecipeCard
              key={r.id}
              {...r}
              imageNote={r.sketch}
              timeIcon={<Icon icon={Clock} size={14} />}
              onClick={openRecipe}
            />
          ))}
        </div>
      </section>
      <section style={{ padding: "40px 0 8px" }}>
        <div
          style={{
            border: "var(--border-dashed)",
            borderRadius: "var(--radius-lg)",
            padding: "28px 32px",
            display: "flex",
            alignItems: "center",
            gap: 28,
            background: "var(--surface-page)",
          }}
        >
          <div style={{ flex: 1 }}>
            <h2 style={{ font: "600 24px var(--font-display)", marginBottom: 6 }}>
              Reprends ton passeport là où tu l'as laissé
            </h2>
            <p
              style={{
                font: "15px var(--font-body)",
                color: "var(--text-secondary)",
                margin: "0 0 16px",
              }}
            >
              4 pays tamponnés, 20 encore à goûter.
            </p>
            <Button variant="secondary" onClick={() => go("profile")}>
              Ouvrir ton carnet
            </Button>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {countries.slice(0, 3).map((c) => (
              <ExplorerBadge key={c.country} {...c} />
            ))}
            <ExplorerBadge country="Pérou" explored={false} />
          </div>
        </div>
      </section>
    </main>
  );
}
