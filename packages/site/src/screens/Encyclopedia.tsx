import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
  Breadcrumb,
  Button,
  Card,
  Carousel,
  CatalogCard,
  CutGauge,
  cutGaugeSize,
  FilterChips,
  grammarOf,
  Input,
  langOf,
  Link,
  NativeNameText,
  Peek,
  Photo,
  prefersReducedMotion,
  RangeMap,
  RecipeMention,
  scaleQty,
  Select,
  shownNativeName,
  StoryCard,
  useBrowserLayoutEffect,
  type ImageSource,
  type Ingredient,
  type Locale,
  type NativeName,
  type Unit,
  type WorldCountry,
} from "@atlas-gourmand/ui";
import { IconArrowDown, IconArrowRight, IconPencil, IconPlus } from "@tabler/icons-react";
import { Icon } from "../icons";
import { useHrefOf } from "../frame/Header";
import type { OvenWords } from "../content/marks";
import type { EncyclopediaName, TechniqueFamily } from "../content/encyclopediaData";
import { buyAnchor, type EncyclopediaTab, type Lang, type Route } from "../paths";
import type {
  CatalogIndexData,
  EncyclopediaIndexData,
  GestureTile,
  GesturesIndexData,
  IngredientSheetData,
  SheetData,
  SheetMention,
  TechniqueSheetData,
  UtensilSheetData,
} from "../slices/encyclopedia";
import { sheetTrail } from "../slices/trail";
import { linkedWords, usePeekOf, type PeekOf, type PeekWarning } from "./peeks";
import shared from "./page.module.css";
import s from "./encyclopedia.module.css";

/*
 * « L'encyclopédie »: the index — its three tabs, the ingredients' and the utensils' tiles under
 * their filter, the gestures read straight through with the cuts' comparison plate — and the
 * three kinds of sheet. Each reads its slice (`encyclopediaIndexData`, `sheetData`) and nothing
 * else of the content; what the site doesn't have yet — the partners' address book, the
 * add-to-list form, the search link, the reader's allergy warning — comes in as optional props
 * and slots, absent ⇒ nothing drawn: the site passes none, the mockup all of them.
 */

/** The tabs, in their order — their labels are the catalog's (`tabs.<id>`). */
const TABS: readonly EncyclopediaTab[] = ["ingredients", "utensils", "gestures"];

/** A route's address in the page's language. */
function useHref(lang: Lang) {
  const hrefOf = useHrefOf();
  return (route: Route) => hrefOf(route, lang);
}

/* ===== Navigation ======================================================= */

function Tabs({ tab, lang, onSheet }: { tab: EncyclopediaTab; lang: Lang; onSheet?: boolean }) {
  const { t } = useTranslation("encyclopedia");
  const href = useHref(lang);
  return (
    <nav
      className={`${s.encyclopediaTabs}${onSheet ? ` ${s.sheetTabs}` : ""}`}
      aria-label={t("tabs.label")}
    >
      {TABS.map((id) => (
        <Link
          key={id}
          className={s.encyclopediaTab}
          aria-current={tab === id ? "page" : undefined}
          href={href({ screen: "encyclopedia", view: { tab: id } })}
        >
          {t(`tabs.${id}`)}
        </Link>
      ))}
    </nav>
  );
}

/* ===== Index ============================================================ */

export interface EncyclopediaIndexProps {
  data: EncyclopediaIndexData;
  /** What the app writes into the page for a crawler, first in its `main` */
  structuredData?: ReactNode;
}

/** A tab of the encyclopedia: its head, the tabs, then its tiles — or the gestures' sections. */
export function EncyclopediaIndex({ data, structuredData }: EncyclopediaIndexProps) {
  const { t } = useTranslation("encyclopedia");
  return (
    // `contenu`: where the skip link leads, should the page run no script.
    <main id="contenu" className={shared.container}>
      {structuredData}
      <header className={s.head}>
        <h1 className={s.h1}>{t("index.title")}</h1>
        <p className={s.lead}>{t("index.lead")}</p>
      </header>
      <Tabs tab={data.tab} lang={data.lang} />
      {data.tab === "gestures" ? <GesturesIndex data={data} /> : <CatalogIndex data={data} />}
    </main>
  );
}

