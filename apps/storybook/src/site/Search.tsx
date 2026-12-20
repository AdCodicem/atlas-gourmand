import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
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
  filterByFacets,
  foldText,
  Input,
  RecipeCard,
  relaxations,
  SearchSuggestions,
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
import { FACET_ICONS, PlaceOutline, repeat, SIGNS, useMedia } from "@atlas-gourmand/site";
import shared from "@atlas-gourmand/site/page.module.css";
import {
  AND_PANELS,
  EMPTY,
  formatMinutes,
  interpolate,
  PANEL_FACETS,
  panelTitle,
  placeLabel,
  placeNote,
  placeTag,
  queryHit,
  regionCoords,
  sortRecipes,
  tagLabel,
  type DemoRecipe,
  type PanelId,
  type SortId,
} from "@atlas-gourmand/site/content";
import { useContent, useDishSketch } from "./content";
import { EncyclopediaEntry } from "@atlas-gourmand/site/encyclopedia";
import encyclopedia from "@atlas-gourmand/site/encyclopedia.module.css";
import { SiteLink, useHref } from "./routes";
import { searchLists, suggestionGroups, useSearchFacets } from "./searchSuggest";
import { useFavoriteProps } from "./journalContext";
import s from "./site.module.css";

/** The sign of what each sort orders by. */
const SORT_SIGNS: Record<SortId, IconComponent> = {
  relevance: SIGNS.relevance,
  quick: SIGNS.total,
  easy: SIGNS.ease,
  cheap: SIGNS.cost,
  discovery: SIGNS.discovery,
};

