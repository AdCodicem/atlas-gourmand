import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
  AddressBook,
  Breadcrumb,
  Button,
  Card,
  Carousel,
  CatalogCard,
  CutGauge,
  cutGaugeSize,
  FilterChips,
  Input,
  itemListJsonLd,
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
  NativeNameText,
  shownNativeName,
  type ImageSource,
  type NativeName,
} from "@atlas-gourmand/ui";
import { useBrowserLayoutEffect } from "@atlas-gourmand/ui";
import {
  IconAlertTriangle,
  IconArrowDown,
  IconArrowRight,
  IconExternalLink,
  IconPencil,
  IconPlus,
} from "@tabler/icons-react";
import { Icon } from "../icons";
import { useGrammar, useLang } from "../i18n";
import { useContent } from "./content";
import {
  offersOf,
  techniqueFamilyStructures,
  type EncyclopediaMention,
  type EncyclopediaName,
  type IngredientSheet,
  type TechniqueFamily,
  type TechniqueSheet,
  type UtensilSheet,
} from "./encyclopediaData";
import { useAllergyWarning, usePeeks } from "./peeks";
import { absolute, buyAnchor, SiteLink, useHref } from "./routes";
import { StructuredData, trailStructuredData } from "./seo";
import { useMedia } from "./useMedia";
import { SHEET_NAMES } from "./origins";
import { useDishSketch } from "./dishSketches";
import s from "./site.module.css";

export type EncyclopediaTab = "ingredients" | "utensils" | "gestures";

/** The tabs, in their order — their labels are the catalog's (`tabs.<id>`). */
const TABS: readonly EncyclopediaTab[] = ["ingredients", "utensils", "gestures"];

/** Where the reader is in the encyclopedia: a tab, and possibly one sheet (and a section of it). */
export interface EncyclopediaView {
  tab: EncyclopediaTab;
  /** Pantry ref, utensil id or gesture id */
  item?: string;
  /** Opens the sheet on its addresses — what the shopping list asks for */
  section?: "buy";
}

/** Mentions on a sheet: three at most, from indispensable to garnish. */
const MENTIONS_SHOWN = 3;

export function Encyclopedia({
  view,
  openSearch,
  onAddToBasket,
}: {
  view: EncyclopediaView;
  openSearch: (query: string) => void;
  onAddToBasket: (items: Ingredient[], servings: number, baseServings: number) => void;
}) {
  const content = useContent();
  const lang = useLang();
  const ingredient =
    view.tab === "ingredients"
      ? content.ingredientSheets.find((i) => i.ref === view.item)
      : undefined;
  const utensil =
    view.tab === "utensils" ? content.utensilSheets.find((u) => u.id === view.item) : undefined;
  const technique =
    view.tab === "gestures" ? content.techniqueSheets.find((t) => t.id === view.item) : undefined;

  // Coming from the shopping list: straight to the addresses.
  useEffect(() => {
    if (view.section === "buy") document.getElementById(buyAnchor(lang))?.scrollIntoView();
  }, [view, lang]);

  return (
    <main className={s.container}>
      {ingredient ? (
        <IngredientPage sheet={ingredient} openSearch={openSearch} onAddToBasket={onAddToBasket} />
      ) : utensil ? (
        <UtensilPage sheet={utensil} openSearch={openSearch} />
      ) : technique ? (
        <TechniquePage sheet={technique} openSearch={openSearch} />
      ) : view.tab === "gestures" ? (
        <GesturesIndex />
      ) : (
        <EncyclopediaIndex tab={view.tab} />
      )}
    </main>
  );
}

/* ===== Navigation ======================================================= */

function Tabs({ tab }: { tab: EncyclopediaTab }) {
  const { t } = useTranslation("encyclopedia");
  const href = useHref();
  return (
    <nav className={s.encyclopediaTabs} aria-label={t("tabs.label")}>
      {TABS.map((id) => (
        <SiteLink
          key={id}
          className={s.encyclopediaTab}
          aria-current={tab === id ? "page" : undefined}
          href={href({ screen: "encyclopedia", view: { tab: id } })}
        >
          {t(`tabs.${id}`)}
        </SiteLink>
      ))}
    </nav>
  );
}

