/*
 * @atlas-gourmand/site — the site's code that the real site (`apps/site`) and the Storybook
 * mockup (`apps/storybook`) share: the frame every page sits in, the addresses, the site's words,
 * the signs its tags carry, the shape of what the journal keeps of the recipes and of the cooking
 * session the device keeps of each. Shipped as sources, like @atlas-gourmand/ui: the app's bundler
 * compiles them.
 *
 * More entries:
 * - `@atlas-gourmand/site/paths` — the address table, read in Node by the router's configuration;
 * - `@atlas-gourmand/site/catalogs` — the site's words (`site`, `home`, `recipe`, `cook`,
 *   `encyclopedia`, `map`, `explore`, `search`), which the components never import;
 * - `@atlas-gourmand/site/content` — the content and a page's slice, without a component (ADR 0013);
 * - one per screen, its stylesheet with it: `@atlas-gourmand/site/home`, `…/recipe`, `…/cook`,
 *   `…/encyclopedia` (its index and its sheets), `…/map`, `…/explore` (the explore page and a
 *   place's) and `…/search` (the faceted search, with its engine — what the header's field runs);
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
export { HeaderSearch, type HeaderSearchProps } from "./frame/HeaderSearch";
export { focusHeading, SkipLink } from "./frame/SkipLink";
export { Icon, type IconComponent, type IconProps } from "./icons";

// ---- Signs: what a tag, a facet, an alternative carries -----------------------------------------
export * from "./signs/facetIcons";
export { DRAWN_SIGNS, type DrawnSignName } from "./signs/facetSigns";

// ---- What the screens share --------------------------------------------------------------------
export { useMedia } from "./screens/useMedia";
export { linkedWords, peekSheet, usePeekOf, type PeekOf, type PeekWarning } from "./screens/peeks";

// ---- The journal: what the reader keeps of the recipes -----------------------------------------
export { isoDate, stampJournal, type CookedStamp, type RecipeJournal } from "./journal";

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
