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
import { Icon } from "../icons";
import { pantry, recipes, regionCoords, type DemoRecipe } from "./data";
import { ingredientSheets, INGREDIENT_CATEGORIES, utensilSheets } from "./encyclopediaData";
import { EncyclopediaEntry } from "./Encyclopedia";
import { FACET_ICONS, PlaceOutline, repeat, SIGNS } from "./facetIcons";
import { recipePage } from "./recipePages";
import { hrefOf, SiteLink } from "./routes";
import {
  AND_PANELS,
  COST_LABEL,
  EASE_LABEL,
  EMPTY,
  formatMinutes,
  PANEL_FACETS,
  PANELS,
  placeLabel,
  placeTag,
  PLACE_TREE,
  queryHit,
  SEASON_NAME,
  sortRecipes,
  SPICE_LABEL,
  tagLabel,
  VALUES,
  type PanelId,
  type SortId,
} from "./searchModel";
import {
  INGREDIENTS,
  ingredientName,
  PLACE_INDEX,
  PLACE_KEYS,
  suggestionGroups,
  useSearchFacets,
} from "./searchSuggest";
import { useMedia } from "./useMedia";
import s from "./site.module.css";

const sayRecipes = (n: number) => `${n} recette${n > 1 ? "s" : ""}`;
const countLabel = (n: number) =>
  n === 0 ? "Aucune recette trouvée" : `${n} recette${n > 1 ? "s trouvées" : " trouvée"}`;

