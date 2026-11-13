import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  AddressBook,
  Button,
  Card,
  Carousel,
  CatalogCard,
  CutGauge,
  cutGaugeSize,
  FilterChips,
  Input,
  Peek,
  Photo,
  RangeMap,
  RecipeMention,
  Select,
  StoryCard,
  scaleQty,
  type Ingredient,
  type Unit,
  prefersReducedMotion,
} from "@atlas-gourmand/ui";
import {
  IconArrowDown,
  IconArrowRight,
  IconExternalLink,
  IconPencil,
  IconPlus,
} from "@tabler/icons-react";
import { Icon } from "../icons";
import phoBo from "../assets/photos/pho-bo.jpg";
import {
  ingredientSheets,
  INGREDIENT_CATEGORIES,
  offersOf,
  TECHNIQUE_FAMILIES,
  techniqueSheets,
  utensilSheets,
  type EncyclopediaMention,
  type EncyclopediaName,
  type IngredientCategory,
  type IngredientSheet,
  type TechniqueFamily,
  type TechniqueSheet,
  type UtensilSheet,
} from "./encyclopediaData";
import { pantry, recipes } from "./data";
import { linked, peekOf, type PeekNav } from "./peeks";
import { useMedia } from "./useMedia";
import s from "./site.module.css";

export type EncyclopediaTab = "ingredients" | "utensils" | "gestures";

const TAB_LABELS: Record<EncyclopediaTab, string> = {
  ingredients: "Ingrédients",
  utensils: "Ustensiles",
  gestures: "Gestes",
};

/** Where the reader is in the encyclopedia: a tab, and possibly one sheet (and a section of it). */
export interface EncyclopediaView {
  tab: EncyclopediaTab;
  /** Pantry ref, utensil id or gesture id */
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
  openRecipe: (id?: string) => void;
  openSearch: (query: string) => void;
  onAddToBasket: (items: Ingredient[], servings: number, baseServings: number) => void;
}) {
  const ingredient =
    view.tab === "ingredients" ? ingredientSheets.find((i) => i.ref === view.item) : undefined;
  const utensil =
    view.tab === "utensils" ? utensilSheets.find((u) => u.id === view.item) : undefined;
  const technique =
    view.tab === "gestures" ? techniqueSheets.find((t) => t.id === view.item) : undefined;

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
      ) : technique ? (
        <TechniquePage
          sheet={technique}
          onView={onView}
          openRecipe={openRecipe}
          openSearch={openSearch}
        />
      ) : view.tab === "gestures" ? (
        <GesturesIndex onView={onView} />
      ) : (
        <EncyclopediaIndex tab={view.tab} onView={onView} />
      )}
    </main>
  );
}

/* ===== Navigation ======================================================= */

