import {
  createContext,
  forwardRef,
  useContext,
  type AnchorHTMLAttributes,
  type ForwardRefExoticComponent,
  type ReactNode,
  type RefAttributes,
} from "react";

/** What a link receives: an anchor's attributes, `href` required. */
export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
}

/**
 * The app's link — its router's (Expo Router's `Link`, a mockup's in-memory one…). It must render
 * a real `<a href>` (a crawler follows nothing else), forward its ref to it, and call the
 * `onClick` it is given before navigating — leaving the navigation alone when that handler called
 * `preventDefault()` (a `Peek` does, on a finger's first tap).
 */
export type LinkComponent = ForwardRefExoticComponent<LinkProps & RefAttributes<HTMLAnchorElement>>;

/** Without a router: a plain anchor, the browser navigates. */
const Anchor: LinkComponent = forwardRef<HTMLAnchorElement, LinkProps>(function Anchor(props, ref) {
  // eslint-disable-next-line jsx-a11y/anchor-has-content -- the content comes with the props
  return <a ref={ref} {...props} />;
});

const LinkContext = createContext<LinkComponent>(Anchor);

export interface LinkProviderProps {
  /** The router's link — see `LinkComponent` for what it must do */
  component: LinkComponent;
  children?: ReactNode;
}

/**
 * Hands the app's router link to every component that leads to a page (`RecipeCard`,
 * `RecipeMention`, `Waypoint`, `Tag`, `Peek`, `Breadcrumb`, `IngredientList`'s foodstuff links).
 * Put it once around the app; without it they render plain anchors.
 */
export function LinkProvider({ component, children }: LinkProviderProps) {
  return <LinkContext.Provider value={component}>{children}</LinkContext.Provider>;
}

/**
 * An anchor drawn by the app's router link: what every component uses for its `href`, and what an
 * app's shared components (`@atlas-gourmand/site`'s frame) draw their links with — never a router's
 * own, so the same component serves the site and the mockup.
 */
export const Link: LinkComponent = forwardRef<HTMLAnchorElement, LinkProps>(
  function Link(props, ref) {
    const Component = useContext(LinkContext);
    // eslint-disable-next-line react-hooks/static-components -- the app's router link, set once by LinkProvider: the same component on every render
    return <Component ref={ref} {...props} />;
  },
);