/** A sheet's trail — shown, and told to search engines with the same steps. */
function Crumbs({
  tab,
  item,
  name,
  lang,
}: {
  tab: EncyclopediaTab;
  /** The sheet's key: pantry ref, utensil or gesture id */
  item: string;
  name: string;
  lang?: string;
}) {
  const { t } = useTranslation("encyclopedia");
  const href = useHref();
  const trail = [
    {
      label: t("index.title"),
      href: href({ screen: "encyclopedia", view: { tab: "ingredients" } }),
    },
    { label: t(`tabs.${tab}`), href: href({ screen: "encyclopedia", view: { tab } }) },
    { label: name, lang },
  ];
  return (
    <>
      <StructuredData
        data={trailStructuredData(trail, href({ screen: "encyclopedia", view: { tab, item } }))}
      />
      <Breadcrumb className={s.crumbs} items={trail} />
    </>
  );
}

/* ===== Index ============================================================ */

function IndexHead() {
  const { t } = useTranslation("encyclopedia");
  return (
    <header className={s.pageHead}>
      <h1 className={s.h1Page}>{t("index.title")}</h1>
      <p className={s.lead}>{t("index.lead")}</p>
    </header>
  );
}

function EncyclopediaIndex({ tab }: { tab: Exclude<EncyclopediaTab, "gestures"> }) {
  const { t } = useTranslation("encyclopedia");
  const content = useContent();
  const href = useHref();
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
      ? Object.entries(content.ingredientCategories).map(([id, label]) => ({ id, label }))
      : [...new Map(content.utensilSheets.map((u) => [u.category, u.categoryLabel]))].map(
          ([id, label]) => ({ id, label }),
        );
  const keep = (category: string) => picked.length === 0 || picked.includes(category);

  return (
    <>
      <IndexHead />
      <Tabs tab={tab} />
      <FilterChips
        label={tab === "ingredients" ? t("index.filter.ingredients") : t("index.filter.utensils")}
        options={categories}
        selected={picked}
        onToggle={toggle}
        style={{ marginBottom: 24 }}
      />
      {/* The tab names the grid for whoever reads by headings; the eye sees it in the tabs. */}
      <h2 className={s.srOnly}>{t(`tabs.${tab}`)}</h2>
      <div className={s.encyclopediaGrid}>
        {tab === "ingredients"
          ? content.ingredientSheets
              .filter((i) => keep(i.category))
              .map((i) => (
                <EncyclopediaEntry
                  key={i.ref}
                  name={i.name}
                  lang={i.lang}
                  native={SHEET_NAMES[i.ref]}
                  eyebrow={i.familyLabel ?? content.ingredientCategories[i.category]}
                  sub={i.botany ? <i>{i.botany.species}</i> : content.pantry[i.ref]?.name}
                  image={i.drawing.src}
                  imageNote={i.name}
                  imageAlt={i.drawing.alt}
                  href={href({ screen: "encyclopedia", view: { tab, item: i.ref } })}
                />
              ))
          : content.utensilSheets
              .filter((u) => keep(u.category))
              .map((u) => (
                <EncyclopediaEntry
                  key={u.id}
                  name={u.name}
                  lang={u.lang}
                  native={SHEET_NAMES[u.id]}
                  eyebrow={u.categoryLabel}
                  sub={u.region}
                  image={u.sketch.src}
                  imageNote={u.name}
                  imageAlt={u.sketch.alt}
                  href={href({ screen: "encyclopedia", view: { tab, item: u.id } })}
                />
              ))}
      </div>
    </>
  );
}

/** How wide a tile's picture is drawn: measured where the browser can, else a tile's width. */
const TILE_SIZES = "auto, (max-width: 480px) 50vw, 240px";

