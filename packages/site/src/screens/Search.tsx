import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ActiveFilters,
  Button,
  Checkbox,
  clearFacets,
  countValues,
  FacetMap,
  FacetOptions,
  FacetPanel,
  FacetTree,
  Input,
  Link,
  RecipeCard,
  relaxations,
  SearchSuggestions,
  SUGGESTION_LINES,
  summarizeSuggestions,
  selectionSize,
  SortMenu,
  tally,
  TermFacet,
  toggleValue,
  treeState,
  type ActiveFilterGroup,
  type FacetOption,
  type FacetSelection,
  type FacetTreeItem,
  type TermChoice,
  type TreeNode,
} from "@atlas-gourmand/ui";
import { IconChevronDown, IconClock, IconSearch, IconVersions, IconX } from "@tabler/icons-react";
import { Trans, useTranslation } from "react-i18next";
import { Icon, type IconComponent } from "../icons";
import { useHrefOf } from "../frame/Header";
import { useSiteTranslation } from "../i18n";
import { FACET_ICONS, PlaceOutline, repeat, SIGNS } from "../signs/facetIcons";
import type { Season } from "../content/data";
import {
  formatMinutes,
  ingredientName,
  placeLabel,
  placeNote,
  placeTag,
  searchContext,
  searchLists,
  searchQuery,
  searchResults,
  suggestionGroups,
  tagLabel,
  type SearchData,
  type SearchRecipe,
  type SearchState,
} from "../search/engine";
import {
  AND_PANELS,
  EMPTY,
  PANEL_FACETS,
  panelTitle,
  type PanelId,
  type SortId,
} from "../search/model";
import { interpolate } from "../search/words";
import { EncyclopediaEntry, GestureTiles } from "./Encyclopedia";
import { useMedia } from "./useMedia";
import encyclopedia from "./encyclopedia.module.css";
import shared from "./page.module.css";
import s from "./search.module.css";

/** The sign of what each sort orders by. */
const SORT_SIGNS: Record<SortId, IconComponent> = {
  relevance: SIGNS.relevance,
  quick: SIGNS.total,
  easy: SIGNS.ease,
  cheap: SIGNS.cost,
  discovery: SIGNS.discovery,
};

export interface SearchProps {
  data: SearchData;
  /**
   * The search shown: the filters ticked, the words typed, the order, the families folded — held
   * by the app (the site's address, the mockup's `App`), which every change goes through
   */
  state: SearchState;
  onState: (change: (cur: SearchState) => SearchState) => void;
  /**
   * Whether the reader stamped a recipe — « Ton carnet »'s boxes, « Découverte » and the cards'
   * « fait ! » read it; absent (a page read before the journal), nothing is stamped
   */
  isCooked?: (id: string) => boolean;
  /**
   * The season it is where the reader cooks — « De saison maintenant » offers it; absent (a page
   * read before today's date is known), the season's panel lists the four seasons alone
   */
  season?: Season;
  /** A card's ribbon, keeping the recipe among the favorites — none when absent */
  favoriteOf?: (id: string) => { favorite?: boolean; onFavorite?: () => void };
  /** What the app writes into the page for a crawler, first in its `main` */
  structuredData?: ReactNode;
}

const NEVER = () => false;

/**
 * The faceted search: the field and its suggestions, the facets — a column from 1024, a drawer
 * below —, the active filters, the count, the sort, the sheets the words bring up and the cards,
 * a family under one card. It runs the engine over its slice (`searchData`) and reads nothing else
 * of the content; every change of the search goes through `onState`.
 */