function CatalogIndex({ data }: { data: CatalogIndexData }) {
  const { t } = useTranslation("encyclopedia");
  const href = useHref(data.lang);
  const { tab } = data;
  const [picked, setPicked] = useState<string[]>([]);
  const toggle = (id: string) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  // Another tab, other categories: the filter starts empty, from the same render.
  const [pickedTab, setPickedTab] = useState(tab);
  if (pickedTab !== tab) {
    setPickedTab(tab);
    setPicked([]);
  }
  const keep = (category: string) => picked.length === 0 || picked.includes(category);
  return (
    <>
      <FilterChips
        label={tab === "ingredients" ? t("index.filter.ingredients") : t("index.filter.utensils")}
        options={data.categories}
        selected={picked}
        onToggle={toggle}
        style={{ marginBottom: 24 }}
      />
      {/* The tab names the grid for whoever reads by headings; the eye sees it in the tabs. */}
      <h2 className={shared.srOnly}>{t(`tabs.${tab}`)}</h2>
      <div className={s.encyclopediaGrid}>
        {data.tiles
          .filter((tile) => keep(tile.category))
          .map((tile) => (
            <EncyclopediaEntry
              key={tile.id}
              name={tile.name}
              lang={tile.lang}
              native={tile.native}
              eyebrow={tile.eyebrow}
              sub={tile.latin ? <i translate="no">{tile.sub}</i> : tile.sub}
              image={tile.image}
              imageNote={tile.name}
              imageAlt={tile.imageAlt}
              href={href({ screen: "encyclopedia", view: { tab, item: tile.id } })}
            />
          ))}
      </div>
    </>
  );
}

/** How wide a tile's picture is drawn: measured where the browser can, else a tile's width. */
const TILE_SIZES = "auto, (max-width: 480px) 50vw, 240px";

export interface EncyclopediaEntryProps {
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
}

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
}: EncyclopediaEntryProps) {
  const { t } = useTranslation("encyclopedia");
  const picture = typeof image === "string" ? { src: image } : image;
  return (
    <Link className={s.encyclopediaEntry} href={href}>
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
    </Link>
  );
}

/* ===== Gestures — the index ============================================= */

const sectionId = (family: TechniqueFamily) => `gestes-${family}`;

/**
 * No filter: the tab reads straight through, one section per action. The anchors only jump
 * to a section; they float once the page goes past them, the section in view filled in ink.
 */
function GesturesIndex({ data }: { data: GesturesIndexData }) {
  const { t } = useTranslation("encyclopedia");
  const href = useHref(data.lang);
  const anchorsRef = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState<TechniqueFamily>();
  const [stuck, setStuck] = useState(false);
  const families = data.families.map((f) => f.id).join(" ");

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
        for (const family of families.split(" ") as TechniqueFamily[]) {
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
  }, [families]);

  const sheetHref = (sheet: GestureTile) =>
    href({ screen: "encyclopedia", view: { tab: "gestures", item: sheet.id } });
  return (
    <>
      <nav
        ref={anchorsRef}
        className={`${s.anchors}${stuck ? ` ${s.anchorsStuck}` : ""}`}
        aria-label={t("gestures.anchors")}
      >
        {data.families.map((family) => (
          <a
            key={family.id}
            className={s.anchor}
            href={`#${sectionId(family.id)}`}
            aria-current={current === family.id ? "location" : undefined}
            onClick={(e) => {
              e.preventDefault();
              document
                .getElementById(sectionId(family.id))
                ?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
            }}
          >
            {family.label}
            <Icon icon={IconArrowDown} size={14} />
          </a>
        ))}
      </nav>
      {data.families.map((family) => (
        <section
          key={family.id}
          id={sectionId(family.id)}
          className={s.gestureSection}
          aria-labelledby={`${sectionId(family.id)}-title`}
        >
          <h2 className={s.gestureSectionTitle} id={`${sectionId(family.id)}-title`}>
            {family.label}
            <span>{family.sheets.length}</span>
          </h2>
          {family.id === "cut" && <CutPlate cuts={family.sheets} href={sheetHref} />}
          <GestureTiles items={family.sheets} href={sheetHref} locale={data.locale} />
        </section>
      ))}
    </>
  );
}

/**
 * The cuts that have a measure, side by side, life size, on one sheet of graph paper: a piece
 * alone on its line is centered, several share the width.
 */
function CutPlate({ cuts, href }: { cuts: GestureTile[]; href: (sheet: GestureTile) => string }) {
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
              <Link key={sheet.id} className={s.cutPiece} href={href(sheet)}>
                <CutGauge {...sheet.gauge} dimensions={false} />
                <span className={s.cutPieceName}>{sheet.name}</span>
                <span className={s.cutPieceMeasure}>{sheet.measure}</span>
              </Link>
            ),
        )}
      </div>
    </div>
  );
}

