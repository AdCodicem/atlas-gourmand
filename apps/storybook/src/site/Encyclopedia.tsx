import { useEffect, useState, type ReactNode } from "react";
import {
  AddressBook,
  Button,
  Card,
  Carousel,
  CatalogCard,
  FilterChips,
  Input,
  Photo,
  RangeMap,
  RecipeMention,
  Select,
  StoryCard,
  scaleQty,
  type Ingredient,
  type Unit,
} from "@atlas-gourmand/ui";
import { ArrowRight, ExternalLink, Pencil, Plus } from "lucide-react";
import { Icon } from "../icons";
import phoBo from "../assets/photos/pho-bo.jpg";
import {
  ingredientSheets,
  INGREDIENT_CATEGORIES,
  offersOf,
  utensilSheets,
  type EncyclopediaMention,
  type EncyclopediaName,
  type IngredientCategory,
  type IngredientSheet,
  type UtensilSheet,
} from "./encyclopediaData";
import { pantry, recipes } from "./data";
import { linked, type PeekNav } from "./peeks";
import { useMedia } from "./useMedia";
import s from "./site.module.css";

export type EncyclopediaTab = "ingredients" | "utensils";

/** Where the reader is in the encyclopedia: a tab, and possibly one sheet (and a section of it). */
export interface EncyclopediaView {
  tab: EncyclopediaTab;
  /** Pantry ref or utensil id */
  item?: string;
  /** Opens the sheet on its addresses — what the shopping list asks for */
  section?: "buy";
}

/** The photos the demo has: a mention without one gets the sketch placeholder. */
const RECIPE_PHOTOS: Record<string, string> = { "pho-bo": phoBo };

/** Mentions on a sheet: three at most, from indispensable to garnish. */
const MENTIONS_SHOWN = 3;

export function Encyclopedia({
  view,
  onView,
  openRecipe,
  openSearch,
  onAddToBasket,
}: {
  view: EncyclopediaView;
  onView: (v: EncyclopediaView) => void;
  openRecipe: () => void;
  openSearch: (query: string) => void;
  onAddToBasket: (items: Ingredient[], servings: number, baseServings: number) => void;
}) {
  const ingredient =
    view.tab === "ingredients" ? ingredientSheets.find((i) => i.ref === view.item) : undefined;
  const utensil =
    view.tab === "utensils" ? utensilSheets.find((u) => u.id === view.item) : undefined;

  // Coming from the shopping list: straight to the addresses.
  useEffect(() => {
    if (view.section === "buy") document.getElementById("ou-le-trouver")?.scrollIntoView();
  }, [view]);

  return (
    <main className={s.container}>
      {ingredient ? (
        <IngredientPage
          sheet={ingredient}
          onView={onView}
          openRecipe={openRecipe}
          openSearch={openSearch}
          onAddToBasket={onAddToBasket}
        />
      ) : utensil ? (
        <UtensilPage
          sheet={utensil}
          onView={onView}
          openRecipe={openRecipe}
          openSearch={openSearch}
        />
      ) : (
        <EncyclopediaIndex tab={view.tab} onView={onView} />
      )}
    </main>
  );
}

/* ===== Navigation ======================================================= */

function link(onClick: () => void) {
  return {
    href: "#",
    onClick: (e: { preventDefault: () => void }) => {
      e.preventDefault();
      onClick();
    },
  };
}

function Tabs({ tab, onView }: { tab: EncyclopediaTab; onView: (v: EncyclopediaView) => void }) {
  const tabs: Array<[EncyclopediaTab, string]> = [
    ["ingredients", "Ingrédients"],
    ["utensils", "Ustensiles"],
  ];
  return (
    <nav className={s.encyclopediaTabs} aria-label="L'encyclopédie">
      {tabs.map(([id, label]) => (
        <a
          key={id}
          className={s.encyclopediaTab}
          aria-current={tab === id ? "page" : undefined}
          {...link(() => onView({ tab: id }))}
        >
          {label}
        </a>
      ))}
    </nav>
  );
}

function Crumbs({
  tab,
  name,
  lang,
  onView,
}: {
  tab: EncyclopediaTab;
  name: string;
  lang?: string;
  onView: (v: EncyclopediaView) => void;
}) {
  return (
    <nav className={s.crumbs} aria-label="Fil d'Ariane">
      <a {...link(() => onView({ tab: "ingredients" }))}>L'encyclopédie</a> /{" "}
      <a {...link(() => onView({ tab }))}>{tab === "ingredients" ? "Ingrédients" : "Ustensiles"}</a>{" "}
      / <span lang={lang}>{name}</span>
    </nav>
  );
}

