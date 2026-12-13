/*
 * @atlas-gourmand/site — the site's code that the real site (`apps/site`) and the Storybook
 * mockup (`apps/storybook`) share: the frame every page sits in, the addresses, the site's words.
 * Shipped as sources, like @atlas-gourmand/ui: the app's bundler compiles them.
 *
 * Two more entries, which import no CSS: `@atlas-gourmand/site/paths` (the address table, read in
 * Node by the router's configuration) and `@atlas-gourmand/site/catalogs` (the `site` namespace's
 * catalogs, which the components never import).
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
export { focusHeading, SkipLink } from "./frame/SkipLink";
export { Icon, type IconComponent, type IconProps } from "./icons";

// ---- Words -------------------------------------------------------------------------------------
export {
  LANGUAGE_NAMES,
  langOfLocale,
  SITE_NS,
  useSiteTranslation,
  type SiteCatalog,
  type SiteKey,
  type SiteT,
} from "./i18n";

// ---- Addresses ---------------------------------------------------------------------------------
export * from "./paths";