/**
 * Gestures' tiles, as their tab draws them — a section's, or those the search's words bring up. A
 * cut whose gauge doesn't fit one column takes two at the same height — measured, not assumed:
 * the julienne nearly always, the bevel on a phone only.
 */
export function GestureTiles({
  items,
  href,
  locale,
}: {
  items: GestureTile[];
  href: (sheet: GestureTile) => string;
  locale: Locale;
}) {
  const { t } = useTranslation("encyclopedia");
  const grammar = grammarOf(locale);
  const lang = langOf(locale);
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
          <Link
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
          </Link>
        );
      })}
    </div>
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
      <h1 className={s.h1} lang={lang}>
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
          <b lang={n.lang} translate="no">
            {n.name}
          </b>
          {(n.where || n.gloss) && <span> {[n.where, n.gloss].filter(Boolean).join(", ")}</span>}
        </li>
      ))}
    </ul>
  );
}

/** The sheet's range, washed on the map — seeded by the sheet's key, the same paper in every language. */
function Geography({
  sheet,
  seed,
  outlines,
}: {
  sheet: IngredientSheetData["sheet"] | UtensilSheetData["sheet"];
  seed: string;
  outlines?: EncyclopediaSheetProps["outlines"];
}) {
  const { t } = useTranslation("encyclopedia");
  return (
    <section className={s.facts}>
      <h2 className={s.factsTitle}>{t("sheet.geography")}</h2>
      <RangeMap areas={sheet.areas} frame={sheet.frame} seed={seed} outlines={outlines} />
    </section>
  );
}

/**
 * What « Dans le carnet » is about, as its sentences write it: a thing named with its article
 * (`of` — « du ngò gai », “a huad”), or a gesture's own words (`which` — « où l'on écume »).
 */
type UsedInSubject = { of: string } | { which: string };

/**
 * « Dans le carnet »: the recipes that call for it — stacked in a column, a carousel on a phone.
 * Both are drawn and the stylesheet shows the one its width calls for (#130): a prerendered page
 * has no viewport, so its HTML is right at every width and nothing moves once hydrated. A width
 * query on the carousel couldn't choose: the column sits in a narrower box than the phone's strip.
 */
function UsedIn({
  data,
  subject,
  seeAllHref,
}: {
  data: SheetData;
  subject: UsedInSubject;
  seeAllHref?: string;
}) {
  const { t } = useTranslation("encyclopedia");
  const href = useHref(data.lang);
  const { mentions, mentionCount } = data;
  if (mentions.length === 0) return null;
  // Whole sentences: the thing's words are content, slotted into the language's own sentence.
  const list =
    "of" in subject
      ? t("usedIn.listWith", { of: subject.of })
      : t("usedIn.list", { which: subject.which });
  const seeAll =
    "of" in subject
      ? t("usedIn.seeAllWith", { count: mentionCount, of: subject.of })
      : t("usedIn.seeAll", { count: mentionCount, which: subject.which });
  const cards = mentions.map((m: SheetMention) => (
    <RecipeMention
      key={m.id}
      title={m.title}
      lang={m.lang}
      native={m.native}
      country={m.country}
      note={m.role}
      image={m.image}
      imageAlt={m.imageAlt}
      imageNote={m.imageNote}
      href={href({ screen: "recipe", id: m.id })}
    />
  ));
  return (
    <section className={s.usedIn} aria-labelledby="used-in">
      <p className={s.usedInLabel} id="used-in">
        {t("usedIn.label")}
      </p>
      {[false, true].map((stacked) => (
        <div key={String(stacked)} className={stacked ? s.usedInColumn : s.usedInStrip}>
          <Carousel
            label={list}
            stacked={stacked}
            prevLabel={t("usedIn.previous")}
            nextLabel={t("usedIn.next")}
            position={(current, total) => t("usedIn.position", { current, total })}
          >
            {cards}
          </Carousel>
        </div>
      ))}
      {seeAllHref && (
        <Link className={s.seeAll} href={seeAllHref}>
          {seeAll}
          <Icon icon={IconArrowRight} size={17} />
        </Link>
      )}
    </section>
  );
}