/* ===== Index ============================================================ */

function EncyclopediaIndex({
  tab,
  onView,
}: {
  tab: EncyclopediaTab;
  onView: (v: EncyclopediaView) => void;
}) {
  const [picked, setPicked] = useState<string[]>([]);
  const toggle = (id: string) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  useEffect(() => setPicked([]), [tab]);

  const categories =
    tab === "ingredients"
      ? (Object.entries(INGREDIENT_CATEGORIES) as Array<[IngredientCategory, string]>).map(
          ([id, label]) => ({ id, label }),
        )
      : [...new Map(utensilSheets.map((u) => [u.category, u.categoryLabel]))].map(
          ([id, label]) => ({ id, label }),
        );
  const keep = (category: string) => picked.length === 0 || picked.includes(category);

  return (
    <>
      <header className={s.pageHead}>
        <h1 className={s.h1Page}>L'encyclopédie</h1>
        <p className={s.lead}>
          Ce que les recettes du carnet demandent, vu de près : d'où ça vient, comment on s'en sert,
          où le trouver.
        </p>
      </header>
      <Tabs tab={tab} onView={onView} />
      <FilterChips
        label={tab === "ingredients" ? "Famille" : "Usage"}
        options={categories}
        selected={picked}
        onToggle={toggle}
        style={{ marginBottom: 24 }}
      />
      <div className={s.encyclopediaGrid}>
        {tab === "ingredients"
          ? ingredientSheets
              .filter((i) => keep(i.category))
              .map((i) => (
                <EncyclopediaEntry
                  key={i.ref}
                  name={i.name}
                  lang={i.lang}
                  eyebrow={i.familyLabel ?? INGREDIENT_CATEGORIES[i.category]}
                  sub={i.botany ? <i>{i.botany.species}</i> : pantry[i.ref]?.name}
                  image={i.drawing.src}
                  imageNote={i.name}
                  onOpen={() => onView({ tab, item: i.ref })}
                />
              ))
          : utensilSheets
              .filter((u) => keep(u.category))
              .map((u) => (
                <EncyclopediaEntry
                  key={u.id}
                  name={u.name}
                  lang={u.lang}
                  eyebrow={u.categoryLabel}
                  sub={u.region}
                  image={u.sketch.src}
                  imageNote={u.name}
                  onOpen={() => onView({ tab, item: u.id })}
                />
              ))}
      </div>
    </>
  );
}

/** A tile of the encyclopedia: the drawing, cropped, and what to call it. Also used by the search. */
export function EncyclopediaEntry({
  name,
  lang,
  eyebrow,
  sub,
  image,
  imageNote,
  onOpen,
}: {
  name: string;
  lang?: string;
  eyebrow: string;
  sub?: ReactNode;
  image?: string;
  imageNote: string;
  onOpen: () => void;
}) {
  return (
    <button type="button" className={s.encyclopediaEntry} onClick={onOpen}>
      <span className={s.encyclopediaThumb}>
        {image ? (
          <img src={image} alt="" />
        ) : (
          <span className={s.encyclopediaPh}>[croquis : {imageNote}]</span>
        )}
      </span>
      <span className={s.encyclopediaEyebrow}>{eyebrow}</span>
      <span className={s.encyclopediaName} lang={lang}>
        {name}
      </span>
      {sub && <span className={s.encyclopediaSub}>{sub}</span>}
    </button>
  );
}

/* ===== Sheets: shared blocks ============================================ */

function SheetHead({
  eyebrow,
  name,
  lang,
  lede,
}: {
  eyebrow: string;
  name: string;
  lang?: string;
  lede: string;
}) {
  return (
    <header className={s.sheetHead}>
      <p className={s.sheetEyebrow}>{eyebrow}</p>
      <h1 className={s.h1Page} lang={lang}>
        {name}
      </h1>
      <p className={s.sheetLede}>{lede}</p>
    </header>
  );
}