/** A tile of the encyclopedia: the drawing, cropped, and what to call it. Also used by the search. */
export function EncyclopediaEntry({
  name,
  lang,
  native,
  eyebrow,
  sub,
  image,
  imageAlt,
  imageNote,
  href,
}: {
  name: string;
  lang?: string;
  /** The thing's own name, under the reader's when they differ (« ngò gai », « ครก · khrok ») */
  native?: NativeName;
  eyebrow: string;
  sub?: ReactNode;
  image?: ImageSource;
  /** What the picture shows — the plate's notes, read nowhere else */
  imageAlt?: string;
  imageNote: string;
  /** The sheet's page */
  href: string;
}) {
  const { t } = useTranslation("encyclopedia");
  const picture = typeof image === "string" ? { src: image } : image;
  return (
    <SiteLink className={s.encyclopediaEntry} href={href}>
      <span className={s.encyclopediaThumb}>
        {picture ? (
          <img
            src={picture.src}
            srcSet={picture.srcSet}
            sizes={picture.srcSet ? TILE_SIZES : undefined}
            alt={imageAlt ?? ""}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <span className={s.encyclopediaPh} aria-hidden="true">
            {t("sketch", { subject: imageNote })}
          </span>
        )}
      </span>
      <span className={s.encyclopediaEyebrow}>{eyebrow}</span>
      <span className={s.encyclopediaName} lang={lang}>
        {name}
      </span>
      {shownNativeName(name, native) && (
        <span className={s.encyclopediaNative}>
          <NativeNameText native={native!} />
        </span>
      )}
      {sub && <span className={s.encyclopediaSub}>{sub}</span>}
    </SiteLink>
  );
}

/* ===== Sheets: shared blocks ============================================ */

