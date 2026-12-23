import { forwardRef } from "react";
import { Link } from "react-router";
import type { LinkComponent, LinkProps } from "@atlas-gourmand/ui";
import { CHECKED_PATHS } from "./paths";
import { CHECKED } from "./turnstile";

/**
 * The site's router link, handed to every component by `LinkProvider`: React Router's `Link`, a
 * real `<a href>` that navigates on the client once the component's own `onClick` has had its say.
 *
 * No prefetch: with `ssr: false`, React Router's prefetch asks for `<path>.data?_routes=…` (the
 * root's `shouldRevalidate` opts it out) while the navigation asks for `<path>.data` — a static
 * host serves the whole file to both, so a prefetched page was downloaded twice
 * (`pnpm test:site` counts them).
 *
 * A page whose form is checked for robots opens as a new document: its policy allows the check,
 * and a policy is the document's, never the address's.
 */
export const RouterLink: LinkComponent = forwardRef<HTMLAnchorElement, LinkProps>(
  function RouterLink({ href, ...props }, ref) {
    const reload = CHECKED && CHECKED_PATHS.has(href.split(/[?#]/, 1)[0]);
    return <Link ref={ref} to={href} reloadDocument={reload} {...props} />;
  },
);
