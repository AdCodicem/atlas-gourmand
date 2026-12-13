import { useEffect, type ReactNode } from "react";
import { useLocation } from "react-router";
import {
  BareHeader,
  focusHeading,
  Footer,
  Header,
  SkipLink,
  type Route,
  type ScreenId,
} from "@atlas-gourmand/site";
import { useDisplay } from "./display";
import s from "./frame.module.css";

/** Where a page's heading is: its `main`. Read in handlers and effects only. */
const mainOf = () => document.querySelector("main");

/**
 * The frame every page sits in: the skip link, the header (its menu, the language menus, the
 * display's switch), the page, the footer. No magnifier, no basket, no journal yet: they arrive
 * with their milestones (M05, M07, M06), and the header's tools close up until then.
 *
 * `route` is where the language menus lead; `active`, the menu entry the page stands for — none
 * on an error page, which leads to the other language's home without being it.
 */
export function Frame({
  route,
  active,
  children,
}: {
  route: Route;
  active?: ScreenId;
  children: ReactNode;
}) {
  const [display, setDisplay] = useDisplay();
  useFocusOnNavigation();
  return (
    <div className={s.frame}>
      <SkipLink main={mainOf} />
      <Header active={active} route={route} display={display} onDisplay={setDisplay} />
      <div className={s.page}>{children}</div>
      <Footer legal />
    </div>
  );
}

/**
 * The frame of a page that runs no script (the 404 page): what works without one — the skip
 * link (a plain anchor then), the brand, the footer.
 */
export function BareFrame({ children }: { children: ReactNode }) {
  return (
    <div className={s.frame}>
      <SkipLink main={mainOf} />
      <BareHeader />
      <div className={s.page}>{children}</div>
      <Footer legal />
    </div>
  );
}

/**
 * The address the frame last showed — outside React, so that a frame drawn anew (a page that
 * couldn't load, and back) still knows the reader came by navigation.
 */
let shownPath: string | undefined;

/**
 * After a client navigation, never on the first render, the new page's heading takes the focus:
 * without it the focus stays on the link followed, and nothing tells a screen reader the page
 * changed. Its title is the route's `meta`.
 */
function useFocusOnNavigation() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (shownPath !== undefined && shownPath !== pathname) focusHeading(mainOf());
    shownPath = pathname;
  }, [pathname]);
}