function Tabs({ tab, onView }: { tab: EncyclopediaTab; onView: (v: EncyclopediaView) => void }) {
  return (
    <nav className={s.encyclopediaTabs} aria-label="L'encyclopédie">
      {(Object.entries(TAB_LABELS) as Array<[EncyclopediaTab, string]>).map(([id, label]) => (
        <button
          key={id}
          type="button"
          className={s.encyclopediaTab}
          aria-current={tab === id ? "page" : undefined}
          onClick={() => onView({ tab: id })}
        >
          {label}
        </button>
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
      <button type="button" className={s.crumbLink} onClick={() => onView({ tab: "ingredients" })}>
        L'encyclopédie
      </button>{" "}
      <span aria-hidden="true">/</span>{" "}
      <button type="button" className={s.crumbLink} onClick={() => onView({ tab })}>
        {TAB_LABELS[tab]}
      </button>{" "}
      <span aria-hidden="true">/</span>{" "}
      <span lang={lang} aria-current="page">
        {name}
      </span>
    </nav>
  );
}

/* ===== Index ============================================================ */

function IndexHead() {
  return (
    <header className={s.pageHead}>
      <h1 className={s.h1Page}>L'encyclopédie</h1>
      <p className={s.lead}>
        Ce que les recettes du carnet demandent, vu de près : d'où ça vient, comment on s'en sert,
        où le trouver.
      </p>
    </header>
  );
}

function EncyclopediaIndex({
  tab,
  onView,
}: {
  tab: Exclude<EncyclopediaTab, "gestures">;
  onView: (v: EncyclopediaView) => void;
}) {
  const [picked, setPicked] = useState<string[]>([]);
  const toggle = (id: string) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  // Another tab, other categories: the filter starts empty, from the same render.
  const [pickedTab, setPickedTab] = useState(tab);
  if (pickedTab !== tab) {
    setPickedTab(tab);
    setPicked([]);
  }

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
      <IndexHead />
      <Tabs tab={tab} onView={onView} />
      <FilterChips
        label={tab === "ingredients" ? "Famille" : "Usage"}
        options={categories}
        selected={picked}
        onToggle={toggle}
        style={{ marginBottom: 24 }}
      />
      {/* The tab names the grid for whoever reads by headings; the eye sees it in the tabs. */}
      <h2 className={s.srOnly}>{TAB_LABELS[tab]}</h2>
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
  which,
  openRecipe,
  openSearch,
}: {
  mentions: EncyclopediaMention[];
  name: string;
  /** « avec du ngò gai », « où l'on écume » — what the see-all link says after « recettes » */
  which: string;
  openRecipe: (id?: string) => void;
  openSearch: (query: string) => void;
}) {
  const wide = useMedia("(min-width: 768px)");
  const found = mentions
    .map((m) => ({ m, r: recipes.find((r) => r.id === m.id) }))
    .filter((x): x is { m: EncyclopediaMention; r: (typeof recipes)[number] } => !!x.r);
  if (found.length === 0) return null;
  // Each declination counts as a recipe, but the few shown come from different families:
  // never the phở bò and the phở gà side by side.
  const families = new Set<string>();
  const shown = found
    .filter(({ r }) => {
      const family = r.mother ?? r.id;
      if (families.has(family)) return false;
      families.add(family);
      return true;
    })
    .slice(0, MENTIONS_SHOWN);
  return (
    <section className={s.usedIn} aria-labelledby="used-in">
      <p className={s.usedInLabel} id="used-in">
        Dans le carnet
      </p>
      <Carousel
        label={`Recettes ${which}`}
        stacked={wide}
        prevLabel="Recette précédente"
        nextLabel="Recette suivante"
        position={(i, n) => `Recette ${i} sur ${n}`}
      >
        {shown.map(({ m, r }) => (
          <RecipeMention
            key={r.id}
            title={r.title}
            lang={r.lang}
            country={r.country}
            note={m.role}
            image={RECIPE_PHOTOS[r.id]}
            imageNote={r.sketch}
            onClick={() => openRecipe(r.id)}
          />
        ))}
      </Carousel>
      <button type="button" className={s.seeAll} onClick={() => openSearch(name)}>
        {found.length > 1
          ? `Voir les ${found.length} recettes ${which}`
          : `Chercher d'autres recettes ${which}`}
        <Icon icon={IconArrowRight} size={17} />
      </button>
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
  openRecipe: (id?: string) => void;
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
          icon={<Icon icon={IconPencil} size={22} />}
          attach="tape"
          tilt={-1.2}
        >
          {sheet.note.text}
        </StoryCard>
        <UsedIn
          mentions={sheet.recipes}
          name={sheet.name}
          which={`avec ${sheet.of}`}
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
            linkIcon={<Icon icon={IconExternalLink} size={17} />}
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
        <Button type="submit" full icon={<Icon icon={IconPlus} />}>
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
  openRecipe: (id?: string) => void;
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
          icon={<Icon icon={IconPencil} size={22} />}
          attach="tape"
          tilt={-1.2}
          place={sheet.note?.signature}
        >
          {sheet.fallback}
        </StoryCard>
        <UsedIn
          mentions={sheet.recipes}
          name={sheet.name}
          which={`avec ${sheet.of}`}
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
            linkIcon={<Icon icon={IconExternalLink} size={17} />}
          />
        </div>
      </section>
    </>
  );
}

/* ===== Gestures — the index ============================================= */

const FAMILY_ORDER = Object.keys(TECHNIQUE_FAMILIES) as TechniqueFamily[];
const sectionId = (family: TechniqueFamily) => `gestes-${family}`;

/**
 * No filter: the tab reads straight through, one section per action. The anchors only jump
 * to a section; they float once the page goes past them, the section in view filled in ink.
 */
function GesturesIndex({ onView }: { onView: (v: EncyclopediaView) => void }) {
  const anchorsRef = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState<TechniqueFamily>();
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    let frame = 0;
    const spy = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const nav = anchorsRef.current;
        if (!nav) return;
        const box = nav.getBoundingClientRect();
        const top = parseFloat(getComputedStyle(nav).top) || 0;
        setStuck(window.scrollY > 0 && box.top <= top + 0.5);
        let inView: TechniqueFamily | undefined;
        for (const family of FAMILY_ORDER) {
          const el = document.getElementById(sectionId(family));
          if (el && el.getBoundingClientRect().top <= box.bottom + 12) inView = family;
        }
        setCurrent(inView);
      });
    };
    spy();
    window.addEventListener("scroll", spy, { passive: true });
    window.addEventListener("resize", spy);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", spy);
      window.removeEventListener("resize", spy);
    };
  }, []);

  const open = (t: TechniqueSheet) => onView({ tab: "gestures", item: t.id });
  return (
    <>
      <IndexHead />
      <Tabs tab="gestures" onView={onView} />
      <nav
        ref={anchorsRef}
        className={`${s.anchors}${stuck ? ` ${s.anchorsStuck}` : ""}`}
        aria-label="Aller à une action"
      >
        {FAMILY_ORDER.map((family) => (
          <a
            key={family}
            className={s.anchor}
            href={`#${sectionId(family)}`}
            aria-current={current === family ? "location" : undefined}
            onClick={(e) => {
              e.preventDefault();
              document
                .getElementById(sectionId(family))
                ?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
            }}
          >
            {TECHNIQUE_FAMILIES[family]}
            <Icon icon={IconArrowDown} size={14} />
          </a>
        ))}
      </nav>
      {FAMILY_ORDER.map((family) => {
        const items = techniqueSheets.filter((t) => t.family === family);
        return (
          <section
            key={family}
            id={sectionId(family)}
            className={s.gestureSection}
            aria-labelledby={`${sectionId(family)}-title`}
          >
            <h2 className={s.gestureSectionTitle} id={`${sectionId(family)}-title`}>
              {TECHNIQUE_FAMILIES[family]}
              <span>{items.length}</span>
            </h2>
            {family === "cut" && <CutPlate cuts={items} onOpen={open} />}
            <TechniqueGrid items={items} onOpen={open} />
          </section>
        );
      })}
    </>
  );
}