export function Search({
  data,
  state,
  onState,
  isCooked = NEVER,
  season,
  favoriteOf,
  structuredData,
}: SearchProps) {
  const { t } = useTranslation("search");
  const { t: say } = useSiteTranslation();
  const hrefOf = useHrefOf();
  const { recipes, search } = data;
  const values = search.values;
  const lists = searchLists(data);
  const href = (route: Parameters<typeof hrefOf>[0]) => hrefOf(route, data.lang);
  const searchHref = (next: Partial<SearchState>) =>
    href({ screen: "search" }) + searchQuery({ ...state, ...next });
  const { sel, grouped } = state;
  const sort = state.sort;
  const query = state.q;
  const setSel = (change: FacetSelection | ((cur: FacetSelection) => FacetSelection)) =>
    onState((cur) => ({
      ...cur,
      sel: typeof change === "function" ? change(cur.sel) : change,
    }));
  const onQuery = (q: string) => onState((cur) => ({ ...cur, q }));
  const sayRecipes = (count: number) => t("count.recipes", { count });
  const title = (id: PanelId) => panelTitle(id, data);
  const wide = useMedia("(min-width: 1024px)");
  const [open, setOpen] = useState<PanelId[]>(["course", "time", "ingredients", "place"]);
  const [placeOpen, setPlaceOpen] = useState<string[]>(["z:southeast-asia"]);
  const [suggesting, setSuggesting] = useState(false);
  const uid = useId();
  const fieldId = `${uid}-field`;
  const listId = `${uid}-list`;
  const [drawer, setDrawer] = useState(false);

  /* ----- the reader, the facets, the query ----- */
  const ctx = useMemo(
    () => searchContext(recipes, isCooked, season ?? "winter"),
    [recipes, isCooked, season],
  );
  const { facets, q, extra: byQuery, found, families, sheets } = searchResults(data, state, ctx);
  const ingredientHits = sheets.flatMap((x) => (x.tab === "gestures" ? [] : [x]));
  const gestureHits = sheets.flatMap((x) => (x.tab === "gestures" ? [x.tile] : []));
  const n = found.length;
  const [unfolded, setUnfolded] = useState<string[]>([]);
  const count = (facet: string, values: readonly string[]) =>
    countValues(recipes, facets, sel, facet, values, byQuery);

  /* ----- changing the selection ----- */
  const toggle = (facet: string, single?: boolean) => (v: string) =>
    setSel((cur) => toggleValue(cur, facet, v, { single }));
  const clearPanel = (id: PanelId) => setSel((cur) => clearFacets(cur, ...PANEL_FACETS[id]));
  const clearAll = () => setSel(EMPTY);
  const ticked = (id: PanelId) => selectionSize(sel, PANEL_FACETS[id]);
  const pick = (fn: (cur: FacetSelection) => FacetSelection) => {
    onState((cur) => ({ ...cur, sel: fn(cur.sel), q: "" }));
    setSuggesting(false);
  };

  /* ----- a facet's values, with their counts and signs ----- */
  const options = (
    facet: string,
    list: ReadonlyArray<readonly [string, string]>,
    more: (v: string) => Partial<FacetOption> = () => ({}),
  ): FacetOption[] => {
    const c = count(
      facet,
      list.map(([v]) => v),
    );
    return list.map(([value, label]) => ({
      value,
      label,
      count: c[value],
      icon: FACET_ICONS[`${facet}:${value}`],
      ...more(value),
    }));
  };

  const placeItems = useMemo((): FacetTreeItem[] => {
    const c = countValues(recipes, facets, sel, "place", lists.placeKeys, byQuery);
    const item = (node: TreeNode): FacetTreeItem => ({
      value: node.value,
      label: placeLabel(node.value, data),
      note: placeNote(node.value, data),
      lang: node.value === "k:VN" ? "vi" : undefined,
      count: c[node.value],
      icon:
        node.value[0] === "z" || node.value[0] === "k" ? (
          <PlaceOutline id={node.value.slice(2)} />
        ) : undefined,
      children: node.children?.map(item),
    });
    return data.places.tree.map(item);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [facets, sel, q, data]);

  const panel = (id: PanelId): ReactNode => {
    switch (id) {
      case "course":
      case "spirit":
      case "protein":
      case "cooking":
      case "occasion":
      case "ahead":
        return (
          <FacetOptions
            label={title(id)}
            options={options(id, values[id])}
            selected={sel[id]}
            onToggle={toggle(id)}
            sayCount={sayRecipes}
          />
        );
      case "ease":
        return (
          <FacetOptions
            label={title(id)}
            options={options(id, values.ease, (v) => ({
              icon: undefined,
              trailing: repeat(SIGNS.ease, Number(v)),
            }))}
            selected={sel.ease}
            onToggle={toggle("ease")}
            sayCount={sayRecipes}
          />
        );
      case "cost":
        return (
          <FacetOptions
            label={title(id)}
            options={options(id, values.cost, (v) => ({
              icon: undefined,
              trailing: repeat(SIGNS.cost, Number(v)),
            }))}
            selected={sel.cost}
            onToggle={toggle("cost")}
            sayCount={sayRecipes}
          />
        );
      case "time":
        return (
          <>
            <FacetOptions
              label={title(id)}
              kind="pills"
              groups={[
                {
                  id: "total",
                  title: search.groups.total,
                  options: options("total", values.time, () => ({
                    icon: <Icon icon={SIGNS.total} />,
                  })),
                },
              ]}
              selected={sel.total}
              onToggle={toggle("total", true)}
              sayCount={sayRecipes}
            />
            <FacetOptions
              label={title(id)}
              kind="pills"
              groups={[
                {
                  id: "active",
                  title: search.groups.active,
                  hint: t("hints.active"),
                  options: options("active", values.time, () => ({
                    icon: <Icon icon={SIGNS.active} />,
                  })),
                },
              ]}
              selected={sel.active}
              onToggle={toggle("active", true)}
              sayCount={sayRecipes}
            />
          </>
        );
      case "ingredients": {
        const chosen: TermChoice[] = [
          ...sel.with.map((value) => ({ value, mode: "with" as const })),
          ...sel.without.map((value) => ({ value, mode: "without" as const })),
        ];
        return (
          <TermFacet
            label={title(id)}
            options={data.ingredients}
            chosen={chosen}
            onChange={(next) =>
              setSel((cur) => ({
                ...cur,
                with: next.filter((c) => c.mode === "with").map((c) => c.value),
                without: next.filter((c) => c.mode === "without").map((c) => c.value),
              }))
            }
            countOf={(v, mode) => count(mode, [v])[v]}
            suggestions={tally(found, (r) => r.facets.ingredients, data.lang)
              .slice(0, 10)
              .map((x) => ({
                value: x.value,
                label: ingredientName(data, x.value),
                count: x.count,
              }))}
            sayCount={sayRecipes}
          />
        );
      }
      case "place": {
        const counts = countValues(recipes, facets, sel, "place", lists.placeKeys, byQuery);
        const on = (k: string) => treeState(lists.placeIndex, sel.place, k) !== "off";
        const countries = [...new Set(recipes.map((r) => r.countryCode))].filter(
          (cc) => on(`k:${cc}`) && counts[`k:${cc}`] > 0,
        );
        // A region is pinned where its recipes are eaten, a subdivision where its first one lies.
        const pins = sel.place
          .filter((k) => counts[k] > 0 && data.places.pins[k])
          .map((k) => ({ id: k, ...data.places.pins[k] }));
        return (
          <>
            <FacetTree
              label={title(id)}
              items={placeItems}
              selected={sel.place}
              onChange={(place) => setSel((cur) => ({ ...cur, place }))}
              expanded={placeOpen}
              onExpandedChange={setPlaceOpen}
              nameOf={(it) => placeLabel(it.value, data)}
              sayCount={sayRecipes}
            />
            <FacetMap
              countries={countries}
              pins={pins}
              seed="search"
              label={
                sel.place.length
                  ? t("map.places", {
                      places: sel.place.map((k) => placeTag(k, data)).join(", "),
                    })
                  : t("map.world")
              }
            />
          </>
        );
      }
      case "diet": {
        const c = count(
          "diet",
          [...values.diet, ...values.allergy].map(([v]) => v),
        );
        const opt = ([value, label]: readonly [string, string]) => ({
          value,
          label,
          count: c[value],
          icon: FACET_ICONS[`diet:${value}`],
        });
        return (
          <FacetOptions
            label={title(id)}
            groups={[
              { id: "diet", title: search.groups.diet, options: values.diet.map(opt) },
              { id: "allergy", title: search.groups.allergy, options: values.allergy.map(opt) },
            ]}
            selected={sel.diet}
            onToggle={toggle("diet")}
            sayCount={sayRecipes}
          />
        );
      }
      case "spice":
        return (
          <FacetOptions
            label={title(id)}
            kind="pills"
            groups={[
              {
                id: "spice",
                title: search.groups.spice,
                hint: t("hints.spice"),
                options: options("spice", values.spice, (v) => ({
                  icon:
                    v === "0" ? undefined : (
                      <span className={s.flames}>{repeat(SIGNS.heat, Number(v), 14)}</span>
                    ),
                })),
              },
            ]}
            selected={sel.spice}
            onToggle={toggle("spice", true)}
            sayCount={sayRecipes}
          />
        );
      case "season": {
        const c = count("season", ["now", ...values.season.map(([v]) => v)]);
        return (
          <FacetOptions
            label={title(id)}
            groups={[
              // « De saison maintenant » only once the season is known: never in a prerender
              ...(season
                ? [
                    {
                      id: "now",
                      options: [
                        {
                          value: "now",
                          label: interpolate(search.now.withSeason, {
                            season: search.seasons[season],
                          }),
                          count: c.now,
                          icon: FACET_ICONS["season:now"],
                        },
                      ],
                    },
                  ]
                : []),
              {
                id: "seasons",
                title: search.groups.seasons,
                hint: t("hints.season"),
                options: values.season.map(([value, label]) => ({
                  value,
                  label,
                  count: c[value],
                  icon: FACET_ICONS[`season:${value}`],
                })),
              },
            ]}
            selected={sel.season}
            onToggle={toggle("season")}
            sayCount={sayRecipes}
          />
        );
      }
      case "journal":
        return (
          <FacetOptions
            label={title(id)}
            options={options("journal", values.journal, (v) =>
              v === "new" ? { hint: t("hints.journalNew") } : {},
            )}
            selected={sel.journal}
            onToggle={toggle("journal")}
            sayCount={sayRecipes}
          />
        );
    }
  };

  const panels = (
    <>
      {search.panels.map(([id, heading]) => (
        <FacetPanel
          key={id}
          title={heading}
          selected={ticked(id)}
          open={open.includes(id)}
          onOpenChange={(o) => setOpen((cur) => (o ? [...cur, id] : cur.filter((x) => x !== id)))}
          onClear={() => clearPanel(id)}
        >
          {panel(id)}
        </FacetPanel>
      ))}
    </>
  );

  /* ----- the tags above the results ----- */
  const groups: ActiveFilterGroup[] = search.panels.map(([id, heading]) => ({
    id,
    label: heading,
    join: AND_PANELS.has(id) ? ("and" as const) : ("or" as const),
    filters: PANEL_FACETS[id].flatMap((facet) =>
      sel[facet].map((v) => ({
        id: `${facet}:${v}`,
        label: tagLabel(facet, v, ctx, data),
        tone:
          facet === "with"
            ? ("with" as const)
            : facet === "without"
              ? ("without" as const)
              : undefined,
        onRemove: () => setSel((cur) => ({ ...cur, [facet]: cur[facet].filter((x) => x !== v) })),
      })),
    ),
  }));
  const active = selectionSize(sel);

  /* ----- suggestions under the field ----- */
  const suggestions = suggesting
    ? suggestionGroups({
        q,
        sel,
        facets,
        data,
        words: {
          ingredient: say("search.suggest.ingredient"),
          recipe: say("search.suggest.recipe"),
          without: say("search.suggest.without"),
          withoutLabel: (label) => say("search.suggest.withoutLabel", { label }),
        },
        href: {
          search: (next) => searchHref({ sel: next, q: "" }),
          recipe: (id) => href({ screen: "recipe", id }),
        },
        pick,
      })
    : [];

  /* ----- the phone's drawer ----- */
  const dialog = useRef<HTMLDialogElement>(null);
  // a phone turned sideways past 1024 gets the column: the drawer has no reason to stay open
  const drawerOpen = drawer && !wide;
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (drawerOpen && !d.open) d.showModal?.();
    if (!drawerOpen && d.open) d.close?.();
  }, [drawerOpen]);

  const relax =
    n === 0
      ? relaxations(recipes, facets, sel, byQuery)
          .slice(0, 3)
          .map((x) => ({ ...x, label: tagLabel(x.facet, x.value, ctx, data) }))
      : [];
  const countLine = (
    <p className={s.searchCount} aria-live="polite">
      {families.length < n
        ? t("results.grouped", {
            dishes: t("count.dishes", { count: families.length }),
            recipes: sayRecipes(n),
          })
        : n === 0
          ? t("results.none")
          : t("results.found", { count: n })}
    </p>
  );

  return (
    <main id="contenu" className={shared.container}>
      {structuredData}
      <header className={s.searchHead}>
        <h1 className={s.h1Search}>{t("title")}</h1>
        <div className={s.searchField}>
          <Input
            id={fieldId}
            icon={<Icon icon={IconSearch} />}
            placeholder={t("field.placeholder")}
            aria-label={t("field.label")}
            type="search"
            autoComplete="off"
            value={query}
            onChange={(e) => {
              onQuery(e.target.value);
              setSuggesting(true);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === "Escape") setSuggesting(false);
              else if (e.key === "ArrowDown") {
                const first = document
                  .getElementById(listId)
                  ?.querySelector<HTMLElement>(SUGGESTION_LINES);
                if (first) {
                  e.preventDefault();
                  first.focus();
                }
              }
            }}
            style={{ width: "100%" }}
          />
          {suggestions.some((g) => g.items.length) && (
            <SearchSuggestions
              id={listId}
              onBack={() => document.getElementById(fieldId)?.focus()}
              className={s.suggestPop}
              groups={suggestions}
              query={query}
              onFree={() => setSuggesting(false)}
            />
          )}
          <span className={shared.srOnly} aria-live="polite">
            {suggestions.some((g) => g.items.length)
              ? summarizeSuggestions(suggestions, data.locale)
              : ""}
          </span>
        </div>
      </header>

      <div className={s.searchBody}>
        {wide && (
          <aside className={s.searchAside} aria-label={t("aside.label")}>
            <div className={s.asideHead}>
              <h2 className={s.asideTitle}>{t("aside.title")}</h2>
              {active > 0 && (
                <button type="button" className={s.textLink} onClick={clearAll}>
                  {t("clearAll")}
                </button>
              )}
            </div>
            {panels}
          </aside>
        )}

        <section className={s.searchResults} aria-label={t("results.label")}>
          <div className={s.searchToolbar}>
            {!wide && (
              <button
                type="button"
                className={s.filterButton}
                aria-haspopup="dialog"
                onClick={() => setDrawer(true)}
              >
                <Icon icon={SIGNS.filters} size={18} />
                {active > 0 ? t("filters.buttonCount", { n: active }) : t("filters.button")}
              </button>
            )}
            {wide && countLine}
            <SortMenu
              options={search.sorts.map(([value, label]) => ({
                value,
                label,
                icon: <Icon icon={SORT_SIGNS[value]} />,
              }))}
              value={sort}
              onChange={(v) => onState((cur) => ({ ...cur, sort: v as SortId }))}
              wide={!wide}
              className={wide ? s.sortRight : undefined}
            />
          </div>
          <div className={s.searchGroup}>
            <Checkbox
              checked={grouped}
              onChange={() => onState((cur) => ({ ...cur, grouped: !cur.grouped }))}
            >
              {t("group")}
            </Checkbox>
          </div>
          {!wide && active === 0 && <div className={s.countAlone}>{countLine}</div>}
          <ActiveFilters
            groups={groups}
            onClearAll={clearAll}
            end={wide ? undefined : countLine}
            className={s.activeFilters}
          />

          {sheets.length > 0 && (
            <section className={s.searchEncyclopedia} aria-labelledby="search-encyclopedia">
              <h2 className={shared.blockTitle} id="search-encyclopedia">
                {t("encyclopedia.title")}
              </h2>
              {ingredientHits.length > 0 && (
                <div className={encyclopedia.encyclopediaGrid}>
                  {ingredientHits.map(({ tab, tile }) => (
                    <EncyclopediaEntry
                      key={`${tab}:${tile.id}`}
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
              )}
              {gestureHits.length > 0 && (
                <GestureTiles
                  items={gestureHits}
                  locale={data.locale}
                  href={(tile) =>
                    href({ screen: "encyclopedia", view: { tab: "gestures", item: tile.id } })
                  }
                />
              )}
            </section>
          )}

          {n === 0 && (
            <div className={s.zero}>
              <p className={s.zeroLead}>{t("zero.lead")}</p>
              {relax.length > 0 && (
                <>
                  <p className={s.zeroText}>{t("zero.text")}</p>
                  <div className={s.zeroActions}>
                    {relax.map((x) => (
                      <Button
                        key={`${x.facet}:${x.value}`}
                        variant="secondary"
                        onClick={() =>
                          setSel((cur) => ({
                            ...cur,
                            [x.facet]: cur[x.facet].filter((v) => v !== x.value),
                          }))
                        }
                      >
                        {t("zero.relax", { label: x.label, count: x.count })}
                      </Button>
                    ))}
                  </div>
                </>
              )}
              <button type="button" className={s.textLink} onClick={clearAll}>
                {t("zero.clear")}
              </button>
            </div>
          )}

          <div className={shared.cardGrid}>
            {families.map(({ head: r, kids }) => {
              const mother = r.mother ? recipes.find((m) => m.id === r.mother) : undefined;
              const open = unfolded.includes(r.id);
              return (
                <div key={r.id} className={s.familyResult}>
                  <RecipeCard
                    title={r.title}
                    lang={r.lang}
                    native={r.native}
                    stamp={r.stamp}
                    kicker={
                      grouped && mother ? (
                        <Trans
                          t={t}
                          i18nKey="card.kicker"
                          values={{ dish: mother.title.toLocaleLowerCase(data.lang) }}
                          components={{ dish: <span lang={mother.lang} /> }}
                        />
                      ) : undefined
                    }
                    subtitle={r.subtitle}
                    countryCode={r.countryCode}
                    country={r.country}
                    region={r.region}
                    ink={r.ink}
                    stampShape={r.stampShape}
                    image={r.image}
                    imageAlt={r.imageAlt}
                    imageNote={r.sketch}
                    cooked={isCooked(r.id)}
                    meta={<CardMeta r={r} data={data} />}
                    href={href({ screen: "recipe", id: r.id })}
                    seed={r.id}
                    {...favoriteOf?.(r.id)}
                  />
                  {kids.length > 0 && (
                    <div className={s.familyFold}>
                      <button
                        type="button"
                        className={s.familyFoldToggle}
                        aria-expanded={open}
                        onClick={() =>
                          setUnfolded((u) => (open ? u.filter((x) => x !== r.id) : [...u, r.id]))
                        }
                      >
                        <Icon icon={IconVersions} size={16} />
                        <span>{t("family.declinations", { count: kids.length })}</span>
                        <Icon
                          icon={IconChevronDown}
                          size={16}
                          className={s.familyFoldChevron}
                          data-open={open || undefined}
                        />
                      </button>
                      {open && (
                        <ul className={s.familyFoldList}>
                          {kids.map((k) => {
                            const thumb = k.image;
                            return (
                              <li key={k.id}>
                                <Link
                                  className={s.familyFoldRow}
                                  href={href({ screen: "recipe", id: k.id })}
                                >
                                  {/* The dish's sketch, decorative: its name follows. */}
                                  {thumb ? (
                                    <img
                                      className={s.familyFoldThumb}
                                      src={thumb.src}
                                      width={thumb.width}
                                      height={thumb.height}
                                      srcSet={thumb.srcSet}
                                      sizes="40px"
                                      alt=""
                                      loading="lazy"
                                      decoding="async"
                                    />
                                  ) : (
                                    <span className={s.familyFoldThumb} aria-hidden="true" />
                                  )}
                                  <span className={shared.familyText}>
                                    <span className={s.familyFoldName} lang={k.lang}>
                                      {k.title}
                                    </span>
                                    <span className={shared.familyMeta}>
                                      <span>{k.short ?? ""}&nbsp;·</span>
                                      <span className={shared.familyTime}>
                                        <Icon
                                          icon={IconClock}
                                          size={14}
                                          className={shared.familyClock}
                                        />
                                        <span>{formatMinutes(k.facets.minutes.total, data)}</span>
                                      </span>
                                    </span>
                                  </span>
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {!wide && (
        <dialog
          ref={dialog}
          className={s.filterDrawer}
          aria-label={t("filters.title")}
          onClose={() => setDrawer(false)}
        >
          <div className={s.drawerHead}>
            <h2 className={s.drawerTitle}>{t("filters.title")}</h2>
            {active > 0 && (
              <span className={s.drawerCount}>{t("filters.chosen", { count: active })}</span>
            )}
            <button
              type="button"
              className={s.drawerClose}
              aria-label={t("filters.close")}
              onClick={() => setDrawer(false)}
            >
              <Icon icon={IconX} />
            </button>
          </div>
          <div className={s.drawerBody}>{drawerOpen && panels}</div>
          <div className={s.drawerFoot}>
            <Button variant="ghost" onClick={clearAll}>
              {t("clearAll")}
            </Button>
            <Button variant="primary" full disabled={n === 0} onClick={() => setDrawer(false)}>
              {n === 0 ? t("filters.none") : t("filters.show", { count: n })}
            </Button>
          </div>
        </dialog>
      )}
    </main>
  );
}

/** The card's meta line: the two times, the cost, the heat, the ease. */
function CardMeta({ r, data }: { r: SearchRecipe; data: SearchData }) {
  const { t } = useTranslation("search");
  const { groups, meta } = data.search;
  const lower = (text: string) => text.toLocaleLowerCase(data.lang);
  const { minutes, cost, spice, ease } = r.facets;
  return (
    <span className={s.cardMeta}>
      <span className={s.metaItem} title={groups.total}>
        <Icon icon={SIGNS.total} size={14} />
        <span className={s.sr}>{t("meta.label", { label: groups.total })}</span>
        {formatMinutes(minutes.total, data)}
      </span>
      {minutes.active < minutes.total && (
        <span className={`${s.metaItem} ${s.metaMuted}`} title={groups.active}>
          <Icon icon={SIGNS.active} size={14} />
          <span className={s.sr}>{t("meta.label", { label: groups.active })}</span>
          {formatMinutes(minutes.active, data)}
        </span>
      )}
      <span
        className={s.metaSigns}
        role="img"
        aria-label={t("meta.cost", { cost: lower(meta.cost[cost]) })}
      >
        {repeat(SIGNS.cost, cost, 14)}
      </span>
      {spice !== 0 && (
        <span
          className={`${s.metaSigns} ${s.metaHot}`}
          role="img"
          aria-label={t("meta.spice", { spice: lower(meta.spice[spice]) })}
        >
          {repeat(SIGNS.heat, spice, 14)}
        </span>
      )}
      <span className={ease <= 2 ? s.metaEasy : s.metaItem}>{meta.ease[ease]}</span>
    </span>
  );
}

// The engine the screen runs over its slice — the header's field runs it too.
export * from "../search/engine";
export {
  AND_PANELS,
  currentSeason,
  EMPTY,
  PANEL_FACETS,
  panelTitle,
  searchStructures,
  type PanelId,
  type SortId,
} from "../search/model";
export { interpolate, writeMinutes } from "../search/words";
