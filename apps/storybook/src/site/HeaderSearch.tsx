import { useId, useState } from "react";
import {
  foldText,
  Input,
  SearchSuggestions,
  summarizeSuggestions,
  type FacetSelection,
} from "@atlas-gourmand/ui";
import { IconSearch, IconX } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import { Icon } from "../icons";
import { useContent } from "./content";
import { suggestionGroups, useSearchFacets } from "./searchSuggest";
import shared from "@atlas-gourmand/site/page.module.css";
import s from "./site.module.css";

/**
 * The menu's search field — the site's only way into the search. As you type, the same
 * suggestions as the Search screen's; picking one, or Enter, opens the Search screen with that
 * filter ticked, or with the words typed. The list always ends on « Recherche avancée »,
 * the way to the full faceted search — the list's only line while nothing is typed, and Enter on
 * an empty field goes there too.
 */
export function HeaderSearch({
  sel,
  isCooked,
  onPick,
  onSubmit,
  onFilters,
  openRecipe,
  onClose,
  autoFocus,
}: {
  /** The Search screen's selection, so the counts tell what a pick would show there */
  sel: FacetSelection;
  isCooked: (id: string) => boolean;
  /** A suggestion was picked: the change to make to the selection */
  onPick: (change: (cur: FacetSelection) => FacetSelection) => void;
  /** Enter, or « Chercher « … » dans tout le texte »: the words as they are */
  onSubmit: (text: string) => void;
  /** « Recherche avancée », or Enter on an empty field: the Search screen as it is */
  onFilters: () => void;
  openRecipe: (id: string) => void;
  /** Folds the field back into its magnifier — none in the burger menu, where it stays open */
  onClose?: () => void;
  autoFocus?: boolean;
}) {
  const { t } = useTranslation("search");
  const content = useContent();
  const uid = useId();
  const fieldId = `${uid}-field`;
  const listId = `${uid}-list`;
  const [text, setText] = useState("");
  // the list shows while the field (or the list itself) has the focus
  const [focused, setFocused] = useState(false);
  const [listOff, setListOff] = useState(false);
  const { facets } = useSearchFacets(isCooked);
  const done = () => {
    setText("");
    setListOff(false);
  };
  const submit = () => {
    if (text.trim()) onSubmit(text);
    else onFilters();
    done();
  };
  const groups = suggestionGroups({
    q: foldText(text.trim()),
    sel,
    facets,
    pick: (change) => {
      onPick(change);
      done();
    },
    openRecipe: (id) => {
      openRecipe(id);
      done();
    },
    content,
    t,
  });
  // In the burger menu the way to the filters is a line of the menu: the list waits for words.
  const showList = focused && !listOff && (onClose !== undefined || text.trim().length > 0);

  return (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- focus tracking for the list, not an interaction: the field and the list handle the keys
    <div
      className={s.headerSearchField}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <Input
        id={fieldId}
        icon={<Icon icon={IconSearch} />}
        type="search"
        aria-label={t("header.label")}
        placeholder={t("field.placeholder")}
        autoComplete="off"
        // eslint-disable-next-line jsx-a11y/no-autofocus -- the field opens from a click on the magnifier: the focus goes where the reader asked
        autoFocus={autoFocus}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setListOff(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") submit();
          else if (e.key === "ArrowDown" && showList) {
            e.preventDefault();
            document.getElementById(listId)?.querySelector("button")?.focus();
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
          aria-label={t("header.close")}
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
          onFree={submit}
          filters={{
            onOpen: () => {
              onFilters();
              done();
            },
          }}
        />
      )}
      {/* The list is seen as it changes; a screen reader hears how many filters it offers. */}
      <span className={shared.srOnly} aria-live="polite">
        {showList && text.trim() ? summarizeSuggestions(groups, content.locale) : ""}
      </span>
    </div>
  );
}