/** « Où le trouver »: where to find it with no link, then what the app adds (its form, its offers). */
function Buy({
  where,
  lang,
  offers,
  children,
}: {
  where: string;
  lang: Lang;
  offers?: ReactNode;
  children?: ReactNode;
}) {
  const { t } = useTranslation("encyclopedia");
  return (
    <section className={s.buy} id={buyAnchor(lang)} aria-labelledby="buy-title">
      <h2 className={shared.blockTitle} id="buy-title">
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

/** The explorer's note, taped beside « Dans le carnet ». */
function Note({ title, text, seed }: { title: string; text: string; seed: string }) {
  return (
    <StoryCard
      title={title}
      icon={<Icon icon={IconPencil} size={22} />}
      attach="tape"
      tilt={-1.2}
      seed={seed}
    >
      {text}
    </StoryCard>
  );
}

/* ===== A sheet ========================================================== */

export interface EncyclopediaSheetProps {
  data: SheetData;
  /** One of the reader's allergens in the foodstuff, said first under its head — an ingredient's */
  warning?: ReactNode;
  /** What the reader's profile adds to a preview's card */
  peekWarning?: PeekWarning;
  /** How the oven temperatures of its texts read — the journal's own when absent */
  ovenWords?: OvenWords;
  /** The form that adds the foodstuff to the shopping list, under « Où le trouver » */
  addToList?: ReactNode;
  /** The partners' offers, beside « Où le trouver » */
  addressBook?: ReactNode;
  /**
   * The search for the sheet's name (`data.seeAll`, `?q=`), after « Dans le carnet »: « Voir les
   * N recettes », N what that search lists (`data.mentionCount`) — absent, no link
   */
  seeAllHref?: string;
  /** What the app writes into the page for a crawler, first in its `main` */
  structuredData?: ReactNode;
  /**
   * The outlines its geography draws (`rangeMapOutlines` for the sheet's areas, from
   * `@atlas-gourmand/ui/world-map`), carried by the page — absent, the registry's
   */
  outlines?: Readonly<Record<string, WorldCountry>>;
}

/** What a sheet's kind draws, with what the page shares. */
interface SheetBodyProps<D extends SheetData> extends Omit<EncyclopediaSheetProps, "data"> {
  data: D;
  peekOf: PeekOf;
  linked: (text: string) => ReactNode;
}

/** A sheet of the encyclopedia: its tabs, its trail, its head, then what its kind draws. */
export function EncyclopediaSheet(props: EncyclopediaSheetProps) {
  const { data, peekWarning, ovenWords, structuredData } = props;
  const href = useHref(data.lang);
  const peekOf = usePeekOf(data.peeks, data.lang, peekWarning);
  const linked = (text: string) => linkedWords(text, peekOf, ovenWords);
  const body = { ...props, peekOf, linked };
  return (
    // `contenu`: where the skip link leads, should the page run no script.
    <main id="contenu" className={shared.container}>
      {structuredData}
      <Tabs tab={data.tab} lang={data.lang} onSheet />
      <Breadcrumb
        className={shared.crumbs}
        items={sheetTrail(data).map((step) => ({
          label: step.label,
          lang: step.lang,
          href: step.route && href(step.route),
        }))}
      />
      {data.tab === "ingredients" ? (
        <IngredientBody {...body} data={data} />
      ) : data.tab === "utensils" ? (
        <UtensilBody {...body} data={data} />
      ) : (
        <TechniqueBody {...body} data={data} />
      )}
    </main>
  );
}

function IngredientBody({
  data,
  outlines,
  warning,
  addToList,
  addressBook,
  seeAllHref,
  linked,
}: SheetBodyProps<IngredientSheetData>) {
  const { t } = useTranslation("encyclopedia");
  const { sheet } = data;
  const plant = sheet.nature === "plant" && sheet.botany;
  return (
    <>
      <SheetHead
        eyebrow={[data.category, sheet.familyLabel].filter(Boolean).join(" · ")}
        name={sheet.name}
        lang={sheet.lang}
        native={data.native}
        lede={sheet.lede}
      />
      {/* One of the reader's allergens: said before anything else on the sheet, in red. */}
      {warning}
      <div className={s.sheetGrid}>
        <div className={s.sheetObject}>
          <Photo
            image={sheet.drawing.src}
            alt={sheet.drawing.alt}
            width={440}
            imageNote={sheet.name}
            seed={sheet.ref}
            priority
          />
          <CatalogCard
            reference={t("ingredient.reference", { number: sheet.record.number })}
            seed={sheet.ref}
            rows={[
              ...(sheet.botany
                ? [
                    {
                      label: t("ingredient.record.family"),
                      value: sheet.botany.family,
                      name: true,
                    },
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
                lang: sheet.names[0]?.lang ?? sheet.lang,
                name: true,
              },
            ]}
          />
        </div>
        <div className={s.sheetNotes}>
          {plant && sheet.botany ? (
            <Facts
              title={t("ingredient.botany.title")}
              rows={[
                [
                  t("ingredient.botany.species"),
                  <i key="sp" translate="no">
                    {sheet.botany.species}
                  </i>,
                ],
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
          <Geography sheet={sheet} seed={sheet.ref} outlines={outlines} />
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

      {(sheet.note || data.mentions.length > 0) && (
        <div className={s.sheetRow}>
          {sheet.note && <Note {...sheet.note} seed={sheet.ref} />}
          <UsedIn data={data} subject={{ of: sheet.of }} seeAllHref={seeAllHref} />
        </div>
      )}

      <Buy where={sheet.buy.where} lang={data.lang} offers={addressBook}>
        {addToList}
      </Buy>
    </>
  );
}

function UtensilBody({
  data,
  outlines,
  addressBook,
  seeAllHref,
  linked,
}: SheetBodyProps<UtensilSheetData>) {
  const { t } = useTranslation("encyclopedia");
  const { sheet } = data;
  return (
    <>
      <SheetHead
        eyebrow={`${sheet.categoryLabel} · ${sheet.region}`}
        name={sheet.name}
        lang={sheet.lang}
        native={data.native}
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
            priority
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
                name: true,
              },
              { label: t("utensil.record.materials"), value: sheet.record.materials },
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
          <Geography sheet={sheet} seed={sheet.id} outlines={outlines} />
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
                <li key={step}>{linked(step)}</li>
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
        <Note title={t("utensil.fallback")} text={sheet.fallback} seed={sheet.id} />
        <UsedIn data={data} subject={{ of: sheet.of }} seeAllHref={seeAllHref} />
      </div>

      <Buy where={sheet.buy.where} lang={data.lang} offers={addressBook} />
    </>
  );
}

function TechniqueBody({ data, seeAllHref, peekOf, linked }: SheetBodyProps<TechniqueSheetData>) {
  const { t } = useTranslation("encyclopedia");
  const { sheet } = data;
  return (
    <>
      <SheetHead
        eyebrow={t("technique.eyebrow", { family: data.family, number: sheet.record.number })}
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
              imageNote={sheet.name.toLocaleLowerCase(data.lang)}
              seed={sheet.id}
              width={480}
              priority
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
            <ul className={shared.equipment}>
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

      {(sheet.note || data.mentions.length > 0) && (
        <div className={s.sheetRow}>
          {sheet.note && <Note {...sheet.note} seed={sheet.id} />}
          <UsedIn data={data} subject={{ which: sheet.which }} seeAllHref={seeAllHref} />
        </div>
      )}
    </>
  );
}

export interface AddToListProps {
  /** The ingredient's sheet: its units, the amount it opens on, the foodstuff's words */
  data: IngredientSheetData;
  /** The amount picked, as a line to pour at servings 1/1 — it sums with the rest */
  onAdd: (items: Ingredient[]) => void;
}

/**
 * Adding the foodstuff to the shopping list by hand, under « Où le trouver »: the reader picks the
 * quantity and the unit, agreed as the recipe page writes them (« 1 botte », « 2 bottes »).
 */
export function AddToList({ data, onAdd }: AddToListProps) {
  const { t } = useTranslation("encyclopedia");
  const grammar = grammarOf(data.locale);
  const { sheet } = data;
  const [qty, setQty] = useState(sheet.buy.defaultQty);
  const [unit, setUnit] = useState<Unit | "">(sheet.buy.defaultUnit);
  const [done, setDone] = useState<string>();
  const n = Math.max(1, Math.round(qty) || 1);
  // The unit agrees with the count; counted by the piece, there is no unit: the option names the
  // foodstuff instead.
  const written = (u: Unit | "") => {
    const scaled = scaleQty(
      n,
      u || undefined,
      1,
      1,
      { ...data.food, name: data.food?.name ?? sheet.name },
      grammar,
    );
    return u ? scaled.unit : (scaled.name ?? sheet.name);
  };
  const id = `add-${sheet.ref}`;
  return (
    <Card>
      <form
        className={s.addForm}
        onSubmit={(e) => {
          e.preventDefault();
          onAdd([{ ref: sheet.ref, qty: n, ...(unit ? { unit } : {}) }]);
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