const SORTS: Array<{ value: SortId; label: string; icon: ReactNode }> = [
  { value: "relevance", label: "Pertinence", icon: <Icon icon={SIGNS.relevance} /> },
  { value: "quick", label: "Rapidité", icon: <Icon icon={SIGNS.total} /> },
  { value: "easy", label: "Facilité", icon: <Icon icon={SIGNS.ease} /> },
  { value: "cheap", label: "Budget", icon: <Icon icon={SIGNS.cost} /> },
  { value: "discovery", label: "Découverte", icon: <Icon icon={SIGNS.discovery} /> },
];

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
    texts.some((t) => t && foldText(t).includes(q));
  // The encyclopedia's sheets answer for what they're called anywhere — their name, their local
  // names, their species, the pantry's French name; a recipe a matching sheet cites matches too.
  const ingredientHits = q
    ? ingredientSheets.filter((i) =>
        hit(i.name, pantry[i.ref]?.name, i.botany?.species, ...i.names.map((n) => n.name)),
      )
    : [];
  const utensilHits = q
    ? utensilSheets.filter((u) => hit(u.name, u.categoryLabel, ...u.names.map((n) => n.name)))
    : [];
  const cited = new Set(
    [...ingredientHits, ...utensilHits].flatMap((x) => x.recipes.map((m) => m.id)),
  );
  const byQuery = (r: DemoRecipe) => !q || cited.has(r.id) || queryHit(r, q);
  const sheets = ingredientHits.length + utensilHits.length;

  const found = sortRecipes(filterByFacets(recipes, facets, sel, byQuery), sort, ctx);
  const n = found.length;
  // The families among the results, in the order their first recipe comes: the card stands for
  // the mother when she passes, for her first sister that does otherwise; the others fold under it.
  const families = grouped ? familiesOf(found) : found.map((head) => ({ head, kids: [] }));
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
    const c = countValues(recipes, facets, sel, "place", PLACE_KEYS, byQuery);
    const item = (node: TreeNode): FacetTreeItem => ({
      value: node.value,
      label: placeLabel(node.value),
      lang: node.value === "k:VN" ? "vi" : undefined,
      count: c[node.value],
      icon:
        node.value[0] === "z" || node.value[0] === "k" ? (
          <PlaceOutline id={node.value.slice(2)} />
        ) : undefined,
      children: node.children?.map(item),
    });
    return PLACE_TREE.map(item);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [facets, sel, q]);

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
            options={options(id, VALUES[id])}
            selected={sel[id]}
            onToggle={toggle(id)}
            sayCount={sayRecipes}
          />
        );
      case "ease":
        return (
          <FacetOptions
            label={title(id)}
            options={options(id, VALUES.ease, (v) => ({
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
            options={options(id, VALUES.cost, (v) => ({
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
                  title: "Au total",
                  options: options("total", VALUES.time, () => ({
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
                  title: "Aux fourneaux",
                  hint: "Le temps où tu es à la tâche. Le reste, ça mijote, marine ou repose tout seul.",
                  options: options("active", VALUES.time, () => ({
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
            options={INGREDIENTS}
            chosen={chosen}
            onChange={(next) =>
              setSel((cur) => ({
                ...cur,
                with: next.filter((c) => c.mode === "with").map((c) => c.value),
                without: next.filter((c) => c.mode === "without").map((c) => c.value),
              }))
            }
            countOf={(v, mode) => count(mode, [v])[v]}
            suggestions={tally(found, (r) => r.facets.ingredients)
              .slice(0, 10)
              .map((t) => ({ value: t.value, label: ingredientName(t.value), count: t.count }))}
            sayCount={sayRecipes}
          />
        );
      }
      case "place": {
        const counts = countValues(recipes, facets, sel, "place", PLACE_KEYS, byQuery);
        const on = (k: string) => treeState(PLACE_INDEX, sel.place, k) !== "off";
        const countries = [...new Set(recipes.map((r) => r.countryCode))].filter(
          (cc) => on(`k:${cc}`) && counts[`k:${cc}`] > 0,
        );
        const pins = sel.place
          .filter((k) => k[0] === "r" && regionCoords[k.slice(2)] && counts[k] > 0)
          .map((k) => ({ id: k, ...regionCoords[k.slice(2)] }));
        return (
          <>
            <FacetTree
              label={title(id)}
              items={placeItems}
              selected={sel.place}
              onChange={(place) => setSel((cur) => ({ ...cur, place }))}
              expanded={placeOpen}
              onExpandedChange={setPlaceOpen}
              nameOf={(it) => placeLabel(it.value)}
              sayCount={sayRecipes}
            />
            <FacetMap
              countries={countries}
              pins={pins}
              label={
                sel.place.length
                  ? `Carte : ${sel.place.map(placeTag).join(", ")}`
                  : "Carte : le monde entier"
              }
            />
          </>
        );
      }
      case "diet": {
        const c = count(
          "diet",
          [...VALUES.diet, ...VALUES.allergy].map(([v]) => v),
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
              { id: "diet", title: "Régime", options: VALUES.diet.map(opt) },
              { id: "allergy", title: "Allergies", options: VALUES.allergy.map(opt) },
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
                title: "Au plus",
                hint: "Le piment posé à part sur la table ne compte pas.",
                options: options("spice", VALUES.spice, (v) => ({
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
        const c = count("season", ["now", ...VALUES.season.map(([v]) => v)]);
        return (
          <FacetOptions
            label={title(id)}
            groups={[
              {
                id: "now",
                options: [
                  {
                    value: "now",
                    label: `De saison maintenant (${SEASON_NAME[ctx.season]})`,
                    count: c.now,
                    icon: FACET_ICONS["season:now"],
                  },
                ],
              },
              {
                id: "seasons",
                title: "Ou une saison",
                hint: "Une recette de toute l'année va avec toutes les saisons.",
                options: VALUES.season.map(([value, label]) => ({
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
            options={options("journal", VALUES.journal, (v) =>
              v === "new" ? { hint: "Aucun tampon de ce pays dans ton passeport." } : {},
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
      {PANELS.map(([id, t]) => (
        <FacetPanel
          key={id}
          title={t}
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
  const groups: ActiveFilterGroup[] = PANELS.map(([id, t]) => ({
    id,
    label: t,
    join: AND_PANELS.has(id) ? ("and" as const) : ("or" as const),
    filters: PANEL_FACETS[id].flatMap((facet) =>
      sel[facet].map((v) => ({
        id: `${facet}:${v}`,
        label: tagLabel(facet, v, ctx),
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
  const suggestions = suggesting ? suggestionGroups({ q, sel, facets, pick, openRecipe }) : [];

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
          .map((x) => ({ ...x, label: tagLabel(x.facet, x.value, ctx) }))
      : [];
  const countLine = (
    <p className={s.searchCount} aria-live="polite">
      {families.length < n
        ? `${families.length} plat${families.length > 1 ? "s" : ""} · ${sayRecipes(n)}`
        : countLabel(n)}
    </p>
  );

  return (
    <main className={s.container}>
      <header className={s.searchHead}>
        <h1 className={s.h1Search}>Où va-t-on aujourd'hui ?</h1>
        <div className={s.searchField}>
          <Input
            id={fieldId}
            icon={<Icon icon={IconSearch} />}
            placeholder="Un plat, un pays, un ingrédient…"
            aria-label="Rechercher"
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
          <span className={s.srOnly} aria-live="polite">
            {suggestions.some((g) => g.items.length) ? summarizeSuggestions(suggestions) : ""}
          </span>
        </div>
      </header>

      <div className={s.searchBody}>
        {wide && (
          <aside className={s.searchAside} aria-label="Affiner la recherche">
            <div className={s.asideHead}>
              <h2 className={s.asideTitle}>Affiner</h2>
              {active > 0 && (
                <button type="button" className={s.textLink} onClick={clearAll}>
                  Tout effacer
                </button>
              )}
            </div>
            {panels}
          </aside>
        )}

        <section className={s.searchResults} aria-label="Résultats">
          <div className={s.searchToolbar}>
            {!wide && (
              <button
                type="button"
                className={s.filterButton}
                aria-haspopup="dialog"
                onClick={() => setDrawer(true)}
              >
                <Icon icon={SIGNS.filters} size={18} />
                Filtres{active > 0 && ` (${active})`}
              </button>
            )}
            {wide && countLine}
            <SortMenu
              options={SORTS}
              value={sort}
              onChange={(v) => setSort(v as SortId)}
              wide={!wide}
              className={wide ? s.sortRight : undefined}
            />
          </div>
          <div className={s.searchGroup}>
            <Checkbox checked={grouped} onChange={() => onGrouped(!grouped)}>
              Regrouper les déclinaisons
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
              <h2 className={s.blockTitle} id="search-encyclopedia">
                Dans l'encyclopédie
              </h2>
              <div className={s.encyclopediaGrid}>
                {ingredientHits.map((i) => (
                  <EncyclopediaEntry
                    key={i.ref}
                    name={i.name}
                    lang={i.lang}
                    eyebrow={i.familyLabel ?? INGREDIENT_CATEGORIES[i.category]}
                    sub={i.botany ? <i>{i.botany.species}</i> : pantry[i.ref]?.name}
                    image={i.drawing.src}
                    imageNote={i.name}
                    imageAlt={i.drawing.alt}
                    href={hrefOf({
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
                    href={hrefOf({ screen: "encyclopedia", view: { tab: "utensils", item: u.id } })}
                  />
                ))}
              </div>
            </section>
          )}

          {n === 0 && (
            <div className={s.zero}>
              <p className={s.zeroLead}>Aucune recette ne coche tout ça… pour l'instant.</p>
              {relax.length > 0 && (
                <>
                  <p className={s.zeroText}>Un filtre de moins, et la route se rouvre :</p>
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
                        Retire « {x.label} » · {sayRecipes(x.count)}
                      </Button>
                    ))}
                  </div>
                </>
              )}
              <button type="button" className={s.textLink} onClick={clearAll}>
                Tout effacer et repartir de zéro
              </button>
            </div>
          )}

          <div className={s.cardGrid}>
            {families.map(({ head: r, kids }) => {
              const mother = r.mother ? recipes.find((m) => m.id === r.mother) : undefined;
              const open = unfolded.includes(r.id);
              return (
                <div key={r.id} className={s.familyResult}>
                  <RecipeCard
                    title={r.title}
                    lang={r.lang}
                    native={r.native}
                    nativeLang={r.nativeLang}
                    kicker={
                      grouped && mother ? (
                        <>
                          Décline le <span lang={mother.lang}>{mother.title.toLowerCase()}</span>
                        </>
                      ) : undefined
                    }
                    subtitle={r.subtitle}
                    countryCode={r.countryCode}
                    country={r.country}
                    region={r.region}
                    ink={r.ink}
                    stampShape={r.stampShape}
                    imageNote={r.sketch}
                    cooked={isCooked(r.id)}
                    meta={<CardMeta r={r} />}
                    href={hrefOf({ screen: "recipe", id: r.id })}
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
                        <span>
                          {kids.length === 1 ? "Une déclinaison" : `${kids.length} déclinaisons`}
                        </span>
                        <Icon
                          icon={IconChevronDown}
                          size={16}
                          className={s.familyFoldChevron}
                          data-open={open || undefined}
                        />
                      </button>
                      {open && (
                        <ul className={s.familyFoldList}>
                          {kids.map((k) => (
                            <li key={k.id}>
                              <SiteLink
                                className={s.familyFoldRow}
                                href={hrefOf({ screen: "recipe", id: k.id })}
                              >
                                <span className={s.familyFoldThumb} aria-hidden="true" />
                                <span className={s.familyText}>
                                  <span className={s.familyFoldName} lang={k.lang}>
                                    {k.title}
                                  </span>
                                  <span className={s.familyMeta}>
                                    <span>{shortOf(k.id)} ·</span>
                                    <Icon icon={IconClock} size={14} className={s.familyClock} />
                                    <span>{formatMinutes(k.facets.minutes.total)}</span>
                                  </span>
                                </span>
                              </SiteLink>
                            </li>
                          ))}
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
          aria-label="Filtres"
          onClose={() => setDrawer(false)}
        >
          <div className={s.drawerHead}>
            <h2 className={s.drawerTitle}>Filtres</h2>
            {active > 0 && <span className={s.drawerCount}>{active} choix</span>}
            <button
              type="button"
              className={s.drawerClose}
              aria-label="Fermer les filtres"
              onClick={() => setDrawer(false)}
            >
              <Icon icon={IconX} />
            </button>
          </div>
          <div className={s.drawerBody}>{drawerOpen && panels}</div>
          <div className={s.drawerFoot}>
            <Button variant="ghost" onClick={clearAll}>
              Tout effacer
            </Button>
            <Button variant="primary" full disabled={n === 0} onClick={() => setDrawer(false)}>
              {n === 0 ? "Aucune recette" : n === 1 ? "Voir la recette" : `Voir les ${n} recettes`}
            </Button>
          </div>
        </dialog>
      )}
    </main>
  );
}

const title = (id: PanelId) => PANELS.find((p) => p[0] === id)![1];

/**
 * The results, a card per family: the first recipe of each family to come in the results' order
 * opens the card — the mother when she passes, a sister otherwise — and the rest of the family
 * that passes folds under it, in the family's own order.
 */
function familiesOf(found: DemoRecipe[]): Array<{ head: DemoRecipe; kids: DemoRecipe[] }> {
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

/** What sets a declination apart, as its page says it — the cards without a page say nothing. */
function shortOf(id: string): string {
  try {
    return recipePage(id).short;
  } catch {
    return "";
  }
}

/** The card's meta line: the two times, the cost, the heat, the ease. */
function CardMeta({ r }: { r: DemoRecipe }) {
  const { minutes, cost, spice, ease } = r.facets;
  return (
    <span className={s.cardMeta}>
      <span className={s.metaItem} title="Au total">
        <Icon icon={SIGNS.total} size={14} />
        <span className={s.sr}>Au total : </span>
        {formatMinutes(minutes.total)}
      </span>
      {minutes.active < minutes.total && (
        <span className={`${s.metaItem} ${s.metaMuted}`} title="Aux fourneaux">
          <Icon icon={SIGNS.active} size={14} />
          <span className={s.sr}>Aux fourneaux : </span>
          {formatMinutes(minutes.active)}
        </span>
      )}
      <span
        className={s.metaSigns}
        role="img"
        aria-label={`Coût : ${COST_LABEL[cost].toLowerCase()}`}
      >
        {repeat(SIGNS.cost, cost, 14)}
      </span>
      {spice > 0 && (
        <span
          className={`${s.metaSigns} ${s.metaHot}`}
          role="img"
          aria-label={`Piquant : ${SPICE_LABEL[spice].toLowerCase()}`}
        >
          {repeat(SIGNS.heat, spice, 14)}
        </span>
      )}
      <span className={ease <= 2 ? s.metaEasy : s.metaItem}>{EASE_LABEL[ease]}</span>
    </span>
  );
}
