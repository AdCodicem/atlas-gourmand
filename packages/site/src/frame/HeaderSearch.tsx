import { useId, useMemo, useState } from "react";
import {
  foldText,
  Input,
  SearchSuggestions,
  SUGGESTION_LINES,
  summarizeSuggestions,
} from "@atlas-gourmand/ui";
import { IconSearch, IconX } from "@tabler/icons-react";
import { Icon } from "../icons";
import { useSiteTranslation } from "../i18n";
import {
  searchContext,
  searchFacets,
  searchQuery,
  SEARCH_START,
  suggestionGroups,
  type SearchData,
  type SearchState,
} from "../search/engine";
import { EMPTY } from "../search/model";
import type { Season } from "../content/data";
import { useHrefOf } from "./Header";
import s from "./frame.module.css";

export interface HeaderSearchProps {
  /**
   * The search's slice, which the suggestions are read from — absent (not read yet), the list's
   * only line is « Recherche avancée », and Enter still searches the words
   */
  data?: SearchData;
  /**
   * The search page's state, on the search page: a pick adds to its selection (keeping its sort
   * and grouping), the counts count against it, the words searched keep it, and Enter on an empty
   * field opens it as it is
   */
  state?: SearchState;
  /** Whether the reader stamped a recipe — « Ton carnet »'s facet counts with it */
  isCooked?: (id: string) => boolean;
  /**
   * The season it is, as the search page counts « De saison maintenant » — absent, winter: the
   * suggestions then count a selection without that value alike
   */
  season?: Season;
  /** The field took the focus — the app reads the search's slice then, once */
  onFocus?: () => void;
  /**
   * The words were submitted (Enter): the app goes to the search with them, in memory — absent,
   * the browser submits the form, a GET to the search page (`?q=`)
   */
  onSubmit?: (state: SearchState) => void;
  /** The field has served — a pick, Enter: the header puts it away */
  onDone?: () => void;
  /** Folds the field back into its magnifier — none in the burger menu, where it stays open */
  onClose?: () => void;
  autoFocus?: boolean;
}

const NEVER = () => false;

/**
 * The header's search field — the site's way into the search, on every page with a header. As you
 * type, the same suggestions as the search page's, each a link: to the search with that filter
 * ticked, to a recipe, to the words searched as they are. The field is a GET form to the search
 * page: Enter opens it with the words typed, or as it is when nothing is typed. The list always
 * ends on « Recherche avancée », the way to the full faceted search — its only line while nothing
 * is typed, or while the search's slice hasn't come.
 */
export function HeaderSearch({
  data,
  state,
  isCooked = NEVER,
  season = "winter",
  onFocus,
  onSubmit,
  onDone,
  onClose,
  autoFocus,
}: HeaderSearchProps) {
  const { t, lang } = useSiteTranslation();
  const hrefOf = useHrefOf();
  const uid = useId();
  const fieldId = `${uid}-field`;
  const listId = `${uid}-list`;
  const [text, setText] = useState("");
  // the list shows while the field (or the list itself) has the focus
  const [focused, setFocused] = useState(false);
  const [listOff, setListOff] = useState(false);
  const facets = useMemo(
    () => data && searchFacets(searchContext(data.recipes, isCooked, season)),
    [data, isCooked, season],
  );
  const searchPath = hrefOf({ screen: "search" }, lang);
  const sel = state?.sel ?? EMPTY;
  /** The search this field leads to: the page's own (on the search page) with a change. */
  const searchHref = (change: Partial<SearchState>) =>
    searchPath + searchQuery({ ...(state ?? SEARCH_START), ...change });
  const done = () => {
    setText("");
    setListOff(false);
    onDone?.();
  };
  const groups =
    data && facets
      ? suggestionGroups({
          q: foldText(text.trim()),
          sel,
          facets,
          data,
          words: {
            ingredient: t("search.suggest.ingredient"),
            recipe: t("search.suggest.recipe"),
            without: t("search.suggest.without"),
            withoutLabel: (label) => t("search.suggest.withoutLabel", { label }),
          },
          href: {
            // A pick empties the field, as the search page's own field does.
            search: (next) => searchHref({ sel: next, q: "" }),
            recipe: (id) => hrefOf({ screen: "recipe", id }, lang),
          },
          pick: done,
          openRecipe: done,
        })
      : [];
  // In the burger menu the way to the filters is a line of the menu: the list waits for words.
  const showList = focused && !listOff && (onClose !== undefined || text.trim().length > 0);

  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- focus tracking for the list, not an interaction: the field and the list handle the keys
    <form
      className={s.headerSearchField}
      method="get"
      action={searchPath}
      onFocus={() => {
        if (!focused) onFocus?.();
        setFocused(true);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
      onSubmit={(e) => {
        if (onSubmit) {
          e.preventDefault();
          // Nothing typed: the search as it is — on the search page, its own words kept.
          onSubmit({ ...(state ?? SEARCH_START), q: text.trim() || (state?.q ?? "") });
        }
        done();
      }}
    >
      <Input
        id={fieldId}
        icon={<Icon icon={IconSearch} />}
        type="search"
        // Nothing typed, nothing sent: the form opens the search as it is.
        name={text.trim() ? "q" : undefined}
        aria-label={t("search.label")}
        placeholder={t("search.placeholder")}
        autoComplete="off"
        // eslint-disable-next-line jsx-a11y/no-autofocus -- the field opens from a click on the magnifier: the focus goes where the reader asked
        autoFocus={autoFocus}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setListOff(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && showList) {
            e.preventDefault();
            document.getElementById(listId)?.querySelector<HTMLElement>(SUGGESTION_LINES)?.focus();
          } else if (e.key === "Escape") {
            // first the list, then the field itself
            if (showList) setListOff(true);
            else onClose?.();
          }
        }}
        style={{ flex: "1 1 auto", minWidth: 0 }}
      />
      {onClose && (
        <button
          type="button"
          className={s.headerSearchClose}
          aria-label={t("search.close")}
          onClick={onClose}
        >
          <Icon icon={IconX} size={20} />
        </button>
      )}
      {showList && (
        <SearchSuggestions
          id={listId}
          onBack={() => document.getElementById(fieldId)?.focus()}
          className={s.headerSuggest}
          groups={groups}
          query={text}
          freeHref={searchHref({ q: text.trim() })}
          onFree={done}
          filters={{ href: searchPath, onOpen: done }}
        />
      )}
      {/* The list is seen as it changes; a screen reader hears how many filters it offers. */}
      <span className={s.srOnly} aria-live="polite">
        {showList && text.trim() ? summarizeSuggestions(groups, data?.locale ?? lang) : ""}
      </span>
    </form>
  );
}