function SheetHead({
  eyebrow,
  name,
  lang,
  native,
  lede,
}: {
  eyebrow: string;
  name: string;
  lang?: string;
  /** The thing's own name, under the title when it differs: « ngò gai », « ครก · khrok » */
  native?: NativeName;
  lede: string;
}) {
  return (
    <header className={s.sheetHead}>
      <p className={s.sheetEyebrow}>{eyebrow}</p>
      <h1 className={s.h1Page} lang={lang}>
        {name}
      </h1>
      {shownNativeName(name, native) && (
        <p className={s.sheetNative}>
          <NativeNameText native={native!} />
        </p>
      )}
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

/** The sheet's range, washed on the map — seeded by the sheet's key, the same paper in every language. */
function Geography({ sheet, seed }: { sheet: IngredientSheet | UtensilSheet; seed: string }) {
  const { t } = useTranslation("encyclopedia");
  return (
    <section className={s.facts}>
      <h2 className={s.factsTitle}>{t("sheet.geography")}</h2>
      <RangeMap areas={sheet.areas} frame={sheet.frame} seed={seed} />
    </section>
  );
}

/**
 * What « Dans le carnet » is about, as its sentences write it: a thing named with its article
 * (`of` — « du ngò gai », “a huad”), or a gesture's own words (`which` — « où l'on écume »).
 */
type UsedInSubject = { of: string } | { which: string };

/** « Dans le carnet »: the recipes that call for it — stacked in a column, a carousel on a phone. */
function UsedIn({
  mentions,
  name,
  subject,
  openSearch,
}: {
  mentions: EncyclopediaMention[];
  name: string;
  subject: UsedInSubject;
  openSearch: (query: string) => void;
}) {
  const { t } = useTranslation("encyclopedia");
  const content = useContent();
  const sketchOf = useDishSketch();
  const href = useHref();
  const wide = useMedia("(min-width: 768px)");
  const found = mentions
    .map((m) => ({ m, r: content.recipes.find((r) => r.id === m.id) }))
    .filter((x): x is { m: EncyclopediaMention; r: (typeof content.recipes)[number] } => !!x.r);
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
  // Whole sentences: the thing's words are content, slotted into the language's own sentence.
  const list =
    "of" in subject
      ? t("usedIn.listWith", { of: subject.of })
      : t("usedIn.list", { which: subject.which });
  const seeAll =
    "of" in subject
      ? t("usedIn.seeAllWith", { count: found.length, of: subject.of })
      : t("usedIn.seeAll", { count: found.length, which: subject.which });
  return (
    <section className={s.usedIn} aria-labelledby="used-in">
      <StructuredData
        data={[
          itemListJsonLd(
            shown.map(({ r }) => ({ url: absolute(href({ screen: "recipe", id: r.id })) })),
            list,
          ),
        ]}
      />
      <p className={s.usedInLabel} id="used-in">
        {t("usedIn.label")}
      </p>
      <Carousel
        label={list}
        stacked={wide}
        prevLabel={t("usedIn.previous")}
        nextLabel={t("usedIn.next")}
        position={(current, total) => t("usedIn.position", { current, total })}
      >
        {shown.map(({ m, r }) => (
          <RecipeMention
            key={r.id}
            title={r.title}
            lang={r.lang}
            native={r.native}
            country={r.country}
            note={m.role}
            {...sketchOf(r.id)}
            imageNote={r.sketch}
            href={href({ screen: "recipe", id: r.id })}
          />
        ))}
      </Carousel>
      <button type="button" className={s.seeAll} onClick={() => openSearch(name)}>
        {seeAll}
        <Icon icon={IconArrowRight} size={17} />
      </button>
    </section>
  );
}

/** « Où le trouver »: where to find it with no link, then the partners' address book. */
function Buy({
  where,
  offers,
  children,
}: {
  where: string;
  offers: ReactNode;
  children?: ReactNode;
}) {
  const { t } = useTranslation("encyclopedia");
  const lang = useLang();
  return (
    <section className={s.buy} id={buyAnchor(lang)} aria-labelledby="buy-title">
      <h2 className={s.blockTitle} id="buy-title">
        {t("buy.title")}
      </h2>
      <div className={s.buyGrid}>
        <div className={s.buyWhere}>
          <div>
            <p className={s.usedInLabel}>{t("buy.where")}</p>
            <p className={s.whereText}>{where}</p>
          </div>
          {children}
        </div>
        {offers}
      </div>
    </section>
  );
}

/* ===== Ingredient sheet ================================================= */

function IngredientPage({
  sheet,
  openSearch,
  onAddToBasket,
}: {
  sheet: IngredientSheet;
  openSearch: (query: string) => void;
  onAddToBasket: (items: Ingredient[], servings: number, baseServings: number) => void;
}) {
  const { t } = useTranslation("encyclopedia");
  const content = useContent();
  const lang = useLang();
  const { linked } = usePeeks();
  const warning = useAllergyWarning()(sheet.ref);
  const plant = sheet.nature === "plant" && sheet.botany;
  // A sheet that cites another one gives a quick look at it before sending the reader there.
  return (
    <>
      <Tabs tab="ingredients" />
      <Crumbs tab="ingredients" item={sheet.ref} name={sheet.name} lang={sheet.lang} />
      <SheetHead
        eyebrow={[content.ingredientCategorySingular[sheet.category], sheet.familyLabel]
          .filter(Boolean)
          .join(" · ")}
        name={sheet.name}
        lang={sheet.lang}
        native={SHEET_NAMES[sheet.ref]}
        lede={sheet.lede}
      />
      {/* One of the reader's allergens: said before anything else on the sheet, in red. */}
      {warning && (
        <div className={`${s.dietNote} ${s.sheetAllergy}`} data-kind="allergy" role="note">
          <span className={s.dietNoteSign}>
            <Icon icon={IconAlertTriangle} />
          </span>
          <p className={s.dietNoteTitle}>{warning}</p>
        </div>
      )}
      <div className={s.sheetGrid}>
        <div className={s.sheetObject}>
          <Photo
            image={sheet.drawing.src}
            alt={sheet.drawing.alt}
            width={440}
            imageNote={sheet.name}
            seed={sheet.ref}
          />
          <CatalogCard
            reference={t("ingredient.reference", { number: sheet.record.number })}
            seed={sheet.ref}
            rows={[
              ...(sheet.botany
                ? [
                    { label: t("ingredient.record.family"), value: sheet.botany.family },
                    {
                      label: t("ingredient.record.determined"),
                      value: `${sheet.botany.species} ${sheet.botany.authority}`,
                      latin: true,
                    },
                  ]
                : []),
              {
                label: t("ingredient.record.localName"),
                value: sheet.names[0]?.name ?? sheet.name,
                lang: sheet.lang,
              },
              { label: t("ingredient.record.place"), value: sheet.record.place },
              { label: t("ingredient.record.date"), value: sheet.record.date },
            ]}
          />
        </div>
        <div className={s.sheetNotes}>
          {plant && sheet.botany ? (
            <Facts
              title={t("ingredient.botany.title")}
              rows={[
                [t("ingredient.botany.species"), <i key="sp">{sheet.botany.species}</i>],
                [t("ingredient.botany.habit"), sheet.botany.habit],
                [t("ingredient.botany.part"), sheet.botany.part],
                [t("sheet.names"), <Names key="n" names={sheet.names} />],
              ]}
            />
          ) : (
            <Facts
              title={t("ingredient.making.title")}
              rows={[
                [t("ingredient.making.making"), sheet.making],
                [t("sheet.names"), <Names key="n" names={sheet.names} />],
              ]}
            />
          )}
          <Geography sheet={sheet} seed={sheet.ref} />
          <Facts
            title={t("ingredient.kitchen.title")}
            rows={[
              [t("ingredient.kitchen.taste"), sheet.taste],
              [t("ingredient.kitchen.uses"), linked(sheet.uses)],
              ...(sheet.substitute
                ? ([[t("ingredient.kitchen.substitute"), linked(sheet.substitute)]] as Array<
                    [string, ReactNode]
                  >)
                : []),
            ]}
          />
          <Facts
            title={t("ingredient.practice.title")}
            rows={[
              [t("ingredient.practice.season"), sheet.season],
              [t("ingredient.practice.choose"), sheet.choose],
              [t("ingredient.practice.keep"), sheet.keep],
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
          seed={sheet.ref}
        >
          {sheet.note.text}
        </StoryCard>
        <UsedIn
          mentions={sheet.recipes}
          name={sheet.name}
          subject={{ of: sheet.of }}
          openSearch={openSearch}
        />
      </div>

      <Buy
        where={sheet.buy.where}
        offers={
          <AddressBook
            offers={offersOf(sheet.slugs[lang], sheet.buy.offers, content.offerKinds)}
            linkIcon={<Icon icon={IconExternalLink} size={17} />}
          />
        }
      >
        <AddToList sheet={sheet} onAddToBasket={onAddToBasket} />
      </Buy>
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
  const { t } = useTranslation("encyclopedia");
  const content = useContent();
  const grammar = useGrammar();
  const [qty, setQty] = useState(sheet.buy.defaultQty);
  const [unit, setUnit] = useState<Unit | "">(sheet.buy.defaultUnit);
  const [done, setDone] = useState<string>();
  const food = content.pantry[sheet.ref];
  const n = Math.max(1, Math.round(qty) || 1);
  // The unit agrees with the count, the way the recipe page writes it: « 1 botte », « 2 bottes ».
  // Counted by the piece, there is no unit: the option names the foodstuff instead.
  const written = (u: Unit | "") => {
    const scaled = scaleQty(
      n,
      u || undefined,
      1,
      1,
      { ...food, name: food?.name ?? sheet.name },
      grammar,
    );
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
              ? t("add.doneUnit", { qty: n, unit: written(unit), name: sheet.name })
              : t("add.donePieces", { qty: n, name: written("") }),
          );
        }}
      >
        <h3 className={s.addTitle}>{t("add.title")}</h3>
        <div className={s.addRow}>
          <Input
            id={`${id}-qty`}
            label={t("add.quantity")}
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
            label={t("add.unit")}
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
          {t("add.submit")}
        </Button>
        <p className={s.addHint}>{t("add.hint")}</p>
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
  openSearch,
}: {
  sheet: UtensilSheet;
  openSearch: (query: string) => void;
}) {
  const { t } = useTranslation("encyclopedia");
  const content = useContent();
  const lang = useLang();
  return (
    <>
      <Tabs tab="utensils" />
      <Crumbs tab="utensils" item={sheet.id} name={sheet.name} lang={sheet.lang} />
      <SheetHead
        eyebrow={`${sheet.categoryLabel} · ${sheet.region}`}
        name={sheet.name}
        lang={sheet.lang}
        native={SHEET_NAMES[sheet.id]}
        lede={sheet.lede}
      />
      <div className={s.sheetGrid}>
        <div className={s.sheetObject}>
          <Photo
            image={sheet.sketch.src}
            alt={sheet.sketch.alt}
            imageNote={sheet.name}
            seed={sheet.id}
            width={480}
            attach="tape"
            attachAt="corners"
            attachFinish="kraft"
            tilt={1}
          />
          <CatalogCard
            variant="bristol"
            reference={t("utensil.reference", { number: sheet.record.number })}
            seed={sheet.id}
            className={s.inventoryCard}
            rows={[
              {
                label: t("utensil.record.object"),
                value: sheet.names.map((n) => n.name).join(", "),
              },
              { label: t("utensil.record.provenance"), value: sheet.record.provenance },
              { label: t("utensil.record.materials"), value: sheet.record.materials },
              { label: t("utensil.record.acquired"), value: sheet.record.acquired },
              { label: t("utensil.record.state"), value: sheet.record.state },
            ]}
          />
        </div>
        <div className={s.sheetNotes}>
          <Facts
            title={t("utensil.history.title")}
            rows={[
              [t("sheet.names"), <Names key="n" names={sheet.names} />],
              [t("utensil.history.origin"), sheet.history],
            ]}
          />
          <Geography sheet={sheet} seed={sheet.id} />
          <section className={s.facts}>
            <h2 className={s.factsTitle}>{t("utensil.gesture.title")}</h2>
            <dl className={s.kv}>
              <div className={s.kvRow}>
                <dt>{t("utensil.gesture.materials")}</dt>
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
            title={t("utensil.care.title")}
            rows={[
              [t("utensil.care.before"), sheet.care.before],
              [t("utensil.care.after"), sheet.care.after],
              [t("utensil.care.store"), sheet.care.store],
            ]}
          />
        </div>
      </div>

      <div className={s.sheetRow}>
        <StoryCard
          title={t("utensil.fallback")}
          icon={<Icon icon={IconPencil} size={22} />}
          attach="tape"
          tilt={-1.2}
          place={sheet.note?.signature}
          seed={sheet.id}
        >
          {sheet.fallback}
        </StoryCard>
        <UsedIn
          mentions={sheet.recipes}
          name={sheet.name}
          subject={{ of: sheet.of }}
          openSearch={openSearch}
        />
      </div>

      <Buy
        where={sheet.buy.where}
        offers={
          <AddressBook
            offers={offersOf(sheet.slugs[lang], sheet.buy.offers, content.offerKinds)}
            linkIcon={<Icon icon={IconExternalLink} size={17} />}
          />
        }
      />
    </>
  );
}

/* ===== Gestures — the index ============================================= */

const sectionId = (family: TechniqueFamily) => `gestes-${family}`;

/**
 * No filter: the tab reads straight through, one section per action. The anchors only jump
 * to a section; they float once the page goes past them, the section in view filled in ink.
 */
function GesturesIndex() {
  const { t } = useTranslation("encyclopedia");
  const content = useContent();
  const href = useHref();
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
        for (const family of techniqueFamilyStructures) {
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

  const sheetHref = (sheet: TechniqueSheet) =>
    href({ screen: "encyclopedia", view: { tab: "gestures", item: sheet.id } });
  return (
    <>
      <IndexHead />
      <Tabs tab="gestures" />
      <nav
        ref={anchorsRef}
        className={`${s.anchors}${stuck ? ` ${s.anchorsStuck}` : ""}`}
        aria-label={t("gestures.anchors")}
      >
        {techniqueFamilyStructures.map((family) => (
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
            {content.techniqueFamilies[family]}
            <Icon icon={IconArrowDown} size={14} />
          </a>
        ))}
      </nav>
      {techniqueFamilyStructures.map((family) => {
        const items = content.techniqueSheets.filter((sheet) => sheet.family === family);
        return (
          <section
            key={family}
            id={sectionId(family)}
            className={s.gestureSection}
            aria-labelledby={`${sectionId(family)}-title`}
          >
            <h2 className={s.gestureSectionTitle} id={`${sectionId(family)}-title`}>
              {content.techniqueFamilies[family]}
              <span>{items.length}</span>
            </h2>
            {family === "cut" && <CutPlate cuts={items} href={sheetHref} />}
            <TechniqueGrid items={items} href={sheetHref} />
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
  href,
}: {
  cuts: TechniqueSheet[];
  href: (sheet: TechniqueSheet) => string;
}) {
  const { t } = useTranslation("encyclopedia");
  return (
    <div className={s.cutPlate}>
      <div className={s.cutPlateHead}>
        <h3 className={s.cutPlateTitle}>{t("gestures.plate.title")}</h3>
        <p className={s.cutPlateScale}>{t("gestures.plate.scale")}</p>
      </div>
      <div className={`${s.cutPlateSheet} ${s.graphPaper}`}>
        {cuts.map(
          (sheet) =>
            sheet.gauge && (
              <SiteLink key={sheet.id} className={s.cutPiece} href={href(sheet)}>
                <CutGauge {...sheet.gauge} dimensions={false} />
                <span className={s.cutPieceName}>{sheet.name}</span>
                <span className={s.cutPieceMeasure}>{sheet.record.measure}</span>
              </SiteLink>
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
  href,
}: {
  items: TechniqueSheet[];
  href: (sheet: TechniqueSheet) => string;
}) {
  const { t } = useTranslation("encyclopedia");
  const lang = useLang();
  const grammar = useGrammar();
  const ref = useRef<HTMLDivElement>(null);
  const [column, setColumn] = useState(0);
  useBrowserLayoutEffect(() => {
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
      {items.map((sheet) => {
        const wide =
          !!sheet.gauge &&
          column > 0 &&
          cutGaugeSize({ ...sheet.gauge, dimensions: false }, grammar).width > column - 8;
        return (
          <SiteLink
            key={sheet.id}
            className={`${s.encyclopediaEntry}${wide ? ` ${s.gestureWide}` : ""}`}
            href={href(sheet)}
          >
            <span className={`${s.encyclopediaThumb}${sheet.gauge ? ` ${s.graphPaper}` : ""}`}>
              {sheet.gauge ? (
                <CutGauge {...sheet.gauge} dimensions={false} />
              ) : (
                <span className={s.encyclopediaPh}>
                  {t("sketch", { subject: sheet.name.toLocaleLowerCase(lang) })}
                </span>
              )}
            </span>
            <span className={s.encyclopediaName}>{sheet.name}</span>
            <span className={s.encyclopediaSub} lang={sheet.subLang}>
              {sheet.sub}
            </span>
          </SiteLink>
        );
      })}
    </div>
  );
}

/* ===== Gesture sheet ==================================================== */

function TechniquePage({
  sheet,
  openSearch,
}: {
  sheet: TechniqueSheet;
  openSearch: (query: string) => void;
}) {
  const { t } = useTranslation("encyclopedia");
  const content = useContent();
  const lang = useLang();
  const { peekOf, linked } = usePeeks();
  const hasRecipes = sheet.recipes.some((m) => content.recipes.some((r) => r.id === m.id));
  return (
    <>
      <Tabs tab="gestures" />
      <Crumbs tab="gestures" item={sheet.id} name={sheet.name} />
      <SheetHead
        eyebrow={t("technique.eyebrow", {
          family: content.techniqueFamilies[sheet.family],
          number: sheet.record.number,
        })}
        name={sheet.name}
        lede={sheet.lede}
      />
      <div className={s.sheetGrid}>
        <div className={s.sheetObject}>
          {sheet.gauge ? (
            <figure className={`${s.gaugeSheet} ${s.graphPaper}`}>
              <CutGauge {...sheet.gauge} />
              <figcaption className={s.gaugeLife}>{t("technique.lifeSize")}</figcaption>
            </figure>
          ) : (
            <Photo
              image={sheet.sketch?.src}
              alt={sheet.sketch?.alt ?? sheet.name}
              imageNote={sheet.name.toLocaleLowerCase(lang)}
              seed={sheet.id}
              width={480}
              attach="tape"
              attachAt="corners"
              attachFinish="kraft"
              tilt={1}
            />
          )}
          <CatalogCard
            variant="bristol"
            reference={t("technique.reference", { number: sheet.record.number })}
            seed={sheet.id}
            className={s.inventoryCard}
            rows={[
              { label: t("technique.record.measure"), value: sheet.record.measure },
              { label: t("technique.record.tool"), value: sheet.record.tool },
              { label: t("technique.record.learned"), value: sheet.record.learned },
            ]}
          />
        </div>
        <div className={s.sheetNotes}>
          <section className={s.facts}>
            <h2 className={s.factsTitle}>{t("technique.gesture")}</h2>
            <ol className={s.steps}>
              {sheet.steps.map((step) => (
                <li key={step}>{linked(step)}</li>
              ))}
            </ol>
            <div className={s.trap}>
              <p className={s.usedInLabel}>{t("technique.trap")}</p>
              <p className={s.trapText}>{sheet.trap}</p>
            </div>
          </section>
          <section className={s.facts}>
            <h2 className={s.factsTitle}>{t("technique.tools")}</h2>
            <ul className={s.equipment}>
              {sheet.tools.map((tool) => {
                const peek = tool.ref ? peekOf(tool.ref) : undefined;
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
              <h2 className={s.factsTitle}>{t("technique.names")}</h2>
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
              seed={sheet.id}
            >
              {sheet.note.text}
            </StoryCard>
          )}
          <UsedIn
            mentions={sheet.recipes}
            name={sheet.name}
            subject={{ which: sheet.which }}
            openSearch={openSearch}
          />
        </div>
      )}
    </>
  );
}
