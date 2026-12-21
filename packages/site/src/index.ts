/*
 * @atlas-gourmand/site — the site's code that the real site (`apps/site`) and the Storybook
 * mockup (`apps/storybook`) share: the frame every page sits in, the addresses, the site's words,
 * the signs its tags carry, the journal's shape and logic (the preferences, the history, the merge,
 * the labels' rules), the account's interface, and the cooking session the device keeps of each
 * recipe. Shipped as sources, like @atlas-gourmand/ui: the app's bundler
 * compiles them.
 *
 * More entries:
 * - `@atlas-gourmand/site/paths` — the address table, read in Node by the router's configuration;
 * - `@atlas-gourmand/site/catalogs` — the site's words (`site`, `home`, `recipe`, `cook`,
 *   `encyclopedia`, `map`, `explore`, `search`, `profile`, `account`, `labels`), which the
 *   components never import;
 * - `@atlas-gourmand/site/content` — the content and a page's slice, without a component (ADR 0013);
 * - one per screen, its stylesheet with it: `@atlas-gourmand/site/home`, `…/recipe`, `…/cook`,
 *   `…/encyclopedia` (its index and its sheets), `…/map`, `…/explore` (the explore page and a
 *   place's), `…/search` (the faceted search, with its engine — what the header's field runs),
 *   `…/journal` (« Ton carnet », the preferences, the labels, a label's public page) and
 *   `…/account` (« Ton compte » and the sign-in pages);
 * - `@atlas-gourmand/site/encyclopedia.module.css` — the encyclopedia's tiles and their grid, which
 *   the mockup's search draws its sheets with;
 * - `@atlas-gourmand/site/page.module.css` — the layout every screen shares (the container, a
 *   section's head, the card grid…), which the mockup's own screens draw with too;
 * - `@atlas-gourmand/site/assets/*` — the content's pictures.
 */

// ---- The frame ---------------------------------------------------------------------------------
export {
  BareHeader,
  Header,
  SlugsProvider,
  useHrefOf,
  type HeaderProps,
  type HeaderSearchSlot,
  type HeaderToolSlot,
} from "./frame/Header";
export { Footer, type FooterProps } from "./frame/Footer";
export { HeaderBasket, type HeaderBasketProps } from "./frame/HeaderBasket";
export { HeaderSearch, type HeaderSearchProps } from "./frame/HeaderSearch";
export { JournalMenu, type JournalMenuProps } from "./frame/JournalMenu";
export {
  AccountBanners,
  LabelToast,
  type AccountBannersProps,
  type LabelToastProps,
  type Notice,
} from "./frame/AccountBanners";
export { focusHeading, SkipLink } from "./frame/SkipLink";
export { Icon, type IconComponent, type IconProps } from "./icons";

// ---- Signs: what a tag, a facet, an alternative carries -----------------------------------------
export * from "./signs/facetIcons";
export { AISLE_ICONS, shelfIcon } from "./signs/shelfIcons";
export { DRAWN_SIGNS, type DrawnSignName } from "./signs/facetSigns";

// ---- What the screens share --------------------------------------------------------------------
export { useMedia } from "./screens/useMedia";
export { linkedWords, peekSheet, usePeekOf, type PeekOf, type PeekWarning } from "./screens/peeks";
export { AllergyNote, useAllergyWarning, useOvenWords } from "./screens/prefs";

// ---- The journal: what the reader keeps, and the labels it earns -------------------------------
export * from "./journal";
export { noteKey, withNoteKeys } from "./basketKeys";
export * from "./labels";

// ---- The account: what keeps the journal everywhere -------------------------------------------
export * from "./account";

// ---- The cooking session: where the cook stands in a recipe, kept per recipe on the device -----
export {
  cookSessionKey,
  keepCookServings,
  readCookSession,
  sessionServings,
  writeCookSession,
  type CookSession,
} from "./cookSession";

// ---- Words -------------------------------------------------------------------------------------
export {
  LANGUAGE_NAMES,
  SITE_NS,
  useSiteTranslation,
  type SiteCatalog,
  type SiteKey,
  type SiteT,
} from "./i18n";

// ---- Addresses ---------------------------------------------------------------------------------
export * from "./paths";
export {
  MAP_VIEW_PARAM,
  mapViewKey,
  mapViewQuery,
  readMapView,
  recipeMapView,
  type RecipePlace,
} from "./mapView";