/** A field-note section: a title, then printed field / value pairs. */
function Facts({ title, rows }: { title: string; rows: Array<[string, ReactNode]> }) {
  return (
    <section className={s.facts}>
      <h2 className={s.factsTitle}>{title}</h2>
      <dl className={s.kv}>
        {rows.map(([dt, dd]) => (
          <div key={dt} className={s.kvRow}>
            <dt>{dt}</dt>
            <dd>{dd}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Names({ names }: { names: EncyclopediaName[] }) {
  return (
    <ul className={s.names}>
      {names.map((n) => (
        <li key={`${n.name}${n.where}`}>
          <b lang={n.lang}>{n.name}</b>
          {(n.where || n.gloss) && <span> {[n.where, n.gloss].filter(Boolean).join(", ")}</span>}
        </li>
      ))}
    </ul>
  );
}

function Geography({ sheet }: { sheet: IngredientSheet | UtensilSheet }) {
  return (
    <section className={s.facts}>
      <h2 className={s.factsTitle}>Géographie</h2>
      <RangeMap areas={sheet.areas} frame={sheet.frame} seed={sheet.name} />
    </section>
  );
}

/** « Dans le carnet »: the recipes that call for it — stacked in a column, a carousel on a phone. */
function UsedIn({
  mentions,
  name,
  of,
  openRecipe,
  openSearch,
}: {
  mentions: EncyclopediaMention[];
  name: string;
  /** « du ngò gai », « un huad » — what the see-all link says */
  of: string;
  openRecipe: () => void;
  openSearch: (query: string) => void;
}) {
  const wide = useMedia("(min-width: 768px)");
  const found = mentions
    .map((m) => ({ m, r: recipes.find((r) => r.id === m.id) }))
    .filter((x): x is { m: EncyclopediaMention; r: (typeof recipes)[number] } => !!x.r);
  if (found.length === 0) return null;
  return (
    <section className={s.usedIn} aria-labelledby="used-in">
      <p className={s.usedInLabel} id="used-in">
        Dans le carnet
      </p>
      <Carousel
        label={`Recettes avec ${of}`}
        stacked={wide}
        prevLabel="Recette précédente"
        nextLabel="Recette suivante"
        position={(i, n) => `Recette ${i} sur ${n}`}
      >
        {found.slice(0, MENTIONS_SHOWN).map(({ m, r }) => (
          <RecipeMention
            key={r.id}
            title={r.title}
            lang={r.lang}
            country={r.country}
            note={m.role}
            image={RECIPE_PHOTOS[r.id]}
            imageNote={r.sketch}
            onClick={openRecipe}
          />
        ))}
      </Carousel>
      <a className={s.seeAll} {...link(() => openSearch(name))}>
        {found.length > 1
          ? `Voir les ${found.length} recettes avec ${of}`
          : `Chercher d'autres recettes avec ${of}`}
        <Icon icon={ArrowRight} size={17} />
      </a>
    </section>
  );
}

/* ===== Ingredient sheet ================================================= */

function IngredientPage({
  sheet,
  onView,
  openRecipe,
  openSearch,
  onAddToBasket,
}: {
  sheet: IngredientSheet;
  onView: (v: EncyclopediaView) => void;
  openRecipe: () => void;
  openSearch: (query: string) => void;
  onAddToBasket: (items: Ingredient[], servings: number, baseServings: number) => void;
}) {
  const plant = sheet.nature === "plant" && sheet.botany;
  // A sheet that cites another one gives a quick look at it before sending the reader there.
  const nav: PeekNav = { openEncyclopedia: onView, openRecipe };
  return (
    <>
      <Tabs tab="ingredients" onView={onView} />
      <Crumbs tab="ingredients" name={sheet.name} lang={sheet.lang} onView={onView} />
      <SheetHead
        eyebrow={[INGREDIENT_CATEGORIES[sheet.category].replace(/s$/, ""), sheet.familyLabel]
          .filter(Boolean)
          .join(" · ")}
        name={sheet.name}
        lang={sheet.lang}
        lede={sheet.lede}
      />
      <div className={s.sheetGrid}>
        <div className={s.sheetObject}>
          <Photo
            image={sheet.drawing.src}
            alt={sheet.drawing.alt}
            width={440}
            imageNote={sheet.name}
          />
          <CatalogCard
            reference={`n° ${sheet.record.number}`}
            rows={[
              ...(sheet.botany
                ? [
                    { label: "Famille", value: sheet.botany.family },
                    {
                      label: "Det.",
                      value: `${sheet.botany.species} ${sheet.botany.authority}`,
                      latin: true,
                    },
                  ]
                : []),
              { label: "Nom local", value: sheet.names[0]?.name ?? sheet.name, lang: sheet.lang },
              { label: "Lieu", value: sheet.record.place },
              { label: "Date", value: sheet.record.date },
            ]}
          />
        </div>
        <div className={s.sheetNotes}>
          {plant && sheet.botany ? (
            <Facts
              title="Botanique"
              rows={[
                ["Espèce", <i key="sp">{sheet.botany.species}</i>],
                ["Port", sheet.botany.habit],
                ["On mange", sheet.botany.part],
                ["Ses noms", <Names key="n" names={sheet.names} />],
              ]}
            />
          ) : (
            <Facts
              title="Origine et fabrication"
              rows={[
                ["Fabrication", sheet.making],
                ["Ses noms", <Names key="n" names={sheet.names} />],
              ]}
            />
          )}
          <Geography sheet={sheet} />
          <Facts
            title="En cuisine"
            rows={[
              ["Saveur", sheet.taste],
              ["Usages", linked(sheet.uses, nav)],
              ...(sheet.substitute
                ? ([["Si tu n'en as pas", linked(sheet.substitute, nav)]] as Array<
                    [string, ReactNode]
                  >)
                : []),
            ]}
          />
          <Facts
            title="En pratique"
            rows={[
              ["Saison", sheet.season],
              ["Choisir", sheet.choose],
              ["Conserver", sheet.keep],
            ]}
          />
        </div>
      </div>

      <div className={s.sheetRow}>
        <StoryCard
          title={sheet.note.title}
          place={sheet.note.signature}
          icon={<Icon icon={Pencil} size={22} />}
          attach="tape"
          tilt={-1.2}
        >
          {sheet.note.text}
        </StoryCard>
        <UsedIn
          mentions={sheet.recipes}
          name={sheet.name}
          of={sheet.of}
          openRecipe={openRecipe}
          openSearch={openSearch}
        />
      </div>

      <section className={s.buy} id="ou-le-trouver" aria-labelledby="buy-title">
        <h2 className={s.blockTitle} id="buy-title">
          Où le trouver
        </h2>
        <div className={s.buyGrid}>
          <div className={s.buyWhere}>
            <div>
              <p className={s.usedInLabel}>Sur place</p>
              <p className={s.whereText}>{sheet.buy.where}</p>
            </div>
            <AddToList sheet={sheet} onAddToBasket={onAddToBasket} />
          </div>
          <AddressBook
            offers={offersOf(sheet.slugs.fr, sheet.buy.offers)}
            linkIcon={<Icon icon={ExternalLink} size={17} />}
          />
        </div>
      </section>
    </>
  );
}

/** Adding the foodstuff to the shopping list by hand — the reader picks the amount. */
function AddToList({
  sheet,
  onAddToBasket,
}: {
  sheet: IngredientSheet;
  onAddToBasket: (items: Ingredient[], servings: number, baseServings: number) => void;
}) {
  const [qty, setQty] = useState(sheet.buy.defaultQty);
  const [unit, setUnit] = useState<Unit | "">(sheet.buy.defaultUnit);
  const [done, setDone] = useState<string>();
  const food = pantry[sheet.ref];
  const n = Math.max(1, Math.round(qty) || 1);
  // The unit agrees with the count, the way the recipe page writes it: « 1 botte », « 2 bottes ».
  // Counted by the piece, there is no unit: the option names the foodstuff instead.
  const written = (u: Unit | "") => {
    const scaled = scaleQty(n, u || undefined, 1, 1, { ...food, name: food?.name ?? sheet.name });
    return u ? scaled.unit : (scaled.name ?? sheet.name);
  };
  const id = `add-${sheet.ref}`;
  return (
    <Card className={s.addCard}>
      <form
        className={s.addForm}
        onSubmit={(e) => {
          e.preventDefault();
          onAddToBasket([{ ref: sheet.ref, qty: n, ...(unit ? { unit } : {}) }], 1, 1);
          setDone(
            unit
              ? `Ajouté : ${n} ${written(unit)} de ${sheet.name}.`
              : `Ajouté : ${n} ${written("")}.`,
          );
        }}
      >
        <h3 className={s.addTitle}>Mettre dans ta liste de courses</h3>
        <div className={s.addRow}>
          <Input
            id={`${id}-qty`}
            label="Quantité"
            type="number"
            min={1}
            step={1}
            inputMode="numeric"
            value={qty}
            onChange={(e) => {
              setQty(Number(e.target.value));
              setDone(undefined);
            }}
            style={{ flex: "1 1 90px", minWidth: 0 }}
          />
          <Select
            id={`${id}-unit`}
            label="Unité"
            value={unit}
            onChange={(e) => {
              setUnit(e.target.value as Unit | "");
              setDone(undefined);
            }}
            options={sheet.buy.units.map((u) => ({ value: u, label: written(u) }))}
            style={{ flex: "1.4 1 130px", minWidth: 0 }}
          />
        </div>
        <Button type="submit" full icon={<Icon icon={Plus} />}>
          Ajouter à ta liste
        </Button>
        <p className={s.addHint}>Elle s'additionne à ce que tes recettes y ont déjà mis.</p>
        <p className={s.addDone} aria-live="polite">
          {done}
        </p>
      </form>
    </Card>
  );
}

/* ===== Utensil sheet ==================================================== */

function UtensilPage({
  sheet,
  onView,
  openRecipe,
  openSearch,
}: {
  sheet: UtensilSheet;
  onView: (v: EncyclopediaView) => void;
  openRecipe: () => void;
  openSearch: (query: string) => void;
}) {
  return (
    <>
      <Tabs tab="utensils" onView={onView} />
      <Crumbs tab="utensils" name={sheet.name} lang={sheet.lang} onView={onView} />
      <SheetHead
        eyebrow={`${sheet.categoryLabel} · ${sheet.region}`}
        name={sheet.name}
        lang={sheet.lang}
        lede={sheet.lede}
      />
      <div className={s.sheetGrid}>
        <div className={s.sheetObject}>
          <Photo
            image={sheet.sketch.src}
            alt={sheet.sketch.alt}
            imageNote={sheet.name}
            width={480}
            attach="tape"
            attachAt="corners"
            attachFinish="kraft"
            tilt={1}
          />
          <CatalogCard
            variant="bristol"
            reference={`Objet n° ${sheet.record.number}`}
            className={s.inventoryCard}
            rows={[
              { label: "Objet", value: sheet.names.map((n) => n.name).join(", ") },
              { label: "Provenance", value: sheet.record.provenance },
              { label: "Matériaux", value: sheet.record.materials },
              { label: "Acquis le", value: sheet.record.acquired },
              { label: "État", value: sheet.record.state },
            ]}
          />
        </div>
        <div className={s.sheetNotes}>
          <Facts
            title="Histoire"
            rows={[
              ["Ses noms", <Names key="n" names={sheet.names} />],
              ["Origine", sheet.history],
            ]}
          />
          <Geography sheet={sheet} />
          <section className={s.facts}>
            <h2 className={s.factsTitle}>Le geste</h2>
            <dl className={s.kv}>
              <div className={s.kvRow}>
                <dt>Matériaux</dt>
                <dd>{sheet.materials}</dd>
              </div>
            </dl>
            <ol className={s.steps}>
              {sheet.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>
          <Facts
            title="Entretien"
            rows={[
              ["Avant", sheet.care.before],
              ["Après", sheet.care.after],
              ["Ranger", sheet.care.store],
            ]}
          />
        </div>
      </div>

      <div className={s.sheetRow}>
        <StoryCard
          title="Si tu n'en as pas"
          icon={<Icon icon={Pencil} size={22} />}
          attach="tape"
          tilt={-1.2}
          place={sheet.note?.signature}
        >
          {sheet.fallback}
        </StoryCard>
        <UsedIn
          mentions={sheet.recipes}
          name={sheet.name}
          of={sheet.of}
          openRecipe={openRecipe}
          openSearch={openSearch}
        />
      </div>

      <section className={s.buy} id="ou-le-trouver" aria-labelledby="buy-title">
        <h2 className={s.blockTitle} id="buy-title">
          Où le trouver
        </h2>
        <div className={s.buyGrid}>
          <div className={s.buyWhere}>
            <div>
              <p className={s.usedInLabel}>Sur place</p>
              <p className={s.whereText}>{sheet.buy.where}</p>
            </div>
          </div>
          <AddressBook
            offers={offersOf(sheet.slugs.fr, sheet.buy.offers)}
            linkIcon={<Icon icon={ExternalLink} size={17} />}
          />
        </div>
      </section>
    </>
  );
}
