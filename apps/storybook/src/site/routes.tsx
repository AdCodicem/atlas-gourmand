import { createContext, forwardRef, useContext, type MouseEvent } from "react";
import type { Lang, LinkComponent, LinkProps } from "@atlas-gourmand/ui";
import {
  hrefOf as hrefIn,
  routeOf as routeIn,
  type Route,
  type SlugTable,
} from "@atlas-gourmand/site/paths";
import { useLang } from "../i18n";
import { recipeStructures } from "./data";
import { labelStructures } from "./labels";
import {
  ingredientSheetStructures,
  techniqueSheetStructures,
  utensilSheetStructures,
} from "./encyclopediaData";

/*
 * The mockup's addresses — the site's address table (`@atlas-gourmand/site/paths`) bound to the
 * mockup's content, whose recipes, labels and sheets bring their slugs. Every page has a real URL
 * in its language, drawn as a real `<a href>` so a crawler follows it; the mockup intercepts the
 * click and navigates in memory (Storybook's frame keeps its own URL).
 */

export {
  buyAnchor,
  type EncyclopediaTab,
  type EncyclopediaView,
  type Route,
  type ScreenId,
} from "@atlas-gourmand/site/paths";

/** The demo's origin: structured data takes absolute URLs. No real domain yet. */
export const ORIGIN = "https://atlas-gourmand.example";

/** The slugs of the mockup's content, by kind — what the frame's `SlugsProvider` is handed. */
export const SLUGS: SlugTable = {
  recipe: recipeStructures,
  label: labelStructures,
  ingredients: ingredientSheetStructures.map((i) => ({ id: i.ref, slugs: i.slugs })),
  utensils: utensilSheetStructures,
  gestures: techniqueSheetStructures,
};

/** The page's path in a language, the language first. */
export const hrefOf = (route: Route, lang: Lang): string => hrefIn(route, lang, SLUGS);

/**
 * Where an address leads: the page and the language — `undefined` for one the mockup doesn't serve.
 * The bare root leads to the French home page, the x-default: nothing guesses the reader's language.
 */
export const routeOf = (href: string) => routeIn(href, SLUGS);

/** The reader's link maker: a page's address in the language being read. */
export function useHref(): (route: Route) => string {
  const lang = useLang();
  return (route) => hrefOf(route, lang);
}

/** The absolute URL of a page — for structured data. */
export const absolute = (path: string) => new URL(path, ORIGIN).href;

/** How the mockup goes to a page, in memory — in another language when the address says so. */
export const NavigateContext = createContext<(route: Route, lang?: Lang) => void>(() => {});

/** A click the browser would follow in the same tab: plain left click, no modifier, no target. */
const followed = (e: MouseEvent<HTMLAnchorElement>) =>
  !e.defaultPrevented &&
  e.button === 0 &&
  !e.metaKey &&
  !e.ctrlKey &&
  !e.shiftKey &&
  !e.altKey &&
  (!e.currentTarget.target || e.currentTarget.target === "_self");

/**
 * The mockup's router link — what `LinkProvider` hands to every component: a real anchor whose
 * click, once the component's own `onClick` has had its say, navigates in memory. A modified
 * click (new tab, new window) is left to the browser.
 */
export const SiteLink: LinkComponent = forwardRef<HTMLAnchorElement, LinkProps>(function SiteLink(
  { onClick, ...props },
  ref,
) {
  const navigate = useContext(NavigateContext);
  return (
    // eslint-disable-next-line jsx-a11y/anchor-has-content, jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- an anchor whose href and content come with the props: the rules can't see them
    <a
      ref={ref}
      {...props}
      onClick={(e) => {
        onClick?.(e);
        if (!followed(e)) return;
        const to = routeOf(props.href);
        if (!to) return;
        e.preventDefault();
        navigate(to.route, to.lang);
      }}
    />
  );
});