export function Search({
  query,
  onQuery,
  sel,
  setSel,
  openRecipe,
  isCooked,
  grouped,
  onGrouped,
}: {
  query: string;
  onQuery: (q: string) => void;
  /** The selection, held by App: the header's suggestions tick filters here too */
  sel: FacetSelection;
  setSel: Dispatch<SetStateAction<FacetSelection>>;
  openRecipe: (id: string) => void;
  /**
   * A family's recipes under one card — the first that passes, its sisters folded beneath —
   * or each on its own, without a word of its mother. Held by App, like the selection.
   */
  grouped: boolean;
  onGrouped: (grouped: boolean) => void;
  isCooked: (id: string) => boolean;
}) {
  const { t } = useTranslation("search");
  const content = useContent();
  const sketchOf = useDishSketch();
  const { recipes, pantry, search } = content;
  const values = search.values;
  const lists = searchLists(content);
  const href = useHref();
  const favoriteOf = useFavoriteProps();
  const sayRecipes = (count: number) => t("count.recipes", { count });
  const title = (id: PanelId) => panelTitle(id, content);
  const wide = useMedia("(min-width: 1024px)");
  const [sort, setSort] = useState<SortId>("relevance");
  const [open, setOpen] = useState<PanelId[]>(["course", "time", "ingredients", "place"]);
  const [placeOpen, setPlaceOpen] = useState<string[]>(["z:southeast-asia"]);
  const [suggesting, setSuggesting] = useState(false);
  const uid = useId();
  const fieldId = `${uid}-field`;
  const listId = `${uid}-list`;
  const [drawer, setDrawer] = useState(false);

  /* ----- the reader, the facets, the query ----- */
  const { ctx, facets } = useSearchFacets(isCooked);
  const q = foldText(query.trim());
  const hit = (...texts: Array<string | undefined>) =>
    texts.some((text) => text && foldText(text).includes(q));
  // The encyclopedia's sheets answer for what they're called anywhere — their name, their local
  // names, their species, the pantry's name; a recipe a matching sheet cites matches too.
  const ingredientHits = q
    ? content.ingredientSheets.filter((i) =>
        hit(i.name, pantry[i.ref]?.name, i.botany?.species, ...i.names.map((n) => n.name)),
      )
    : [];
  const utensilHits = q
    ? content.utensilSheets.filter((u) =>
        hit(u.name, u.categoryLabel, ...u.names.map((n) => n.name)),
      )
    : [];
  const cited = new Set(
    [...ingredientHits, ...utensilHits].flatMap((x) => x.recipes.map((m) => m.id)),
  );
  const byQuery = (r: DemoRecipe) => !q || cited.has(r.id) || queryHit(r, q, content);
  const sheets = ingredientHits.length + utensilHits.length;

  const found = sortRecipes(filterByFacets(recipes, facets, sel, byQuery), sort, ctx);
  const n = found.length;
  // The families among the results, in the order their first recipe comes: the card stands for
  // the mother when she passes, for her first sister that does otherwise; the others fold under it.
  const families = grouped ? familiesOf(found, recipes) : found.map((head) => ({ head, kids: [] }));
  const [unfolded, setUnfolded] = useState<string[]>([]);
  const count = (
    facet: string,
    values: readonly string[],
    extra: ((r: DemoRecipe) => boolean) | null = byQuery,
  ) => countValues(recipes, facets, sel, facet, values, extra ?? undefined);

  /* ----- changing the selection ----- */
  const toggle = (facet: string, single?: boolean) => (v: string) =>
    setSel((cur) => toggleValue(cur, facet, v, { single }));
  const clearPanel = (id: PanelId) => setSel((cur) => clearFacets(cur, ...PANEL_FACETS[id]));
  const clearAll = () => setSel(EMPTY);
  const ticked = (id: PanelId) => selectionSize(sel, PANEL_FACETS[id]);
  const pick = (fn: (cur: FacetSelection) => FacetSelection) => {
    setSel(fn);
    onQuery("");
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
      label: placeLabel(node.value, content),
      note: placeNote(node.value, content),
      lang: node.value === "k:VN" ? "vi" : undefined,
      count: c[node.value],
      icon:
        node.value[0] === "z" || node.value[0] === "k" ? (
          <PlaceOutline id={node.value.slice(2)} />
        ) : undefined,
      children: node.children?.map(item),
    });
    return lists.placeTree.map(item);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [facets, sel, q, content]);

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
            options={lists.ingredients}
            chosen={chosen}
            onChange={(next) =>
              setSel((cur) => ({
                ...cur,
                with: next.filter((c) => c.mode === "with").map((c) => c.value),
                without: next.filter((c) => c.mode === "without").map((c) => c.value),
              }))
            }
            countOf={(v, mode) => count(mode, [v])[v]}
            suggestions={tally(found, (r) => r.facets.ingredients, content.lang)
              .slice(0, 10)
              .map((x) => ({
                value: x.value,
                label: pantry[x.value]?.name ?? x.value,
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
        // A region is pinned where its recipes are eaten; a detailed country's subdivision where
        // its first recipe lies — a department has no single town to stand for it.
        const pins = sel.place
          .filter((k) => counts[k] > 0)
          .flatMap((k) => {
            if (k[0] === "r" && regionCoords[k.slice(2)])
              return [{ id: k, ...regionCoords[k.slice(2)] }];
            if (k[0] !== "s") return [];
            const at = content.places.find((p) => p.subdivisions?.some((s) => s.id === k.slice(2)));
            return at ? [{ id: k, lat: at.lat, lon: at.lon }] : [];
          });
        return (
          <>
            <FacetTree
              label={title(id)}
              items={placeItems}
              selected={sel.place}
              onChange={(place) => setSel((cur) => ({ ...cur, place }))}
              expanded={placeOpen}
              onExpandedChange={setPlaceOpen}
              nameOf={(it) => placeLabel(it.value, content)}
              sayCount={sayRecipes}
            />
            <FacetMap
              countries={countries}
              pins={pins}
              seed="search"
              label={
                sel.place.length
                  ? t("map.places", {
                      places: sel.place.map((k) => placeTag(k, content)).join(", "),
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
              {
                id: "now",
                options: [
                  {
                    value: "now",
                    label: interpolate(search.now.withSeason, {
                      season: search.seasons[ctx.season],
                    }),
                    count: c.now,
                    icon: FACET_ICONS["season:now"],
                  },
                ],
              },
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
        label: tagLabel(facet, v, ctx, content),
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
    ? suggestionGroups({ q, sel, facets, pick, openRecipe, content, t })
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
          .map((x) => ({ ...x, label: tagLabel(x.facet, x.value, ctx, content) }))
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
    <main className={shared.container}>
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
                const first = document.getElementById(listId)?.querySelector("button");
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
              ? summarizeSuggestions(suggestions, content.locale)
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
              onChange={(v) => setSort(v as SortId)}
              wide={!wide}
              className={wide ? s.sortRight : undefined}
            />
          </div>
          <div className={s.searchGroup}>
            <Checkbox checked={grouped} onChange={() => onGrouped(!grouped)}>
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

          {sheets > 0 && (
            <section className={s.searchEncyclopedia} aria-labelledby="search-encyclopedia">
              <h2 className={shared.blockTitle} id="search-encyclopedia">
                {t("encyclopedia.title")}
              </h2>
              <div className={encyclopedia.encyclopediaGrid}>
                {ingredientHits.map((i) => (
                  <EncyclopediaEntry
                    key={i.ref}
                    name={i.name}
                    lang={i.lang}
                    eyebrow={i.familyLabel ?? content.ingredientCategories[i.category]}
                    sub={i.botany ? <i>{i.botany.species}</i> : pantry[i.ref]?.name}
                    image={i.drawing.src}
                    imageNote={i.name}
                    imageAlt={i.drawing.alt}
                    href={href({
                      screen: "encyclopedia",
                      view: { tab: "ingredients", item: i.ref },
                    })}
                  />
                ))}
                {utensilHits.map((u) => (
                  <EncyclopediaEntry
                    key={u.id}
                    name={u.name}
                    lang={u.lang}
                    eyebrow={u.categoryLabel}
                    sub={u.region}
                    image={u.sketch.src}
                    imageNote={u.name}
                    imageAlt={u.sketch.alt}
                    href={href({ screen: "encyclopedia", view: { tab: "utensils", item: u.id } })}
                  />
                ))}
              </div>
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
                          values={{ dish: mother.title.toLocaleLowerCase(content.lang) }}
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
                    {...sketchOf(r.id)}
                    imageNote={r.sketch}
                    cooked={isCooked(r.id)}
                    meta={<CardMeta r={r} />}
                    href={href({ screen: "recipe", id: r.id })}
                    seed={r.id}
                    {...favoriteOf(r.id)}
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
                            const thumb = sketchOf(k.id).image;
                            return (
                              <li key={k.id}>
                                <SiteLink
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
                                      <span>{content.recipePages[k.id]?.short ?? ""}&nbsp;·</span>
                                      <span className={shared.familyTime}>
                                        <Icon
                                          icon={IconClock}
                                          size={14}
                                          className={shared.familyClock}
                                        />
                                        <span>
                                          {formatMinutes(k.facets.minutes.total, content)}
                                        </span>
                                      </span>
                                    </span>
                                  </span>
                                </SiteLink>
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

/**
 * The results, a card per family: the first recipe of each family to come in the results' order
 * opens the card — the mother when she passes, a sister otherwise — and the rest of the family
 * that passes folds under it, in the family's own order.
 */
function familiesOf(
  found: DemoRecipe[],
  recipes: DemoRecipe[],
): Array<{ head: DemoRecipe; kids: DemoRecipe[] }> {
  const byFamily = new Map<string, DemoRecipe[]>();
  for (const r of found) {
    const key = r.mother ?? r.id;
    byFamily.set(key, [...(byFamily.get(key) ?? []), r]);
  }
  return [...byFamily.entries()].map(([key, members]) => {
    // The family's order: the mother, then her declinations as the journal lists them.
    const order = (r: DemoRecipe) => (r.id === key ? -1 : recipes.indexOf(r));
    const [head, ...kids] = [...members].sort((a, b) => order(a) - order(b));
    return { head, kids };
  });
}

/** The card's meta line: the two times, the cost, the heat, the ease. */
function CardMeta({ r }: { r: DemoRecipe }) {
  const { t } = useTranslation("search");
  const content = useContent();
  const { groups, meta } = content.search;
  const lower = (text: string) => text.toLocaleLowerCase(content.lang);
  const { minutes, cost, spice, ease } = r.facets;
  return (
    <span className={s.cardMeta}>
      <span className={s.metaItem} title={groups.total}>
        <Icon icon={SIGNS.total} size={14} />
        <span className={s.sr}>{t("meta.label", { label: groups.total })}</span>
        {formatMinutes(minutes.total, content)}
      </span>
      {minutes.active < minutes.total && (
        <span className={`${s.metaItem} ${s.metaMuted}`} title={groups.active}>
          <Icon icon={SIGNS.active} size={14} />
          <span className={s.sr}>{t("meta.label", { label: groups.active })}</span>
          {formatMinutes(minutes.active, content)}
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