/**
 * The cuts that have a measure, side by side, life size, on one sheet of graph paper: a piece
 * alone on its line is centered, several share the width.
 */
function CutPlate({
  cuts,
  onOpen,
}: {
  cuts: TechniqueSheet[];
  onOpen: (t: TechniqueSheet) => void;
}) {
  return (
    <div className={s.cutPlate}>
      <div className={s.cutPlateHead}>
        <h3 className={s.cutPlateTitle}>La planche des coupes</h3>
        <p className={s.cutPlateScale}>grandeur nature : un carreau, 5 mm</p>
      </div>
      <div className={`${s.cutPlateSheet} ${s.graphPaper}`}>
        {cuts.map(
          (t) =>
            t.gauge && (
              <button key={t.id} type="button" className={s.cutPiece} onClick={() => onOpen(t)}>
                <CutGauge {...t.gauge} dimensions={false} />
                <span className={s.cutPieceName}>{t.name}</span>
                <span className={s.cutPieceMeasure}>{t.record.measure}</span>
              </button>
            ),
        )}
      </div>
    </div>
  );
}

/**
 * The tiles of a section. A cut whose gauge doesn't fit one column takes two at the same
 * height — measured, not assumed: the julienne nearly always, the bevel on a phone only.
 */
function TechniqueGrid({
  items,
  onOpen,
}: {
  items: TechniqueSheet[];
  onOpen: (t: TechniqueSheet) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [column, setColumn] = useState(0);
  useLayoutEffect(() => {
    const grid = ref.current;
    if (!grid) return;
    let frame = 0;
    const measure = () => setColumn(parseFloat(getComputedStyle(grid).gridTemplateColumns) || 0);
    measure();
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    });
    observer.observe(grid);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);
  return (
    <div
      ref={ref}
      className={`${s.encyclopediaGrid} ${s.gestureGrid}`}
      style={{ "--column": `${column}px` } as CSSProperties}
    >
      {items.map((t) => {
        const wide =
          !!t.gauge &&
          column > 0 &&
          cutGaugeSize({ ...t.gauge, dimensions: false }).width > column - 8;
        return (
          <button
            key={t.id}
            type="button"
            className={`${s.encyclopediaEntry}${wide ? ` ${s.gestureWide}` : ""}`}
            onClick={() => onOpen(t)}
          >
            <span className={`${s.encyclopediaThumb}${t.gauge ? ` ${s.graphPaper}` : ""}`}>
              {t.gauge ? (
                <CutGauge {...t.gauge} dimensions={false} />
              ) : (
                <span className={s.encyclopediaPh}>[croquis : {t.name.toLowerCase()}]</span>
              )}
            </span>
            <span className={s.encyclopediaName}>{t.name}</span>
            <span className={s.encyclopediaSub} lang={t.subLang}>
              {t.sub}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ===== Gesture sheet ==================================================== */

function TechniquePage({
  sheet,
  onView,
  openRecipe,
  openSearch,
}: {
  sheet: TechniqueSheet;
  onView: (v: EncyclopediaView) => void;
  openRecipe: (id?: string) => void;
  openSearch: (query: string) => void;
}) {
  const nav: PeekNav = { openEncyclopedia: onView, openRecipe };
  const hasRecipes = sheet.recipes.some((m) => recipes.some((r) => r.id === m.id));
  return (
    <>
      <Tabs tab="gestures" onView={onView} />
      <Crumbs tab="gestures" name={sheet.name} onView={onView} />
      <SheetHead
        eyebrow={`${TECHNIQUE_FAMILIES[sheet.family]} · geste n° ${sheet.record.number}`}
        name={sheet.name}
        lede={sheet.lede}
      />
      <div className={s.sheetGrid}>
        <div className={s.sheetObject}>
          {sheet.gauge ? (
            <figure className={`${s.gaugeSheet} ${s.graphPaper}`}>
              <CutGauge {...sheet.gauge} />
              <figcaption className={s.gaugeLife}>grandeur nature · un carreau, 5 mm</figcaption>
            </figure>
          ) : (
            <Photo
              image={sheet.sketch?.src}
              alt={sheet.sketch?.alt ?? sheet.name}
              imageNote={sheet.name.toLowerCase()}
              width={480}
              attach="tape"
              attachAt="corners"
              attachFinish="kraft"
              tilt={1}
            />
          )}
          <CatalogCard
            variant="bristol"
            reference={`Geste n° ${sheet.record.number}`}
            className={s.inventoryCard}
            rows={[
              { label: "Mesure", value: sheet.record.measure },
              { label: "Outil", value: sheet.record.tool },
              { label: "Appris à", value: sheet.record.learned },
            ]}
          />
        </div>
        <div className={s.sheetNotes}>
          <section className={s.facts}>
            <h2 className={s.factsTitle}>Le geste</h2>
            <ol className={s.steps}>
              {sheet.steps.map((step) => (
                <li key={step}>{linked(step, nav)}</li>
              ))}
            </ol>
            <div className={s.trap}>
              <p className={s.usedInLabel}>Le piège</p>
              <p className={s.trapText}>{sheet.trap}</p>
            </div>
          </section>
          <section className={s.facts}>
            <h2 className={s.factsTitle}>Les outils</h2>
            <ul className={s.equipment}>
              {sheet.tools.map((tool) => {
                const peek = tool.ref ? peekOf(tool.ref, nav) : undefined;
                return (
                  <li key={tool.name}>
                    <span>{peek ? <Peek {...peek}>{tool.name}</Peek> : tool.name}</span>
                    {tool.note && <span className={s.toolNote}>{tool.note}</span>}
                  </li>
                );
              })}
            </ul>
          </section>
          {sheet.names.length > 0 && (
            <section className={s.facts}>
              <h2 className={s.factsTitle}>Ailleurs on dit</h2>
              <Names names={sheet.names} />
            </section>
          )}
        </div>
      </div>

      {(sheet.note || hasRecipes) && (
        <div className={s.sheetRow}>
          {sheet.note && (
            <StoryCard
              title={sheet.note.title}
              place={sheet.note.signature}
              icon={<Icon icon={IconPencil} size={22} />}
              attach="tape"
              tilt={-1.2}
            >
              {sheet.note.text}
            </StoryCard>
          )}
          <UsedIn
            mentions={sheet.recipes}
            name={sheet.name}
            which={sheet.which}
            openRecipe={openRecipe}
            openSearch={openSearch}
          />
        </div>
      )}
    </>
  );
}
